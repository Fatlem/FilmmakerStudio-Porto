import MotionLabel from './MotionLabel.jsx';
import { site } from '../content/site.js';
import { isPlaceholder } from '../lib/utils.js';
import Ph from './Ph.jsx';

export const Email = () => (isPlaceholder(site.contact.email)
  ? <Ph>{site.contact.email}</Ph>
  : <a className="line" href={`mailto:${site.contact.email}`}><MotionLabel>{site.contact.email}</MotionLabel></a>);

export const Social = ({ s, label = false }) => (s.url
  ? <a className="line" href={s.url} target="_blank" rel="noreferrer"><MotionLabel>{label ? s.label : s.handle || s.label}</MotionLabel></a>
  : <Ph>{label ? `[${s.label}]` : s.handle}</Ph>);
