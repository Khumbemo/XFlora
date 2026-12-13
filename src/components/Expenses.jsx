import { useMemo, useState } from 'react';
import { Plus, Trash2, Wallet, ChevronLeft, ChevronRight } from 'lucide-react';
import { EXPENSE_CATS, expensesFor } from '../lib/shop.js';
import { fmtMoney, orderIncome } from '../lib/harvest.js';
import { fmtDate, toISODate, monthName } from '../lib/recommend.js';
import { uid } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';

// Expenses log: what the flower business spends, by month and category.
export default function Expenses({ expenses, setExpenses, harvests, orders = [], settings }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const now = new Date();
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [form, setForm] = useState({ date: toISODate(now), cat: 'seeds', amount: '', note: '' });
  const [err, setErr] = useState('');
  const key = `${view.y}-${String(view.m + 1).padStart(2, '0')}`;
  const sum = useMemo(() => expensesFor(expenses, key), [expenses, key]);
  const income = useMemo(() => harvests.filter((h) => h.date?.startsWith(key)).reduce((s, h) => s + (Number(h.sold) || 0) * (Number(h.price) || 0), 0), [harvests, key]);
  const fromOrders = useMemo(() => orderIncome(orders, key), [orders, key]);
  const max = Math.max(1, ...sum.byCat.map(([, v]) => v));
  const shift = (d) => setView(({ y, m }) => { const x = new Date(y, m + d, 1); return { y: x.getFullYear(), m: x.getMonth() }; });
  const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });

  function add(e) {
    e.preventDefault();
    const amount = Math.max(0, Number(form.amount) || 0);
    if (!amount) { setErr(t('exp.needAmount')); return; }
    setErr('');
    setExpenses((x) => [{ id: uid(), date: form.date, cat: form.cat, amount, note: form.note.trim() }, ...x]);
    setForm((f) => ({ ...f, amount: '', note: '' }));
    const [y, m] = form.date.split('-').map(Number);
    setView({ y, m: m - 1 });
  }

  return (
    <>
      <form className="card" onSubmit={add}>
        <h3><Wallet size={18} /> {t('exp.add')}</h3>
        <div className="form">
          <label>{t('h.date')}<input type="date" {...field('date')} /></label>
          <label>{t('exp.cat')}<select {...field('cat')}>{EXPENSE_CATS.map((c) => <option key={c} value={c}>{t(`expCat.${c}`)}</option>)}</select></label>
          <label>{t('exp.amount', { cur })}<input type="number" min="0" step="0.01" inputMode="decimal" {...field('amount')} /></label>
          <label>{t('h.note')}<input maxLength={80} placeholder={t('exp.notePh')} {...field('note')} /></label>
        </div>
        {err && <p className="small error-text">{err}</p>}
        <button className="btn"><Plus size={18} /> {t('common.add')}</button>
      </form>

      <div className="card month-nav">
        <button className="icon-btn round" aria-label={t('h.prev')} onClick={() => shift(-1)}><ChevronLeft size={18} /></button>
        <strong>{monthName(view.m)} {view.y}</strong>
        <button className="icon-btn round" aria-label={t('h.next')} onClick={() => shift(1)}><ChevronRight size={18} /></button>
      </div>

      <div className="stat-grid">
        <div className="card stat"><b className="money">{fmtMoney(income, cur)}</b><span>{t('h.revenue')}</span></div>
        <div className="card stat"><b className="money">{fmtMoney(sum.total, cur)}</b><span>{t('exp.spent')}</span></div>
        {fromOrders > 0 && <div className="card stat"><b className="money">{fmtMoney(fromOrders, cur)}</b><span>{t('orders.paidIncome')}</span></div>}
        <div className={`card stat ${income + fromOrders - sum.total < 0 ? 'alert' : ''}`}><b className="money">{fmtMoney(income + fromOrders - sum.total, cur)}</b><span>{t('exp.profit')}</span></div>
      </div>

      {sum.list.length === 0 ? (
        <div className="empty-state"><Wallet size={36} strokeWidth={1.5} /><p>{t('exp.empty')}</p></div>
      ) : (
        <>
          <div className="card">
            <div className="hbars">
              {sum.byCat.map(([c, v]) => (
                <div key={c} className="hbar">
                  <div className="hbar-label"><b>{t(`expCat.${c}`)}</b><span className="muted small">{fmtMoney(v, cur)}</span></div>
                  <div className="hbar-track"><span className="hbar-cut" style={{ width: `${(v / max) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <div className="list">
            {sum.list.map((e) => (
              <div key={e.id} className="card row">
                <div className="grow">
                  <strong>{fmtMoney(e.amount, cur)}</strong> <span className="badge">{t(`expCat.${e.cat}`)}</span>
                  <div className="muted small">{fmtDate(e.date)}{e.note && ` · ${e.note}`}</div>
                </div>
                <button className="icon-btn" aria-label={t('common.delete')} onClick={() => setExpenses((x) => x.filter((y) => y.id !== e.id))}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
