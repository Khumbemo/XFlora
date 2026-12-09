// Harvest & sales log helpers: money formatting and monthly totals.
import { byId } from '../data/flowers.js';

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'CNY', 'JPY', 'KRW', 'BRL', 'ZAR', 'AUD', 'NZD', 'CAD', 'KES', 'NGN', 'MXN', 'CHF'];

export function fmtMoney(n, currency = 'USD') {
  try {
    return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency }).format(n || 0);
  } catch {
    return `${currency} ${(n || 0).toFixed(2)}`;
  }
}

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
