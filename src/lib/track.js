// Mencatat satu kunjungan halaman tanpa cookie. Pengunjung dihitung sekali per hari per browser.
const sourceOf = (referrer) => {
  if (!referrer) return 'direct';
  let host = '';
  try { host = new URL(referrer).hostname; } catch { return 'other'; }
  if (host === location.hostname) return 'internal';
  if (/(^|\.)(google|bing|yahoo|duckduckgo|yandex|baidu|ecosia)\./.test(host)) return 'search';
  if (/(^|\.)(instagram|facebook|fb|t|x|twitter|linkedin|tiktok|youtube|vimeo|threads|pinterest|whatsapp|wa)\.(com|me|co|net)$/.test(host)) return 'social';
  return 'other';
};

export function track(path) {
  if (navigator.doNotTrack === '1' || navigator.webdriver) return;
  let fresh = false;
  let source = 'internal';
  try {
    const day = new Date().toDateString();
    fresh = localStorage.getItem('visit-day') !== day;
    if (fresh) localStorage.setItem('visit-day', day);
    if (!sessionStorage.getItem('visit-landed')) {
      sessionStorage.setItem('visit-landed', '1');
      source = sourceOf(document.referrer);
    }
  } catch { /* Penyimpanan diblokir: tetap hitung kunjungannya. */ }
  const body = JSON.stringify({
    path, source, fresh,
    device: matchMedia('(max-width: 760px), (pointer: coarse)').matches ? 'mobile' : 'desktop',
  });
  const blob = new Blob([body], { type: 'application/json' });
  if (!navigator.sendBeacon?.('/api/track', blob)) fetch('/api/track', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(() => {});
}
