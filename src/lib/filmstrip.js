import {
  DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, NoColorSpace,
  PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, WebGLRenderer,
} from 'three';
import { clamp, mod } from './utils.js';

/**
 * Carousel 3D: tiap gambar melengkung di permukaan silinder yang sama.
 * Kelas ini tidak tahu apa pun soal React; lihat components/FilmCarousel.jsx.
 */
const SPAN = (52 * Math.PI) / 180; // lebar busur satu frame
const STEP = (54.5 * Math.PI) / 180; // jarak antar frame
const ASPECT = 1.62; // desktop
const ASPECT_NARROW = 1.08; // layar tegak: frame dibuat lebih tinggi
const CHORD = 2 * Math.sin(SPAN / 2);
const FOV = 32;

const vertex = /* glsl */ `
  uniform float uAngle, uMirror, uVel, uH;
  varying vec2 vUv; varying float vFacing; varying float vA;
  void main() {
    vUv = uv;
    float a = uAngle + position.x * ${SPAN.toFixed(5)};
    vA = a; vFacing = cos(a);
    float y = position.y * uH;
    y += uVel * sin(a * 1.6) * 0.05;
    if (uMirror > .5) y = -y - uH * 1.03;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(sin(a), y, cos(a) - 1., 1.);
  }`;

