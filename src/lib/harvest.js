// Harvest & sales log helpers: money formatting and monthly totals.
import { byId } from '../data/flowers.js';

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'CNY', 'JPY', 'KRW', 'BRL', 'ZAR', 'AUD', 'NZD', 'CAD', 'KES', 'NGN', 'MXN', 'CHF'];

const moneyFormats = new Map();
export function fmtMoney(n, currency = 'USD') {
  try {
    const key = `${document.documentElement.lang} ${currency}`;
    if (!moneyFormats.has(key)) moneyFormats.set(key, new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency }));
    return moneyFormats.get(key).format(n || 0);
  } catch {
    return `${currency} ${(n || 0).toFixed(2)}`;
  }
}

// Money from customer orders marked paid, for dates starting with `prefix` ("2026-12" or "2026-").
export const orderIncome = (orders = [], prefix) => orders
  .filter((o) => o.paid && o.paidDate?.startsWith(prefix))
  .reduce((s, o) => s + (Number(o.price) || 0), 0);

export const entryTotal = (h) => (Number(h.sold) || 0) * (Number(h.price) || 0);

// Totals for one month (month is 0-11), with a per-flower breakdown sorted by revenue.
export function monthSummary(harvests, year, month) {
  const key = `${year}-${String(month + 1).padStart(2, '0')}`;
  const entries = harvests.filter((h) => h.date?.startsWith(key)).sort((a, b) => b.date.localeCompare(a.date));
  const per = {};
  let cut = 0, sold = 0, revenue = 0;
  for (const h of entries) {
    const c = Number(h.cut) || 0, s = Number(h.sold) || 0, r = entryTotal(h);
    cut += c; sold += s; revenue += r;
    const row = (per[h.flowerId] ||= { flower: byId[h.flowerId], flowerId: h.flowerId, cut: 0, sold: 0, revenue: 0 });
    row.cut += c; row.sold += s; row.revenue += r;
  }
  const byFlower = Object.values(per).sort((a, b) => b.revenue - a.revenue || b.cut - a.cut);
  return { entries, cut, sold, revenue, byFlower, sellThrough: cut ? Math.round((sold / cut) * 100) : 0 };
}

// Totals for a whole year: monthly series plus per-flower rows (with sell-through).
export function yearSummary(harvests, year) {
  const months = Array.from({ length: 12 }, (_, m) => monthSummary(harvests, year, m));
  const entries = harvests.filter((h) => h.date?.startsWith(`${year}-`)).sort((a, b) => a.date.localeCompare(b.date));
  const per = {};
  for (const mo of months) for (const r of mo.byFlower) {
    const row = (per[r.flowerId] ||= { flower: r.flower, flowerId: r.flowerId, cut: 0, sold: 0, revenue: 0 });
    row.cut += r.cut; row.sold += r.sold; row.revenue += r.revenue;
  }
  const byFlower = Object.values(per)
    .map((r) => ({ ...r, sellThrough: r.cut ? Math.round((r.sold / r.cut) * 100) : 0, perStem: r.sold ? r.revenue / r.sold : 0 }))
    .sort((a, b) => b.revenue - a.revenue || b.cut - a.cut);
  const cut = months.reduce((s, m) => s + m.cut, 0);
  const sold = months.reduce((s, m) => s + m.sold, 0);
  const revenue = months.reduce((s, m) => s + m.revenue, 0);
  const best = months.reduce((b, m, i) => (m.revenue > (months[b]?.revenue || 0) ? i : b), -1);
  return { months, entries, byFlower, cut, sold, revenue, bestMonth: best, sellThrough: cut ? Math.round((sold / cut) * 100) : 0 };
}

// CSV of a year's entries, for spreadsheets. Quotes every field so commas and line breaks are safe.
export function harvestCSV(entries, header) {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = entries.map((h) => [h.date, byId[h.flowerId]?.name || h.flowerId, h.cut, h.sold, h.price, entryTotal(h).toFixed(2), h.note]);
  return [header, ...rows].map((r) => r.map(q).join(',')).join('\r\n');
}
