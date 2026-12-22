import { StorageClient } from '@supabase/storage-js';

export function config() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, '');
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) {
    throw Error('Supabase configuration missing');
  }
  return { url, headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: 'Bearer ' + key } : {}) } };
}

export function mediaBucket() {
  const { url, headers } = config();
  return new StorageClient(url + '/storage/v1', headers).from('filmmaker-media');
}

async function request(method, filter, row) {
  const { url, headers } = config();
  const endpoint = url + '/rest/v1/filmmaker_content?select=document' + filter;
  const response = await fetch(endpoint, {
    method, cache: 'no-store', signal: AbortSignal.timeout(8000),
    headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: row && JSON.stringify(row),
  });
  if (method === 'POST' && response.status === 409) return null;
  if (!response.ok) throw Error('Portfolio database ' + method + ' ' + response.status);
  const rows = await response.json();
  return rows[0]?.document ?? null;
}

export const readPortfolio = () => request('GET', '&id=eq.portfolio');
export function writePortfolio(previous, document) {
  const row = { id: 'portfolio', revision: document.revision, document };
  if (!previous) return request('POST', '', row);
  // The revision filter and the write run as a single database operation.
  return request('PATCH', '&id=eq.portfolio&revision=eq.' + encodeURIComponent(previous.revision), row);
}