const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap; uniform float uRatio, uLoaded, uMirror, uFocus, uIntro, uAspect, uCx;
  varying vec2 vUv; varying float vFacing; varying float vA;
  float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main() {
    if (vFacing < .02) discard;
    vec2 uv = vUv; float fa = uAspect;
    vec2 c = uv - .5;
    vec2 o = vec2(.5);
    if (uRatio > fa) { float k = fa / uRatio; c.x *= k; o.x = clamp(uCx, k * .5, 1. - k * .5); } else c.y *= uRatio / fa;
    vec3 col = mix(vec3(.075), texture2D(uMap, c + o).rgb, uLoaded);

    float f = rbox(vec2((uv.x - .5) * fa, uv.y - .5), vec2(fa * .5, .5), .018);
    float alpha = 1. - smoothstep(-fwidth(f), 0., f);

    float light = mix(.16, 1., smoothstep(.1, 1., vFacing));
    col *= light * mix(.62, 1., uFocus);
    col *= 1. - .62 * smoothstep(.46, .0, uv.y) * uFocus;
    if (uMirror > .5) { alpha *= .34 * pow(max(0., 1. - uv.y * 1.7), 1.8); }
    gl_FragColor = vec4(col, alpha * uIntro);
  }`;

export class FilmStrip {
  constructor(canvas, { images, focus = [], reduced = false, onIndex, onLayout, onMove, onFirstImage }) {
    Object.assign(this, { canvas, images, reduced, onIndex, onLayout, onMove, onFirstImage });
    this.n = images.length;
    this.pos = this.target = 0;
    this.vel = 0;
    this.tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    this.intro = reduced ? 1 : 0;
    this.revealed = reduced;
    this.active = 0;

    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.setClearColor(0, 0);
    this.scene = new Scene();
    this.camera = new PerspectiveCamera(FOV, 1, 0.1, 20);
    this.group = new Group();
    this.scene.add(this.group);

    this.geometry = new PlaneGeometry(1, 1, 56, 1);
    this.shared = { uH: { value: 0.5 }, uAspect: { value: ASPECT } };
    this.frames = images.map((_, i) => {
      const uniforms = {
        uMap: { value: null }, uRatio: { value: 1.78 }, uLoaded: { value: 0 }, uAngle: { value: 0 },
        uFocus: { value: 0 }, uVel: { value: 0 }, uIntro: { value: 0 },
        uCx: { value: focus[i] ?? 0.5 }, ...this.shared,
      };
      const make = (mirror) => {
        const m = new Mesh(this.geometry, new ShaderMaterial({
          vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, side: DoubleSide,
          uniforms: { ...uniforms, uMirror: { value: mirror } },
        }));
        m.frustumCulled = false;
        this.group.add(m);
        return m;
      };
      return { uniforms, meshes: [make(1), make(0)], state: 'idle', img: null };
    });

    this.tick = this.tick.bind(this);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.wake(); });
    this.io.observe(canvas);
    this.resize();
    this.loadAround(0);
  }

  loadAround(i) {
    for (const d of [0, 1, -1, 2, -2]) this.load(mod(i + d, this.n), d === 0);
  }

  load(i, first) {
    const f = this.frames[i];
    if (f.state !== 'idle') return;
    f.state = 'loading';
    const img = new Image();
    img.crossOrigin = 'anonymous'; // gambar CMS beda domain, WebGL butuh izin CORS
    img.decoding = 'async';
    img.onload = () => {
      if (this.dead) return;
      const t = new Texture(img);
      t.colorSpace = NoColorSpace;
      t.minFilter = LinearMipmapLinearFilter;
      t.magFilter = LinearFilter;
      t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      t.needsUpdate = true;
      f.uniforms.uMap.value = t;
      f.uniforms.uRatio.value = img.naturalWidth / img.naturalHeight;
      f.state = 'ready';
      this.wake();
      if (first) this.onFirstImage?.();
    };
    img.onerror = () => { f.state = 'error'; if (first) this.onFirstImage?.(); };
    img.src = this.images[i];
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement;
    if (!w || !h) return;
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2));
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    const narrow = aspect < 0.95;
    const fa = narrow ? ASPECT_NARROW : ASPECT;
    const H = SPAN / fa;
    this.shared.uH.value = H; this.shared.uAspect.value = fa;
    const t = Math.tan((FOV * Math.PI) / 360);
    const fw = narrow ? 0.82 : 0.56;
    const fh = narrow ? 0.47 : 0.6;
    const D = Math.max(CHORD / (2 * t * aspect * fw) - 0.1, H / (2 * t * fh));
    this.camera.aspect = aspect;
    this.camera.position.z = D;
    this.camera.updateProjectionMatrix();
    const worldH = 2 * D * t;
    this.group.position.y = worldH * (narrow ? 0.055 : 0.035);
    this.frameW = (CHORD / (2 * (D + 0.1) * t * aspect)) * w;
    const frameH = (H / worldH) * h;
    this.onLayout?.({ width: this.frameW, height: frameH, top: h / 2 - (this.group.position.y / worldH) * h - frameH / 2 });
    this.wake();
  }

  reveal() { this.revealed = true; this.wake(); }
  go(delta) { this.setTarget(Math.round(this.target) + delta); }
  goTo(i) {
    let d = mod(i - this.target, this.n);
    if (d > this.n / 2) d -= this.n;
    this.setTarget(Math.round(this.target + d));
  }
  setTarget(t) {
    this.target = t;
    if (this.reduced) this.pos = t;
    const a = mod(Math.round(t), this.n);
    if (a !== this.active) { this.active = a; this.loadAround(a); this.onIndex?.(a); }
    this.wake();
  }

  pointer(nx, ny) { if (this.reduced) return; this.tilt.tx = nx; this.tilt.ty = ny; this.wake(); }
  dragStart() { this.dragging = true; this.dragFrom = this.target = this.pos; }
  dragMove(dx) { this.target = this.dragFrom - dx / (this.frameW * 1.05); if (this.reduced) this.pos = this.target; this.wake(); }
  dragEnd(vx) {
    this.dragging = false;
    const from = Math.round(this.dragFrom);
    let t = Math.round(this.target - clamp(vx * 0.35, -0.6, 0.6));
    t = clamp(t, from - 2, from + 2);
    this.setTarget(t);
  }

  wake() { if (!this.raf && !this.dead) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }

  tick(now) {
    this.raf = 0;
    if (this.dead || this.visible === false) return;
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    const before = this.pos;
    this.pos += (this.target - this.pos) * (1 - Math.exp(-dt * (this.dragging ? 16 : 4.6)));
    const v = clamp((this.pos - before) / Math.max(dt, 0.001), -4, 4);
    this.vel += (v - this.vel) * (1 - Math.exp(-dt * 8));
    const T = this.tilt;
    const k = 1 - Math.exp(-dt * 3.5);
    T.x += (T.tx - T.x) * k; T.y += (T.ty - T.y) * k;
    if (this.revealed) this.intro += (1 - this.intro) * (1 - Math.exp(-dt * 2.6));

    this.group.rotation.x = T.y * 0.035;
    this.group.rotation.z = this.reduced ? 0 : -this.vel * 0.012;
    this.camera.position.x = T.x * 0.045;

    let fading = false;
    this.frames.forEach((f, i) => {
      let d = mod(i - this.pos, this.n);
      if (d > this.n / 2) d -= this.n;
      const on = Math.abs(d) < 1.72;
      const u = f.uniforms;
      f.meshes[0].visible = f.meshes[1].visible = on;
      if (f.state === 'ready' && u.uLoaded.value < 1) { u.uLoaded.value = Math.min(1, u.uLoaded.value + dt * 2.4); fading = true; }
      if (!on) return;
      // saat intro, frame berputar masuk dari samping
      u.uAngle.value = d * STEP + (1 - this.intro) * 0.9;
      u.uFocus.value = clamp(1 - Math.abs(d) * 1.15, 0, 1);
      u.uVel.value = this.reduced ? 0 : this.vel;
      u.uIntro.value = clamp(this.intro * 1.6 - Math.abs(d) * 0.3, 0, 1);
    });
    this.onMove?.(clamp(1 - Math.abs(this.pos - Math.round(this.pos)) * 3.2, 0, 1) * clamp(this.intro * 2 - 1, 0, 1));
    this.renderer.render(this.scene, this.camera);

    const busy = fading || this.dragging || Math.abs(this.target - this.pos) > 0.0006 || Math.abs(this.vel) > 0.002
      || Math.abs(T.tx - T.x) + Math.abs(T.ty - T.y) > 0.002 || (this.revealed && this.intro < 0.999);
    if (busy) this.raf = requestAnimationFrame(this.tick);
    else this.last = 0;
  }

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect(); this.io.disconnect();
    this.geometry.dispose();
    this.frames.forEach((f) => { f.uniforms.uMap.value?.dispose(); f.meshes.forEach((m) => m.material.dispose()); });
    this.renderer.dispose();
  }
}
