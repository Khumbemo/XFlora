// Pl@ntNet API client (https://my.plantnet.org). The user enters their own API key in Settings.
// Add the app's domain (and localhost for development) to "Authorized domains" in the
// Pl@ntNet account settings, or browser requests will be blocked.
const BASE = 'https://my-api.plantnet.org';

async function post(path, apiKey, blob, organ, extra = {}) {
  if (!apiKey) throw new Error('Add your Pl@ntNet API key in Settings first.');
  const form = new FormData();
  form.append('images', blob, 'photo.jpg');
  if (organ) form.append('organs', organ);
  const url = new URL(path, BASE);
  url.searchParams.set('api-key', apiKey);
  url.searchParams.set('lang', 'en');
  Object.entries(extra).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url, { method: 'POST', body: form });
  if (res.status === 404) return { results: [] };
  if (!res.ok) {
    let msg = `Pl@ntNet error ${res.status}`;
    try {
      const body = await res.json();
      if (body.message) msg += `: ${body.message}`;
    } catch { /* ignore */ }
    if (res.status === 401) msg = 'Pl@ntNet rejected the API key. Check it in Settings.';
    throw new Error(msg);
  }
  return res.json();
}

// Identify a plant species. organ: leaf | flower | fruit | bark | auto
export async function identifyPlant(apiKey, blob, organ = 'auto') {
  const data = await post('/v2/identify/all', apiKey, blob, organ, { 'include-related-images': 'false' });
  return (data.results || []).slice(0, 5).map((r) => ({
    score: r.score,
    latin: r.species?.scientificNameWithoutAuthor,
    common: r.species?.commonNames?.[0] || '',
    family: r.species?.family?.scientificNameWithoutAuthor || '',
  }));
}

// Identify a plant disease from a photo of the affected part.
export async function identifyDisease(apiKey, blob) {
  const data = await post('/v2/diseases/identify', apiKey, blob, null);
  return (data.results || []).slice(0, 5).map((r) => ({
    score: r.score,
    name: r.description || r.name || r.label || 'Unknown',
    code: r.name || '',
  }));
}
