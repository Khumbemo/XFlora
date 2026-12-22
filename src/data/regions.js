// Growing regions: where on Earth the farm is, and what that means for planting.
//
// A region is a point (latitude, longitude), an elevation and a time zone. From those the app
// works out the continent, the hemisphere, the latitude band, the elevation band, the GMT
// offset, the shortest and longest day of the year, the frost risk and, from all of these, the
// growing climate used for planting months (see climate.js). Elevation matters as much as
// latitude: air cools about 6.5 °C for every 1,000 m, so a tropical hill town grows the
// flowers of a mild subtropical or temperate garden.
//
// The presets are typical places, not exact boundaries; "My farm location" or "Custom" give a
// profile for any spot.

export const CONTINENTS = ['asia', 'europe', 'africa', 'northAmerica', 'southAmerica', 'oceania'];

// id, continent, place name (kept in English), lat, lon, elevation (m), IANA time zone
const R = (id, continent, name, lat, lon, elev, tz) => ({ id, continent, name, lat, lon, elev, tz });

export const REGIONS = [
  R('in-north', 'asia', 'India – North plains (Delhi, Punjab, UP)', 28.6, 77.2, 216, 'Asia/Kolkata'),
  R('in-east', 'asia', 'India – East (Kolkata, Odisha, Bihar)', 22.57, 88.36, 9, 'Asia/Kolkata'),
  R('in-ne-plains', 'asia', 'India – Northeast plains (Guwahati, Assam)', 26.14, 91.74, 55, 'Asia/Kolkata'),
  R('in-ne-hills', 'asia', 'India – Northeast hills (Shillong, Kohima, Aizawl)', 25.57, 91.88, 1500, 'Asia/Kolkata'),
  R('in-himalaya', 'asia', 'India – Himalayan hills (Shimla, Darjeeling)', 31.1, 77.17, 2200, 'Asia/Kolkata'),
  R('in-west', 'asia', 'India – West coast (Mumbai, Goa)', 19.07, 72.88, 14, 'Asia/Kolkata'),
  R('in-deccan', 'asia', 'India – Deccan plateau (Bengaluru, Pune, Hyderabad)', 12.97, 77.59, 920, 'Asia/Kolkata'),
  R('in-south', 'asia', 'India – South coast (Chennai, Kerala)', 13.08, 80.27, 6, 'Asia/Kolkata'),
  R('in-nilgiri', 'asia', 'India – Nilgiri hills (Ooty, Kodaikanal)', 11.41, 76.7, 2240, 'Asia/Kolkata'),
  R('np-valley', 'asia', 'Nepal – Kathmandu valley', 27.7, 85.32, 1400, 'Asia/Kathmandu'),
  R('bd', 'asia', 'Bangladesh (Dhaka)', 23.81, 90.41, 10, 'Asia/Dhaka'),
  R('lk', 'asia', 'Sri Lanka – lowlands (Colombo)', 6.93, 79.86, 5, 'Asia/Colombo'),
  R('pk-punjab', 'asia', 'Pakistan – Punjab (Lahore)', 31.55, 74.34, 217, 'Asia/Karachi'),
  R('cn-south', 'asia', 'China – South (Guangzhou, Shenzhen)', 23.13, 113.26, 20, 'Asia/Shanghai'),
  R('cn-yunnan', 'asia', 'China – Yunnan plateau (Kunming)', 25.04, 102.71, 1890, 'Asia/Shanghai'),
  R('cn-north', 'asia', 'China – North (Beijing)', 39.9, 116.4, 44, 'Asia/Shanghai'),
  R('jp', 'asia', 'Japan (Tokyo, Osaka)', 35.68, 139.69, 40, 'Asia/Tokyo'),
  R('kr', 'asia', 'Korea (Seoul)', 37.57, 126.98, 38, 'Asia/Seoul'),
  R('sea-low', 'asia', 'Southeast Asia – lowlands (Bangkok, Kuala Lumpur)', 13.75, 100.5, 2, 'Asia/Bangkok'),
  R('sea-high', 'asia', 'Southeast Asia – highlands (Da Lat, Cameron Highlands)', 11.94, 108.44, 1500, 'Asia/Ho_Chi_Minh'),
  R('id-java', 'asia', 'Indonesia – Java (Jakarta)', -6.2, 106.82, 8, 'Asia/Jakarta'),
  R('ph', 'asia', 'Philippines (Manila)', 14.6, 120.98, 10, 'Asia/Manila'),
  R('gulf', 'asia', 'Middle East – Gulf (Dubai, Riyadh)', 25.2, 55.27, 5, 'Asia/Dubai'),
  R('uk', 'europe', 'UK and Ireland (London, Dublin)', 51.51, -0.13, 11, 'Europe/London'),
  R('eu-north', 'europe', 'Northern Europe (Stockholm, Oslo)', 59.33, 18.07, 28, 'Europe/Stockholm'),
  R('eu-west', 'europe', 'Western Europe (Paris, Brussels)', 48.86, 2.35, 35, 'Europe/Paris'),
  R('nl', 'europe', 'Netherlands (Amsterdam)', 52.37, 4.9, 0, 'Europe/Amsterdam'),
  R('eu-central', 'europe', 'Central Europe (Berlin, Warsaw)', 52.52, 13.4, 34, 'Europe/Berlin'),
  R('alps', 'europe', 'Alps (Innsbruck, Bern)', 47.26, 11.39, 574, 'Europe/Vienna'),
  R('med', 'europe', 'Mediterranean (Rome, Athens)', 41.9, 12.5, 21, 'Europe/Rome'),
  R('es', 'europe', 'Spain – interior (Madrid)', 40.42, -3.7, 650, 'Europe/Madrid'),
  R('ke', 'africa', 'Kenya highlands (Nairobi, Naivasha)', -1.29, 36.82, 1795, 'Africa/Nairobi'),
  R('et', 'africa', 'Ethiopian highlands (Addis Ababa)', 9.03, 38.74, 2355, 'Africa/Addis_Ababa'),
  R('af-west', 'africa', 'West Africa (Lagos, Accra)', 6.52, 3.38, 40, 'Africa/Lagos'),
  R('za-cape', 'africa', 'South Africa – Cape (Cape Town)', -33.92, 18.42, 10, 'Africa/Johannesburg'),
  R('za-highveld', 'africa', 'South Africa – Highveld (Johannesburg)', -26.2, 28.05, 1753, 'Africa/Johannesburg'),
  R('af-north', 'africa', 'North Africa (Cairo, Morocco coast)', 30.04, 31.24, 23, 'Africa/Cairo'),
  R('us-ne', 'northAmerica', 'USA – Northeast (New York, Boston)', 40.71, -74.0, 10, 'America/New_York'),
  R('us-pnw', 'northAmerica', 'USA – Pacific Northwest (Seattle, Portland)', 47.61, -122.33, 50, 'America/Los_Angeles'),
  R('us-ca', 'northAmerica', 'USA – California (Los Angeles, San Diego)', 34.05, -118.24, 90, 'America/Los_Angeles'),
  R('us-south', 'northAmerica', 'USA – South (Houston, Atlanta)', 29.76, -95.37, 15, 'America/Chicago'),
  R('us-fl', 'northAmerica', 'USA – Florida (Miami)', 25.76, -80.19, 2, 'America/New_York'),
  R('us-mountain', 'northAmerica', 'USA – Mountain West (Denver)', 39.74, -104.99, 1609, 'America/Denver'),
  R('ca', 'northAmerica', 'Canada (Toronto, Vancouver)', 43.65, -79.38, 76, 'America/Toronto'),
  R('mx-high', 'northAmerica', 'Mexico – central highlands (Mexico City)', 19.43, -99.13, 2240, 'America/Mexico_City'),
  R('caribbean', 'northAmerica', 'Caribbean (Jamaica, Puerto Rico)', 18.0, -76.8, 10, 'America/Jamaica'),
  R('co-high', 'southAmerica', 'Colombia – highlands (Bogotá, Medellín)', 4.71, -74.07, 2640, 'America/Bogota'),
  R('ec-high', 'southAmerica', 'Ecuador – highlands (Quito)', -0.18, -78.47, 2850, 'America/Guayaquil'),
  R('amazon', 'southAmerica', 'Amazon lowlands (Manaus)', -3.12, -60.02, 92, 'America/Manaus'),
  R('br-se', 'southAmerica', 'Brazil – South-East (São Paulo)', -23.55, -46.63, 760, 'America/Sao_Paulo'),
  R('ar', 'southAmerica', 'Argentina – Pampas (Buenos Aires)', -34.6, -58.38, 25, 'America/Argentina/Buenos_Aires'),
  R('cl', 'southAmerica', 'Chile – central valley (Santiago)', -33.45, -70.67, 570, 'America/Santiago'),
  R('au-sydney', 'oceania', 'Australia – Sydney, Perth', -33.87, 151.21, 58, 'Australia/Sydney'),
  R('au-south', 'oceania', 'Australia – Melbourne, Tasmania', -37.81, 144.96, 31, 'Australia/Melbourne'),
  R('au-north', 'oceania', 'Australia – tropical north (Cairns, Darwin)', -16.92, 145.77, 5, 'Australia/Brisbane'),
  R('nz', 'oceania', 'New Zealand (Auckland, Christchurch)', -36.85, 174.76, 20, 'Pacific/Auckland'),
  R('pacific', 'oceania', 'Pacific islands (Fiji, Samoa)', -18.14, 178.44, 5, 'Pacific/Fiji'),
];

