// Local weather from Open-Meteo (free, no key): place search and a 7-day forecast.
// Only the rounded coordinates of the place the user picked are sent.
const CACHE = 'xflora:weather';
const MAX_AGE = 3 * 60 * 60 * 1000; // 3 hours

export async function searchPlaces(name, lang = 'en') {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', name);
  url.searchParams.set('count', '5');
  url.searchParams.set('language', lang);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((r) => ({
    name: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
    lat: Math.round(r.latitude * 100) / 100,
    lon: Math.round(r.longitude * 100) / 100,
    elev: r.elevation == null ? null : Math.round(r.elevation),
    tz: r.timezone || null,
  }));
}

export function hereLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('unsupported')); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: Math.round(p.coords.latitude * 100) / 100, lon: Math.round(p.coords.longitude * 100) / 100 }),
      reject, { timeout: 15000, maximumAge: 3600000 });
  });
}

// Height above sea level (m) of a point, from Open-Meteo's elevation service; null if it fails.
export async function elevationAt({ lat, lon }) {
  try {
    const url = new URL('https://api.open-meteo.com/v1/elevation');
    url.searchParams.set('latitude', String(lat));
    url.searchParams.set('longitude', String(lon));
    const res = await fetch(url);
    if (!res.ok) return null;
    const e = (await res.json()).elevation?.[0];
    return e == null ? null : Math.round(e);
  } catch { return null; }
}

// 7 days of { date, min, max, rain, code }. Cached for 3 hours per place.
export async function forecast({ lat, lon }, force = false) {
  const key = `${lat},${lon}`;
  try {
    const c = JSON.parse(localStorage.getItem(CACHE));
    if (!force && c?.key === key && Date.now() - c.at < MAX_AGE) return c.days;
  } catch { /* no cache */ }
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', lat);
  url.searchParams.set('longitude', lon);
  url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const d = (await res.json()).daily;
  const days = d.time.map((date, i) => ({
    date, min: d.temperature_2m_min[i], max: d.temperature_2m_max[i],
    rain: d.precipitation_sum[i] || 0, code: d.weather_code[i],
  }));
  try { localStorage.setItem(CACHE, JSON.stringify({ key, at: Date.now(), days })); } catch { /* full */ }
  return days;
}

// WMO weather code -> simple sky kind for an icon.
export function sky(code) {
  if (code === 0 || code === 1) return 'sun';
  if (code === 2 || code === 3) return 'cloud';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  if (code >= 51) return 'rain';
  return 'cloud';
}

// Plantings in the ground that a warning affects. Frost: crops not sown in autumn are treated
// as frost-tender. Heat: seedlings and crops being cut. Rain: crops being cut.
const AUTUMN = [9, 10, 11];
export function atRisk(key, plan, byId) {
  const inGround = plan.filter((p) => ['sown', 'growing', 'harvesting'].includes(p.status) && byId[p.flowerId]);
  const hit = inGround.filter((p) => {
    const f = byId[p.flowerId];
    if (key === 'wx.frost') return !f.sow.some((m) => AUTUMN.includes(m));
    if (key === 'wx.heat') return p.status === 'sown' || p.status === 'harvesting';
    if (key === 'wx.rain') return p.status === 'harvesting';
    return false;
  });
  return [...new Set(hit.map((p) => byId[p.flowerId].name + (p.bed ? ` (${p.bed})` : '')))];
}

// Grower advice for the coming week. Each item: [key, vars].
export function advice(days) {
  const out = [];
  const frost = days.find((d) => d.min <= 2);
  if (frost) out.push({ level: 'bad', key: 'wx.frost', vars: { date: frost.date, t: Math.round(frost.min) } });
  const hot = days.find((d) => d.max >= 32);
  if (hot) out.push({ level: 'warn', key: 'wx.heat', vars: { date: hot.date, t: Math.round(hot.max) } });
  const wet = days.find((d) => d.rain >= 15);
  if (wet) out.push({ level: 'warn', key: 'wx.rain', vars: { date: wet.date, mm: Math.round(wet.rain) } });
  const dry = days.slice(0, 5).every((d) => d.rain < 1) && days.slice(0, 5).some((d) => d.max >= 24);
  if (dry) out.push({ level: 'info', key: 'wx.dry' });
  if (!frost && !hot && !wet && days.slice(0, 3).every((d) => d.min >= 8 && d.max <= 28)) out.push({ level: 'ok', key: 'wx.good' });
  return out;
}
