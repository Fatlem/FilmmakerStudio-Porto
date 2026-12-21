import MotionLabel from './MotionLabel.jsx';
import { useRef, useState } from 'react';
import { site } from '../content/site.js';
import { isPlaceholder } from '../lib/utils.js';

const TYPES = ['Short Film', 'Documentary', 'Commercial Film', 'Music Video', 'Cinematography', 'Videography', 'Video Editing', 'Other'];
const ENDPOINT = site.formEndpoint || import.meta.env.VITE_CONTACT_ENDPOINT || '';
const empty = { name: '', company: '', email: '', type: '', details: '' };

const rules = {
  name: (v) => (v.trim().length < 2 ? 'Isi nama lengkapmu.' : ''),
  email: (v) => (!v.trim() ? 'Isi alamat email.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Format email belum benar. Contoh: nama@domain.com'),
  type: (v) => (v ? '' : 'Pilih jenis project.'),
  details: (v) => (v.trim().length < 10 ? 'Ceritakan sedikit tentang projectnya, minimal 10 karakter.' : ''),
};

function Field({ id, label, hint, error, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}{hint && <span> ({hint})</span>}</label>
      {children}
      <p className="field-error" id={`${id}-error`}>{error}</p>
    </div>
  );
}

export default function ContactForm() {
  const [data, setData] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ kind: 'idle' }); // idle | sending | ok | error | off
  const form = useRef(null);
  const trap = useRef(null);

  const bind = (k) => ({
    id: k, name: k, value: data[k], 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : undefined,
    onChange: (e) => { const v = e.target.value; setData((d) => ({ ...d, [k]: v })); if (errors[k]) setErrors((x) => ({ ...x, [k]: rules[k](v) })); },
    onBlur: () => { if (rules[k] && data[k]) setErrors((x) => ({ ...x, [k]: rules[k](data[k]) })); },
  });

  const submit = async (e) => {
    e.preventDefault();
    const errs = Object.fromEntries(Object.entries(rules).map(([k, f]) => [k, f(data[k])]));
    setErrors(errs);
    const bad = Object.keys(errs).find((k) => errs[k]);
    if (bad) { setStatus({ kind: 'idle' }); form.current.elements[bad].focus(); return; }
    if (trap.current.value) return; // bot
    if (!ENDPOINT) { setStatus({ kind: 'off' }); return; }

    setStatus({ kind: 'sending' });
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ctl.signal });
      if (!res.ok) throw new Error(String(res.status));
      setStatus({ kind: 'ok' }); setData(empty); setErrors({});
    } catch {
      setStatus({ kind: 'error' });
    } finally { clearTimeout(t); }
  };

  const mail = !site.contact.email || isPlaceholder(site.contact.email) ? null
    : `mailto:${site.contact.email}?subject=${encodeURIComponent(`${data.type}: ${data.name}`)}&body=${encodeURIComponent(`${data.details}\n\n${data.name}${data.company ? `, ${data.company}` : ''}\n${data.email}`)}`;

  return (
    <form className="form" ref={form} onSubmit={submit} noValidate>
      <Field id="name" label="Full Name" error={errors.name}><input type="text" autoComplete="name" placeholder="Enter your name" {...bind('name')} /></Field>
      <Field id="company" label="Company / Organization" hint="Optional"><input type="text" autoComplete="organization" placeholder="Your company name" {...bind('company')} /></Field>
      <Field id="email" label="Email Address" error={errors.email}><input type="email" inputMode="email" autoComplete="email" placeholder="Enter your email" {...bind('email')} /></Field>
      <Field id="type" label="Project Type" error={errors.type}>
        <select className={data.type ? '' : 'is-empty'} {...bind('type')}>
          <option value="" disabled>Select a project type</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field id="details" label="Project Details" error={errors.details}><textarea rows="4" placeholder="Tell us about your idea or project" {...bind('details')} /></Field>
      <input ref={trap} className="trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <div className="form-end">
        <button type="submit" className="btn" disabled={status.kind === 'sending'}><MotionLabel>{status.kind === 'sending' ? 'Sending' : 'Submit'}</MotionLabel></button>
        <div className={`form-status ${status.kind}`} role="status">
          {status.kind === 'ok' && <p>Pesan terkirim. Terima kasih, balasannya akan masuk ke emailmu.</p>}
          {status.kind === 'error' && <p>Pesan gagal terkirim. Isianmu masih tersimpan di sini, coba kirim lagi.{mail && <> Atau <a className="line" href={mail}><MotionLabel>kirim lewat email</MotionLabel></a>.</>}</p>}
          {status.kind === 'off' && <p>Pesan belum terkirim karena pengiriman form belum diaktifkan di situs ini.{mail && <> Kamu bisa <a className="line" href={mail}><MotionLabel>mengirimnya lewat email</MotionLabel></a>.</>}</p>}
        </div>
      </div>
    </form>
  );
}