export const regionById = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

// Continent from a time zone name, with latitude/longitude to split the Americas.
export function continentOf({ tz, lat, lon }) {
  const head = String(tz || '').split('/')[0];
  if (head === 'Asia') return 'asia';
  if (head === 'Europe') return 'europe';
  if (head === 'Africa') return 'africa';
  if (head === 'Australia' || head === 'Pacific') return 'oceania';
  if (head === 'America') return lat < 12 && lon > -82 ? 'southAmerica' : 'northAmerica';
  // No useful zone: a rough guess from the coordinates.
  if (lat == null || lon == null) return null;
  if (lon < -30) return lat < 12 ? 'southAmerica' : 'northAmerica';
  if (lon > 110 && lat < -10) return 'oceania';
  if (lon < 60 && lat > 36) return 'europe';
  if (lon < 52 && lat <= 36) return 'africa';
  return 'asia';
}

// "GMT+5:30" for a time zone today (follows daylight saving), or for the device.
export function gmtOf(tz) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz || undefined, timeZoneName: 'shortOffset' }).formatToParts(new Date());
    const v = parts.find((p) => p.type === 'timeZoneName')?.value || '';
    return v === 'GMT' ? 'GMT+0' : v;
  } catch {
    const m = -new Date().getTimezoneOffset();
    const h = Math.trunc(m / 60);
    const mm = Math.abs(m % 60);
    return `GMT${m >= 0 ? '+' : '-'}${Math.abs(h)}${mm ? `:${String(mm).padStart(2, '0')}` : ''}`;
  }
}

