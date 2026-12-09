// Stem forecast: how many stems each planting should give, week by week,
// and what customer orders (through bouquet recipes) will need.
import { byId } from '../data/flowers.js';
import { CARE } from '../data/care.js';
import { addDays, followOnSuggestions, parseDate, toISODate } from './recommend.js';

// Seed-sown crops lose some plants; bulbs, corms, tubers and bought plants mostly come up.
const SURVIVAL = { Annual: 0.8, Biennial: 0.8, Perennial: 0.9 };

export function plantsFrom(planting, flower) {
  return Math.round((Number(planting.qty) || 0) * (SURVIVAL[flower.type] ?? 0.95));
}

// Monday of the week that holds `d`.
export function weekStart(d) {
  const x = parseDate(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

// Stems per flower per week for `weeks` weeks from this week.
// Returns { weeks: [{ start, key, total, byFlower: {id: stems} }], missingQty: [plantings], flowers: [ids] }.
export function stemForecast(plan, hemisphere, weeks = 12, today = new Date()) {
  const first = weekStart(today);
  const out = Array.from({ length: weeks }, (_, i) => {
    const start = addDays(first, i * 7);
    return { start, key: toISODate(start), total: 0, byFlower: {} };
  });
  const end = addDays(first, weeks * 7);
  const missingQty = [];
  const flowers = new Set();

  for (const x of followOnSuggestions(plan, hemisphere)) {
    const { planting: p, flower: f, firstCut, bedFree } = x;
    if (!(Number(p.qty) > 0)) { missingQty.push(p); continue; }
    const total = plantsFrom(p, f) * (CARE[f.id]?.stems || 1);
    const days = Math.max(1, Math.round((bedFree - firstCut) / 86400000));
    const perDay = total / days;
    if (bedFree <= first || firstCut >= end) continue;
    out.forEach((w) => {
      const wEnd = addDays(w.start, 7);
      const from = Math.max(w.start, firstCut), to = Math.min(wEnd, bedFree);
      const overlap = (to - from) / 86400000;
      if (overlap <= 0) return;
      const n = perDay * overlap;
      w.byFlower[f.id] = (w.byFlower[f.id] || 0) + n;
      w.total += n;
      flowers.add(f.id);
    });
  }
  out.forEach((w) => {
    w.total = Math.round(w.total);
    for (const k of Object.keys(w.byFlower)) w.byFlower[k] = Math.round(w.byFlower[k]);
  });
  return { weeks: out, missingQty, flowers: [...flowers].sort((a, b) => byId[a].name.localeCompare(byId[b].name)) };
}

// Stems an order needs: recipe items × number of bouquets.
export function orderNeeds(order, recipes) {
  const r = recipes.find((x) => x.id === order.recipeId);
  if (!r) return {};
  const n = Math.max(1, Number(order.qty) || 1);
  const need = {};
  r.items.forEach((it) => { need[it.flowerId] = (need[it.flowerId] || 0) + (Number(it.stems) || 0) * n; });
  return need;
}

// Ordered stems per week, so the forecast can show what is already spoken for.
export function orderedByWeek(orders, recipes, weeks) {
  return weeks.map((w) => {
    const wEnd = toISODate(addDays(w.start, 7));
    const need = {};
    orders.filter((o) => o.status !== 'done' && o.recipeId && o.due >= w.key && o.due < wEnd)
      .forEach((o) => Object.entries(orderNeeds(o, recipes)).forEach(([id, n]) => { need[id] = (need[id] || 0) + n; }));
    return need;
  });
}

// Recipe costing. value: what each stem is worth to you; labour and materials on top.
export function recipeCost(recipe) {
  const stems = recipe.items.reduce((s, it) => s + (Number(it.stems) || 0), 0);
  const flowers = recipe.items.reduce((s, it) => s + (Number(it.stems) || 0) * (Number(it.price) || 0), 0);
  const materials = Number(recipe.materials) || 0;
  const labour = (flowers + materials) * ((Number(recipe.labour) || 0) / 100);
  return { stems, flowers, materials, labour, price: flowers + materials + labour };
}

// How many of a recipe the forecast stems for one week can make.
export function canMake(recipe, week) {
  const counts = recipe.items.filter((it) => Number(it.stems) > 0)
    .map((it) => Math.floor((week?.byFlower[it.flowerId] || 0) / Number(it.stems)));
  return counts.length ? Math.min(...counts) : 0;
}

// Average sale price per stem from the harvest log, per flower (for recipe defaults).
export function avgPrices(harvests) {
  const acc = {};
  harvests.forEach((h) => {
    if (!(Number(h.price) > 0) || !(Number(h.sold) > 0)) return;
    const a = (acc[h.flowerId] ||= { v: 0, n: 0 });
    a.v += Number(h.price) * Number(h.sold); a.n += Number(h.sold);
  });
  return Object.fromEntries(Object.entries(acc).map(([k, a]) => [k, Math.round((a.v / a.n) * 100) / 100]));
}
