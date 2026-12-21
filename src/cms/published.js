import { SITE_QUERY } from './query.js';

export function contentUrl({ projectId, dataset, apiVersion }) {
  return `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}?perspective=published&query=${encodeURIComponent(SITE_QUERY)}`;
}

export async function readPublished(config) {
  const res = await fetch(contentUrl(config), { signal: AbortSignal.timeout(4500) });
  if (!res.ok) throw new Error(`CMS ${res.status}`);
  const { result } = await res.json();
  if (!Array.isArray(result?.films)) throw new Error('Invalid CMS response');
  return result;
}
