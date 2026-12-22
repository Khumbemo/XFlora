import { FLOWERS, byId } from '../data/flowers.js';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Convert a calendar month (1-12) to the catalog's northern-hemisphere month.
export function catalogMonth(month, hemisphere) {
  return hemisphere === 'south' ? ((month + 5) % 12) + 1 : month;
}

const DEMAND = { 'very high': 4, high: 3, medium: 2, low: 1 };

export function addDays(date, days) {
  const d = parseDate(date);
  d.setDate(d.getDate() + days);
  return d;
}

let LOCALE;
export function setDateLocale(locale) { LOCALE = locale; }

// A plain "YYYY-MM-DD" string means a local calendar day. new Date("2026-12-09") would read it
// as UTC midnight, which shows the previous day for anyone west of UTC.
export function parseDate(d) {
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const [y, m, day] = d.split('-').map(Number);
    return new Date(y, m - 1, day);
  }
  return new Date(d);
}

// Building a date formatter is slow, so each one is made once per language.
const formatters = new Map();
function format(date, kind, options) {
  if (Number.isNaN(date.getTime())) return 'Invalid Date';
  const key = `${LOCALE} ${kind}`;
  if (!formatters.has(key)) formatters.set(key, new Intl.DateTimeFormat(LOCALE, options));
  return formatters.get(key).format(date);
}

export function fmtDate(d) {
  return format(parseDate(d), 'day', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function monthName(i) {
  return format(new Date(2026, i, 1), 'month', { month: 'short' });
}

export function toISODate(d) {
  const x = parseDate(d);
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const day = String(x.getDate()).padStart(2, '0');
  return `${x.getFullYear()}-${m}-${day}`;
}

// Months (catalog months) that the user's plantings already cover with blooms.
function coveredBloomMonths(plan) {
  const covered = new Set();
  plan.filter((p) => p.status !== 'done').forEach((p) => byId[p.flowerId]?.bloom.forEach((m) => covered.add(m)));
  return covered;
}

// Recommendations for one date.
// Returns { sowNow, cutNow, followOn } where each sowNow item has a score and reasons.
export function recommend(date, hemisphere, plan = []) {
  const d = new Date(date);
  const month = catalogMonth(d.getMonth() + 1, hemisphere);
  const covered = coveredBloomMonths(plan);
  const planted = new Set(plan.filter((p) => p.status !== 'done').map((p) => p.flowerId));

  // Flowers that only grow well in cool hill areas are left out in warm climates.
  const sowNow = FLOWERS.filter((f) => !f.hills && f.sow.includes(month))
    .map((f) => {
      const harvest = addDays(d, f.daysToBloom);
      const gap = f.bloom.filter((m) => !covered.has(m)).length;
      const reasons = [];
      let score = DEMAND[f.demand] * 2;
      if (gap > 0) {
        score += gap * 1.5;
        reasons.push(['reason.fillsGap', { n: gap }]);
      }
      if (f.daysToBloom <= 80) {
        score += 2;
        reasons.push(['reason.quick']);
      }
      if (f.vaseLife >= 10) {
        score += 1;
        reasons.push(['reason.longVase', { n: f.vaseLife }]);
      }
      if (planted.has(f.id)) {
        score -= 2;
        reasons.push(['reason.already']);
      }
      if (DEMAND[f.demand] >= 3) reasons.unshift(['reason.demand.' + f.demand.replace(' ', '_')]);
      return { flower: f, score, harvest, reasons };
    })
    .sort((a, b) => b.score - a.score);

  const cutNow = FLOWERS.filter((f) => f.bloom.includes(month));

  const followOn = followOnSuggestions(plan, hemisphere);

  return { month, sowNow, cutNow, followOn };
}

// For each active planting, when does it finish and what should go into that bed next?
export function followOnSuggestions(plan, hemisphere) {
  return plan
    .filter((p) => p.status !== 'done' && byId[p.flowerId])
    .map((p) => {
      const f = byId[p.flowerId];
      const start = parseDate(p.plantDate);
      const firstCut = addDays(start, f.daysToBloom);
      // Harvest window: bulbs and corms are cut in about a month; other crops
      // keep producing for their bloom season, capped at 3 months.
      const windowDays = ['Bulb', 'Corm'].includes(f.type) ? 30 : Math.min(3, Math.max(1, f.bloom.length)) * 30;
      const bedFree = addDays(firstCut, windowDays);
      const freeMonth = catalogMonth(bedFree.getMonth() + 1, hemisphere);
      // Anything sowable within 3 months of the bed freeing up.
      const lookahead = [0, 1, 2].map((k) => ((freeMonth - 1 + k) % 12) + 1);
      const fits = (n) => n && !n.hills && n.id !== f.id && n.sow.some((m) => lookahead.includes(m));
      let candidates = f.next.map((id) => byId[id]).filter(fits);
      if (candidates.length === 0) candidates = FLOWERS.filter(fits);
      return { planting: p, flower: f, firstCut, bedFree, candidates: candidates.slice(0, 4) };
    })
    .sort((a, b) => a.bedFree - b.bedFree);
}

// Month-by-month calendar for a year: what to sow and what to cut in each month.
export function yearCalendar(hemisphere) {
  return MONTHS.map((label, i) => {
    const m = catalogMonth(i + 1, hemisphere);
    return {
      label,
      sow: FLOWERS.filter((f) => !f.hills && f.sow.includes(m)),
      cut: FLOWERS.filter((f) => f.bloom.includes(m)),
    };
  });
}
