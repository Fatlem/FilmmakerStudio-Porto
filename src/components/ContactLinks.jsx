import { site } from '../content/site.js';
import { isPlaceholder } from '../lib/utils.js';
import Ph from './Ph.jsx';

export const Email = () => (isPlaceholder(site.contact.email)
  ? <Ph>{site.contact.email}</Ph>
  : <a className="line" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>);

export const Social = ({ s, label = false }) => (s.url
  ? <a className="line" href={s.url} target="_blank" rel="noreferrer">{label ? s.label : s.handle || s.label}</a>
  : <Ph>{label ? `[${s.label}]` : s.handle}</Ph>);
