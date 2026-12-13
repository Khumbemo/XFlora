// Beds, seed stock and customer orders: helpers that join them to the planting plan.
import { FLOWERS, byId } from '../data/flowers.js';
import { addDays, catalogMonth, followOnSuggestions, parseDate, toISODate } from './recommend.js';
import { uid } from './store.js';

const active = (plan) => plan.filter((p) => p.status !== 'done' && byId[p.flowerId]);

// Every bed name: the user's saved beds plus any bed typed on a planting.
export function bedNames(beds, plan) {
  const names = beds.map((b) => b.name);
  plan.forEach((p) => { if (p.bed && !names.includes(p.bed)) names.push(p.bed); });
  return names;
}

// For each bed: what grows there now, when it frees up and what could go in next.
export function bedOverview(beds, plan, hemisphere, today = new Date()) {
  const follow = followOnSuggestions(plan, hemisphere);
  const byPlanting = Object.fromEntries(follow.map((x) => [x.planting.id, x]));
  return bedNames(beds, plan).map((name) => {
    const saved = beds.find((b) => b.name === name);
    const crops = active(plan).filter((p) => p.bed === name).map((p) => byPlanting[p.id]).filter(Boolean);
    const freeOn = crops.length ? new Date(Math.max(...crops.map((c) => c.bedFree))) : null;
    const last = crops.slice().sort((a, b) => b.bedFree - a.bedFree)[0];
    return {
      name, id: saved?.id, size: saved?.size || '', crops,
      free: !freeOn || freeOn <= today, freeOn,
      next: last ? last.candidates : [],
    };
  });
}

// Seed and bulb stock against the plantings still waiting to be sown.
// Returns one row per flower that has stock or planned sowings with a quantity.
export function stockStatus(stock, plan) {
  const rows = {};
  const row = (id) => (rows[id] ||= { flowerId: id, flower: byId[id], have: 0, need: 0, items: [] });
  stock.forEach((s) => { if (byId[s.flowerId]) { const r = row(s.flowerId); r.have += Number(s.qty) || 0; r.items.push(s); } });
  plan.filter((p) => p.status === 'planned' && Number(p.qty) > 0 && byId[p.flowerId])
    .forEach((p) => { row(p.flowerId).need += Number(p.qty); });
  return Object.values(rows)
    .map((r) => ({ ...r, left: r.have - r.need, short: r.need > r.have }))
    .sort((a, b) => Number(b.short) - Number(a.short) || a.flower.name.localeCompare(b.flower.name));
}

// Moving a planting out of "planned" takes its quantity from seed stock (oldest stock first);
// moving it back to "planned" returns what was taken. Returns the new { stock, used }.
export function takeFromStock(stock, planting, nextStatus) {
  const was = planting.status === 'planned', now = nextStatus === 'planned';
  if (was && !now && Number(planting.qty) > 0 && !planting.stockUsed) {
    let left = Number(planting.qty), used = 0;
    const next = stock.map((s) => {
      if (s.flowerId !== planting.flowerId || left <= 0) return s;
      const take = Math.min(left, Number(s.qty) || 0);
      left -= take; used += take;
      return { ...s, qty: (Number(s.qty) || 0) - take };
    });
    return { stock: next, used };
  }
  if (!was && now && planting.stockUsed > 0) {
    let back = false;
    const next = stock.map((s) => (!back && s.flowerId === planting.flowerId ? ((back = true), { ...s, qty: (Number(s.qty) || 0) + planting.stockUsed }) : s));
    // The stock line was deleted meanwhile: give the seeds back as a new line.
    if (!back) next.push({ id: uid(), flowerId: planting.flowerId, qty: planting.stockUsed, unit: 'seeds', source: '' });
    return { stock: next, used: 0 };
  }
  return { stock, used: planting.stockUsed || 0 };
}

// What will be in bloom on an order's due date: from the user's own beds, then from the catalog.
export function bloomOn(due, plan, hemisphere) {
  const d = parseDate(due);
  const fromBeds = followOnSuggestions(plan, hemisphere)
    .filter((x) => x.firstCut <= d && d <= x.bedFree)
    .map((x) => ({ flower: x.flower, bed: x.planting.bed }));
  const mine = new Set(fromBeds.map((x) => x.flower.id));
  const month = catalogMonth(d.getMonth() + 1, hemisphere);
  const inSeason = FLOWERS.filter((f) => f.bloom.includes(month) && !mine.has(f.id));
  return { fromBeds, inSeason };
}

// Orders due from today to `days` ahead, soonest first.
export function upcomingOrders(orders, days = 7, today = new Date()) {
  const from = toISODate(today), to = toISODate(addDays(today, days));
  return orders.filter((o) => o.status !== 'done' && o.due >= from && o.due <= to).sort((a, b) => a.due.localeCompare(b.due));
}