// Chrome and Android still report some zones by their old names.
const OLD_ZONES = {
  'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Rangoon': 'Asia/Yangon', 'Asia/Dacca': 'Asia/Dhaka', 'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
};
export const deviceZone = () => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return OLD_ZONES[tz] || tz;
  } catch { return ''; }
};

// Hours of daylight on the shortest and longest days, from latitude (Earth's tilt 23.44°).
export function dayLength(lat) {
  const tilt = 23.44 * Math.PI / 180;
  const phi = Math.max(-89, Math.min(89, lat)) * Math.PI / 180;
  const hours = (decl) => {
    const x = -Math.tan(phi) * Math.tan(decl);
    if (x <= -1) return 24;
    if (x >= 1) return 0;
    return (24 / Math.PI) * Math.acos(x);
  };
  const a = hours(tilt);
  const b = hours(-tilt);
  return { min: Math.round(Math.min(a, b) * 10) / 10, max: Math.round(Math.max(a, b) * 10) / 10 };
}

export function latBand(lat) {
  const a = Math.abs(lat);
  if (a < 23.5) return 'tropical';
  if (a < 35) return 'subtropical';
  if (a < 55) return 'temperate';
  return 'cold';
}

export function elevBand(elev) {
  if (elev == null) return null;
  if (elev < 600) return 'lowland';
  if (elev < 1500) return 'upland';
  if (elev < 2500) return 'highland';
  return 'mountain';
}

