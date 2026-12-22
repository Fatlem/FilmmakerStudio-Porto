import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { parseVideo } from '../src/lib/utils.js';

/** { change, upload, ask }: `change()` menggambar ulang setelah isi draf diubah langsung, `ask()` meminta konfirmasi. */
export const Studio = createContext(null);
export const useStudio = () => useContext(Studio);

/** Pemberitahuan di pojok layar: proses, berhasil, atau gagal. */
export function Notice({ kind, title, text, link, onClose }) {
  return (
    <div className={`notice ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <i aria-hidden="true">{{ success: '✓', error: '!' }[kind]}</i>
      <div>
        <strong>{title}</strong>
        {text && <p>{text}</p>}
        {link && <a href="/" target="_blank" rel="noreferrer">Lihat situs ↗</a>}
      </div>
      {kind !== 'busy' && <button type="button" aria-label="Tutup pemberitahuan" onClick={onClose}>✕</button>}
    </div>
  );
}

/** Konfirmasi sebelum tindakan yang membuang sesuatu. */
export function Confirm({ title, text, action, danger = true, onAnswer }) {
  const ref = useRef(null);
  const answer = useRef(false);
  useEffect(() => { ref.current.showModal(); }, []);
  const close = (yes) => { answer.current = yes; ref.current.close(); };
  return (
    <dialog ref={ref} className="confirm" aria-labelledby="confirm-title" onClose={() => onAnswer(answer.current)}>
      <h2 id="confirm-title">{title}</h2>
      <p>{text}</p>
      <div>
        <button type="button" autoFocus onClick={() => close(false)}>Kembali</button>
        <button type="button" className={danger ? 'main red' : 'main'} onClick={() => close(true)}>{action}</button>
      </div>
    </dialog>
  );
}

/** Teks contoh, mis. "[Nama DOP]". Ditampilkan sebagai kolom kosong supaya tinggal diketik. */
export const isSample = (v) => typeof v === 'string' && /^\[[\s\S]*\]$/.test(v.trim());
const shown = (v) => (isSample(v) || v === '20XX' ? '' : v ?? '');

/** Tautan tanpa https:// dilengkapi sendiri. */
export const fixUrl = (v) => {
  const s = (v || '').trim();
  if (!s || s.startsWith('/')) return s;
  return s.replace(/^http:\/\//i, 'https://').replace(/^(?!https:\/\/)/i, 'https://');
};

function Sample({ text, onClear }) {
  return (
    <span className="sample">
      Situs masih menampilkan teks contoh “{text.length > 46 ? text.slice(0, 45) + '…' : text}”.{' '}
      <button type="button" className="text" onClick={onClear}>Hapus</button>
    </span>
  );
}

export function Field({ of, k, label, hint, long, url, options, onValue, ...rest }) {
  const { change } = useStudio();
  const raw = of[k];
  const set = (v) => { if (onValue) onValue(v); else of[k] = v; change(); };
  const Tag = long ? 'textarea' : 'input';
  const list = options && `opsi-${k}`;
  return (
    <div className="field">
      <label>
        {label}
        <Tag
          rows={long ? 4 : undefined} list={list} value={shown(raw)} {...rest}
          onChange={(e) => set(e.target.value)}
          onBlur={url ? () => { if (raw && fixUrl(raw) !== raw) set(fixUrl(raw)); } : undefined}
        />
      </label>
      {options && <datalist id={list}>{options.map((o) => <option key={o} value={o} />)}</datalist>}
      {isSample(raw) ? <Sample text={raw} onClear={() => set('')} /> : hint && <span className="hint">{hint}</span>}
    </div>
  );
}

/** Daftar teks, satu per baris. */
export function Lines({ of, k, label }) {
  const { change } = useStudio();
  const list = of[k] || [];
  const sample = list.length > 0 && list.every(isSample);
  const set = (v) => { of[k] = v; change(); };
  return (
    <div className="field">
      <label>
        {label}
        <textarea rows={5} value={sample ? '' : list.join('\n')} placeholder="Satu per baris" onChange={(e) => set(e.target.value.split('\n'))} />
      </label>
      {sample && <Sample text={list.join(', ')} onClear={() => set([])} />}
    </div>
  );
}

export function Card({ title, note, children }) {
  return <section className="card"><h2>{title}</h2>{note && <p className="hint">{note}</p>}{children}</section>;
}

export function More({ title, children }) {
  return <details className="card more"><summary>{title}</summary>{children}</details>;
}

const swap = (list, i, j) => { [list[i], list[j]] = [list[j], list[i]]; };

/** Baris berulang: kru, pendidikan, media sosial, penghargaan. */
export function Rows({ of, k, add, children, className = '' }) {
  const { change, ask } = useStudio();
  const list = of[k] || [];
  return (
    <div className="rows">
      {list.map((x, i) => (
        <div className={`entry ${className}`} key={i}>
          <div className="entry-fields">{children(x)}</div>
          <div className="tools">
            <button type="button" disabled={!i} aria-label="Pindah ke atas" onClick={() => { swap(list, i, i - 1); change(); }}>↑</button>
            <button type="button" disabled={i === list.length - 1} aria-label="Pindah ke bawah" onClick={() => { swap(list, i, i + 1); change(); }}>↓</button>
            <button
              type="button" aria-label="Hapus"
              onClick={async () => {
                if (Object.values(x).some(Boolean) && !await ask({ title: 'Hapus entri ini?', text: 'Entri hilang dari situs setelah perubahan diterbitkan.', action: 'Hapus' })) return;
                list.splice(list.indexOf(x), 1); change();
              }}
            >✕</button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => { of[k] = [...list, {}]; change(); }}>+ {add}</button>
    </div>
  );
}

/** Tombol sekaligus area seret-lepas untuk mengunggah. */
function Drop({ video, multiple, children, onUrl }) {
  const { upload } = useStudio();
  const [over, setOver] = useState(false);
  const [state, setState] = useState('');
  const take = async (files) => {
    const list = [...files].slice(0, multiple ? undefined : 1);
    for (const [i, file] of list.entries()) {
      const n = list.length > 1 ? ` ${i + 1}/${list.length}` : '';
      setState(`Mengunggah${n}…`);
      const url = await upload(file, video, (p) => setState(`Mengunggah${n} ${Math.round(p)}%`));
      if (url) onUrl(url);
    }
    setState('');
  };
  return (
    <label
      className={`drop ${over ? 'over' : ''}`} aria-busy={!!state}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!state) take(e.dataTransfer.files); }}
    >
      <span role="status">{state || children}</span>
      <input
        type="file" accept={video ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp'} multiple={multiple} disabled={!!state}
        onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; take(files); }}
      />
    </label>
  );
}

const picture = (src) => ({ src, alt: '', focusX: 0.5, focusY: 0.5 });
const pos = (p) => ({ objectPosition: `${(p.focusX ?? 0.5) * 100}% ${(p.focusY ?? 0.5) * 100}%` });

/** Jendela kecil: titik fokus dan keterangan gambar. */
function Adjust({ pic, onClose }) {
  const { change } = useStudio();
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  const x = pic.focusX ?? 0.5, y = pic.focusY ?? 0.5;
  const focus = (nx, ny) => {
    const c = (v) => Math.round(Math.min(1, Math.max(0, v)) * 100) / 100;
    pic.focusX = c(nx); pic.focusY = c(ny); change();
  };
  return (
    <dialog ref={ref} className="adjust" aria-label="Atur gambar" onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div>
        <p className="hint">Klik bagian terpenting gambar. Bagian itu tetap terlihat saat gambar dipotong.</p>
        <button
          type="button" className="focus" aria-label="Titik fokus gambar, geser dengan tombol panah"
          onClick={(e) => {
            if (!e.detail) return;
            const r = e.currentTarget.getBoundingClientRect();
            focus((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
          }}
          onKeyDown={(e) => {
            const d = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[e.key];
            if (d) { e.preventDefault(); focus(x + d[0], y + d[1]); }
          }}
        >
          <img src={pic.src} alt="" />
          <i style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />
        </button>
        <Field of={pic} k="alt" label="Keterangan gambar" hint="Dibacakan untuk pengunjung yang tidak bisa melihat gambar. Boleh dikosongkan." />
        <button type="button" className="main" onClick={() => ref.current.close()}>Selesai</button>
      </div>
    </dialog>
  );
}

/** Satu gambar. */
export function Picture({ of, k, label, hint }) {
  const { change } = useStudio();
  const [open, setOpen] = useState(false);
  const pic = of[k];
  const has = !!pic?.src;
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="media">
        {has && <img src={pic.src} alt="" style={pos(pic)} />}
        <div className="media-side">
          <Drop onUrl={(src) => { of[k] = picture(src); change(); }}>{has ? 'Ganti gambar' : '+ Pilih atau seret gambar ke sini'}</Drop>
          {has && (
            <div className="tools">
              <button type="button" onClick={() => setOpen(true)}>Atur</button>
              <button type="button" onClick={() => { of[k] = null; change(); }}>Hapus</button>
            </div>
          )}
        </div>
      </div>
      {hint && <span className="hint">{hint}</span>}
      {open && has && <Adjust pic={pic} onClose={() => setOpen(false)} />}
    </div>
  );
}

/** Banyak gambar sekaligus. */
export function Gallery({ of, k, label, onPoster }) {
  const { change } = useStudio();
  const [open, setOpen] = useState(null);
  const list = of[k] || [];
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="gallery">
        {list.map((pic, i) => (
          <figure key={`${pic.src}-${i}`}>
            <img src={pic.src || undefined} alt={pic.alt || ''} style={pos(pic)} />
            <div className="tools">
              <button type="button" disabled={!i} aria-label="Pindah ke kiri" onClick={() => { swap(list, i, i - 1); change(); }}>←</button>
              <button type="button" disabled={i === list.length - 1} aria-label="Pindah ke kanan" onClick={() => { swap(list, i, i + 1); change(); }}>→</button>
              <button type="button" onClick={() => setOpen(pic)}>Atur</button>
              <button type="button" aria-label="Hapus gambar" onClick={() => { list.splice(i, 1); change(); }}>✕</button>
            </div>
            {onPoster && <button type="button" className="text" onClick={() => onPoster(pic)}>Jadikan poster</button>}
          </figure>
        ))}
        <Drop multiple onUrl={(src) => { of[k] = [...(of[k] || []), picture(src)]; change(); }}>+ Tambah gambar<small>Bisa pilih beberapa sekaligus</small></Drop>
      </div>
      {open && <Adjust pic={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** Satu video. Dengan `onLink`, tautan YouTube atau Vimeo juga bisa dipakai. */
export function Video({ label, hint, value, onLink, onFile }) {
  const { change } = useStudio();
  const set = (fn, v) => { fn(v); change(); };
  const v = parseVideo(value);
  const bad = value && (!v || (!onLink && v.type === 'embed'));
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="media">
        {v?.type === 'file' && <video key={v.src} src={v.src} controls muted playsInline preload="metadata" />}
        <div className="media-side">
          {onLink && (
            <input
              aria-label={`${label}, tautan`} value={value || ''} placeholder="Tempel tautan YouTube atau Vimeo"
              onChange={(e) => set(onLink, e.target.value)}
              onBlur={() => { if (value && fixUrl(value) !== value) set(onLink, fixUrl(value)); }}
            />
          )}
          <Drop video onUrl={(url) => set(onFile, url)}>{onLink ? 'atau unggah file MP4 / WebM' : value ? 'Ganti video' : '+ Pilih atau seret video ke sini'}</Drop>
          {value && <div className="tools"><button type="button" onClick={() => set(onFile, '')}>Hapus video</button></div>}
        </div>
      </div>
      {bad ? <span className="warn">Tautan ini belum bisa diputar di situs. Pakai tautan video YouTube atau Vimeo, atau unggah filenya.</span>
        : v?.type === 'embed' ? <span className="good">✓ Video {/vimeo/i.test(value) ? 'Vimeo' : 'YouTube'} terbaca</span>
          : hint && <span className="hint">{hint}</span>}
    </div>
  );
}

/** Titik fokus video untuk layar tegak: HP hanya menampilkan potongan tengah video mendatar. */
export function Framing({ src, of, k }) {
  const { change } = useStudio();
  const x = of[k] ?? 0.5;
  const set = (v) => { of[k] = Math.round(Math.min(1, Math.max(0, v)) * 100) / 100; change(); };
  const drag = (e) => {
    if (e.buttons !== 1 && e.type !== 'pointerdown') return;
    const r = e.currentTarget.getBoundingClientRect();
    // geser ke kanan = melihat bagian kiri video, seperti menggeser gambar dengan jari
    const start = e.currentTarget.dataset.start;
    if (e.type === 'pointerdown') { e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.dataset.start = `${e.clientX},${x}`; return; }
    const [cx, cv] = (start || `${e.clientX},${x}`).split(',').map(Number);
    set(cv - ((e.clientX - cx) / r.width) * 0.35);
  };
  return (
    <div className="field framing">
      <span className="label">Posisi video di HP</span>
      <div className="framing-body">
        <div className="phone" onPointerDown={drag} onPointerMove={drag} title="Geser untuk mengatur posisi">
          <video src={src} muted loop autoPlay playsInline style={{ objectPosition: `${x * 100}% 50%` }} />
        </div>
        <div className="framing-side">
          <p className="hint">Layar HP berdiri tegak, jadi hanya sebagian video yang terlihat. Geser video di dalam bingkai, atau pakai penggeser, sampai bagian terpenting ada di tengah.</p>
          <input type="range" min="0" max="100" value={Math.round(x * 100)} aria-label="Posisi video di HP, kiri ke kanan" onChange={(e) => set(e.target.value / 100)} />
          <div className="framing-scale"><span>Kiri</span><span>Tengah</span><span>Kanan</span></div>
          <div className="tools">
            <button type="button" onClick={() => set(0.5)} disabled={x === 0.5}>Kembalikan ke tengah</button>
          </div>
        </div>
      </div>
    </div>
  );
}
