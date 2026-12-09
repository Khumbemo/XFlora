// Shop helpers: customers, cooler stock, expenses, pricing, quotes and the colour finder.
import { byId } from '../data/flowers.js';
import { addDays, parseDate, toISODate } from './recommend.js';
import { orderNeeds } from './forecast.js';

const DAY = 86400000;
const norm = (s) => (s || '').trim().toLowerCase();

// ---------- Customers ----------
export function customerOrders(customer, orders) {
  return orders.filter((o) => o.customerId === customer.id || (!o.customerId && norm(o.customer) === norm(customer.name)))
    .sort((a, b) => b.due.localeCompare(a.due));
}

// Birthdays, anniversaries etc. (stored as MM-DD) coming up in the next `days` days.
export function upcomingDates(customers, days = 14, today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const out = [];
  customers.forEach((c) => (c.dates || []).forEach((d) => {
    if (!/^\d{2}-\d{2}$/.test(d.date || '')) return;
    const [m, day] = d.date.split('-').map(Number);
    let next = new Date(start.getFullYear(), m - 1, day);
    if (next < start) next = new Date(start.getFullYear() + 1, m - 1, day);
    const inDays = Math.round((next - start) / DAY);
    if (inDays <= days) out.push({ customer: c, label: d.label, date: next, inDays });
  }));
  return out.sort((a, b) => a.inDays - b.inDays);
}

// ---------- Cooler ----------
// Freshness from days since cutting against the flower's vase life.
export function coolerStatus(batch, today = new Date()) {
  const f = byId[batch.flowerId];
  const age = Math.max(0, Math.floor((today - parseDate(batch.cutDate)) / DAY));
  const life = f?.vaseLife || 7;
  // A cooler roughly halves ageing; sell within about half the vase life to give customers a good week.
  const sellBy = Math.max(2, Math.round(life * 0.6));
  const left = sellBy - age;
  return { age, left, sellBy: addDays(batch.cutDate, sellBy), state: left < 0 ? 'past' : left <= 1 ? 'soon' : 'fresh' };
}

export function coolerTotals(cooler) {
  const tot = {};
  cooler.forEach((b) => { if (Number(b.stems) > 0) tot[b.flowerId] = (tot[b.flowerId] || 0) + Number(b.stems); });
  return tot;
}

// ---------- Expenses ----------
export const EXPENSE_CATS = ['seeds', 'plants', 'soil', 'tools', 'packaging', 'fuel', 'fees', 'labour', 'utilities', 'other'];

export function expensesFor(expenses, prefix) {
  const list = expenses.filter((e) => e.date?.startsWith(prefix)).sort((a, b) => b.date.localeCompare(a.date));
  const byCat = {};
  let total = 0;
  list.forEach((e) => { const a = Number(e.amount) || 0; total += a; byCat[e.cat] = (byCat[e.cat] || 0) + a; });
  return { list, total, byCat: Object.entries(byCat).sort((a, b) => b[1] - a[1]) };
}

// ---------- Pricing ----------
// Cost of one sellable stem, and prices for each sales channel.
export function stemPricing(p) {
  const n = (v) => Math.max(0, Number(v) || 0);
  const stems = Math.max(1, n(p.stemsPerPlant));
  const sellable = Math.max(0.05, 1 - n(p.loss) / 100);
  const plantCost = n(p.plantCost) + n(p.growCost);
  const labour = (n(p.minutes) / 60) * n(p.hourly);
  const cost = plantCost / stems / sellable + labour + n(p.sleeve);
  return {
    cost,
    channels: ['wholesale', 'market', 'retail', 'wedding'].map((ch) => ({ ch, mult: n(p[`m_${ch}`]), price: cost * n(p[`m_${ch}`]) })),
  };
}

export const PRICING_DEFAULTS = { plantCost: '0.40', growCost: '0.30', minutes: '0.5', hourly: '15', sleeve: '0.05', loss: '15', m_wholesale: '2', m_market: '3', m_retail: '3.5', m_wedding: '4' };

// ---------- Quotes and invoices ----------
export function nextNumber(quotes, kind, year = new Date().getFullYear()) {
  const prefix = `${kind === 'invoice' ? 'INV' : 'Q'}-${year}-`;
  const used = quotes.filter((q) => q.number?.startsWith(prefix)).map((q) => Number(q.number.slice(prefix.length)) || 0);
  return prefix + String((used.length ? Math.max(...used) : 0) + 1).padStart(3, '0');
}

export function quoteTotals(q) {
  const subtotal = q.lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
  const tax = subtotal * ((Number(q.taxPct) || 0) / 100);
  const total = subtotal + tax;
  const deposit = total * ((Number(q.depositPct) || 0) / 100);
  return { subtotal, tax, total, deposit, balance: total - deposit };
}

// Start a quote from an order (recipe lines, or one line for the order's price).
export function linesFromOrder(order, recipes) {
  const r = recipes.find((x) => x.id === order.recipeId);
  if (r) {
    const qty = Math.max(1, Number(order.qty) || 1);
    const each = order.price > 0 ? order.price / qty : 0;
    return [{ text: r.name, qty, price: Math.round(each * 100) / 100 }];
  }
  return [{ text: order.kind ? order.kind : 'Flowers', qty: 1, price: Number(order.price) || 0 }];
}

// ---------- Market day ----------
export function marketNeeds(bunches, recipes) {
  const need = {};
  Object.entries(bunches || {}).forEach(([rid, n]) => {
    const count = Number(n) || 0;
    if (count > 0) Object.entries(orderNeeds({ recipeId: rid, qty: count }, recipes)).forEach(([id, s]) => { need[id] = (need[id] || 0) + s; });
  });
  return need;
}

export const PACK_LIST = ['buckets', 'water', 'table', 'canopy', 'signs', 'prices', 'float', 'reader', 'sleeves', 'bands', 'bags', 'cards', 'snips', 'shears'];

// ---------- Colour finder ----------
export const COLOUR_GROUPS = {
  white: { swatch: '#f7f4ec', names: ['white', 'cream', 'champagne'] },
  pink: { swatch: '#f4b6c8', names: ['pink', 'blush'] },
  red: { swatch: '#c3262f', names: ['red', 'burgundy'] },
  orange: { swatch: '#f08c3c', names: ['orange', 'apricot', 'peach', 'coral', 'terracotta', 'rust', 'bronze'] },
  yellow: { swatch: '#f6cd3c', names: ['yellow', 'gold'] },
  purple: { swatch: '#9a6cc8', names: ['purple', 'lavender', 'lilac', 'plum', 'magenta'] },
  blue: { swatch: '#4f7fd0', names: ['blue'] },
  green: { swatch: '#7fae4a', names: ['green', 'lime', 'silver'] },
};

export const inColourGroup = (flower, group) => flower.colors.some((c) => COLOUR_GROUPS[group].names.includes(c));

export const todayISO = () => toISODate(new Date());