// The growing climate for a place. Height cools the air, so hills shift a band toward the poles.
// highland: a warm-latitude hill area, where cool-climate shrubs and bulbs that fail on the
// plains grow well.
export function growingClimate(lat, elev = 0) {
  const band = latBand(lat);
  const e = elev || 0;
  if (band === 'tropical') {
    if (e >= 1200) return { climate: 'subtropical', highland: true };
    return { climate: 'tropical', highland: false };
  }
  if (band === 'subtropical') {
    if (e >= 1800) return { climate: 'temperate', highland: false };
    if (e >= 1000) return { climate: 'subtropical', highland: true };
    return { climate: 'subtropical', highland: false };
  }
  return { climate: 'temperate', highland: false };
}

// Frost risk: none (frost-free), light (a few light frosts some years) or hard (every winter).
export function frostRisk(lat, elev = 0) {
  const a = Math.abs(lat);
  const e = elev || 0;
  if (a < 23.5) return e >= 2000 ? 'light' : 'none';
  if (a < 30) return e >= 2000 ? 'hard' : e >= 1000 || a >= 26 ? 'light' : 'none';
  if (a < 36) return e >= 1000 ? 'hard' : 'light';
  return 'hard';
}

// Everything the app knows about a place. Accepts a preset, a farm location or custom input.
export function profileOf(place) {
  if (!place || place.lat == null || Number.isNaN(Number(place.lat))) return null;
  const lat = Number(place.lat);
  const lon = place.lon == null || place.lon === '' ? null : Number(place.lon);
  const elev = place.elev == null || place.elev === '' ? null : Number(place.elev);
  // A typed-in place far from the phone: no time zone, so estimate it from the longitude
  // (15° per hour) instead of using the phone's own zone.
  const guessTz = !place.tz && lon != null;
  const tz = place.tz || (guessTz ? null : deviceZone());
  const { climate, highland } = growingClimate(lat, elev || 0);
  const h = guessTz ? Math.round(lon / 15) : 0;
  return {
    name: place.name || '',
    continent: place.continent || continentOf({ tz, lat, lon }),
    lat, lon, elev, tz,
    hemisphere: lat < 0 ? 'south' : 'north',
    latBand: latBand(lat),
    elevBand: elevBand(elev),
    gmt: guessTz ? `≈ GMT${h >= 0 ? '+' : '-'}${Math.abs(h)}` : gmtOf(tz),
    day: dayLength(lat),
    frost: frostRisk(lat, elev || 0),
    climate,
    highland,
    zone: highland ? `${latBand(lat) === 'tropical' ? 'tropical' : 'subtropical'}Highland` : climate,
  };
}

// The preset that matches the device's time zone, if any (first match).
export function guessRegion() {
  const tz = deviceZone();
  return REGIONS.find((r) => r.tz === tz) || null;
}

// The settings a region sets: the region itself plus hemisphere, climate and highland.
// mode: 'preset' (id), 'farm' (the weather card's place) or 'custom' (typed in).
export function regionSettings(mode, place) {
  const p = profileOf(place);
  if (!p) return null;
  const region = { mode, id: place.id || null, name: place.name || '', lat: p.lat, lon: p.lon, elev: p.elev, tz: place.tz || null, continent: place.continent || null };
  return { region, hemisphere: p.hemisphere, climate: p.climate, highland: p.highland };
}
