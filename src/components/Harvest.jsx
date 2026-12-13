import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Scissors, ShoppingBag, Coins, Plus, Trash2, BarChart3, Flower2 } from 'lucide-react';
import { FLOWERS_AZ, byId } from '../data/flowers.js';
import { fmtDate, toISODate, monthName } from '../lib/recommend.js';
import { monthSummary, fmtMoney, entryTotal } from '../lib/harvest.js';
import { uid } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';
import YearReport from './YearReport.jsx';

// Harvest & sales log: record stems cut and sold per flower, see monthly totals.
export default function Harvest({ date, preset, plan, harvests, setHarvests, settings, expenses = [], orders = [] }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const now = new Date();
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const cutting = plan.find((p) => p.status === 'harvesting');
  const [form, setForm] = useState({ date: date || toISODate(now), flowerId: cutting?.flowerId || FLOWERS_AZ[0].id, cut: '', sold: '', price: '', note: '' });
  useEffect(() => {
    if (!date) return;
    const [y, m] = date.split('-').map(Number);
    setForm((f) => ({ ...f, date }));
    setView({ y, m: m - 1 });
  }, [date]);
  // Opened from a planting's "Log harvest" button: that flower is filled in.
  useEffect(() => { if (preset) setForm((f) => ({ ...f, flowerId: preset.flowerId })); }, [preset]);
  const [err, setErr] = useState('');
  const [period, setPeriod] = useState('month');
  const sum = useMemo(() => monthSummary(harvests, view.y, view.m), [harvests, view]);
  const max = Math.max(1, ...sum.byFlower.map((r) => r.cut));

  const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });
  const shift = (d) => setView(({ y, m }) => { const x = new Date(y, m + d, 1); return { y: x.getFullYear(), m: x.getMonth() }; });

  function add() {
    const cut = Math.max(0, Number(form.cut) || 0), sold = Math.max(0, Number(form.sold) || 0), price = Math.max(0, Number(form.price) || 0);
    if (!cut && !sold) { setErr(t('h.errEmpty')); return; }
    setErr('');
    setHarvests((h) => [{ id: uid(), date: form.date, flowerId: form.flowerId, cut, sold, price, note: form.note.trim() }, ...h]);
    setForm((f) => ({ ...f, cut: '', sold: '', note: '' }));
    const [y, m] = form.date.split('-').map(Number);
    setView({ y, m: m - 1 });
    setPeriod('month');
  }
  const remove = (id) => { if (window.confirm(t('h.confirmDelete'))) setHarvests((h) => h.filter((x) => x.id !== id)); };

  return (
    <div className="stack">
      <div className="card no-print">
        <h3><Scissors size={18} /> {t('h.log')}</h3>
        <div className="form">
          <label>{t('h.date')}<input type="date" {...field('date')} /></label>
          <label>{t('plan.flower')}
            <select {...field('flowerId')}>
              {FLOWERS_AZ.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </label>
          <label>{t('h.cut')}<input type="number" min="0" inputMode="numeric" placeholder="0" {...field('cut')} /></label>
          <label>{t('h.sold')}<input type="number" min="0" inputMode="numeric" placeholder="0" {...field('sold')} /></label>
          <label>{t('h.price', { cur })}<input type="number" min="0" step="0.01" inputMode="decimal" placeholder="0.00" {...field('price')} /></label>
          <label>{t('h.note')}<input placeholder={t('h.notePh')} {...field('note')} /></label>
        </div>
        {err && <p className="small error-text">{err}</p>}
        <button className="btn" onClick={add}><Plus size={18} /> {t('h.add')}</button>
      </div>

      <div className="seg no-print">
        <button className={period === 'month' ? 'on' : ''} onClick={() => setPeriod('month')}>{t('report.month')}</button>
        <button className={period === 'year' ? 'on' : ''} onClick={() => setPeriod('year')}>{t('report.year')}</button>
      </div>

      {period === 'year' ? <YearReport harvests={harvests} settings={settings} expenses={expenses} orders={orders} /> : (<>
      <div className="card month-nav">
        <button className="icon-btn round" aria-label={t('h.prev')} onClick={() => shift(-1)}><ChevronLeft size={18} /></button>
        <strong>{monthName(view.m)} {view.y}</strong>
        <button className="icon-btn round" aria-label={t('h.next')} onClick={() => shift(1)}><ChevronRight size={18} /></button>
      </div>

      <div className="stat-grid">
        <div className="card stat"><Scissors size={20} /><b>{sum.cut}</b><span>{t('h.stemsCut')}</span></div>
        <div className="card stat"><ShoppingBag size={20} /><b>{sum.sold}</b><span>{t('h.stemsSold', { pct: sum.sellThrough })}</span></div>
        <div className="card stat"><Coins size={20} /><b className="money">{fmtMoney(sum.revenue, cur)}</b><span>{t('h.revenue')}</span></div>
      </div>

      {sum.byFlower.length > 0 ? (
        <>
          <div className="card">
            <h3><BarChart3 size={18} /> {t('h.byFlower')}</h3>
            <div className="hbars">
              {sum.byFlower.map((r) => (
                <div key={r.flowerId} className="hbar">
                  <div className="hbar-label"><b>{r.flower?.name || r.flowerId}</b><span className="muted small">{t('h.rowSummary', { cut: r.cut, sold: r.sold })} · {fmtMoney(r.revenue, cur)}</span></div>
                  <div className="hbar-track">
                    <span className="hbar-cut" style={{ width: `${(r.cut / max) * 100}%` }} />
                    <span className="hbar-sold" style={{ width: `${(r.sold / max) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="legend small muted"><span className="sw cut" /> {t('h.stemsCutShort')} <span className="sw sold" /> {t('h.stemsSoldShort')}</div>
          </div>

          <div className="list">
            {sum.entries.map((h) => (
              <div key={h.id} className="card row">
                <div className="grow">
                  <strong>{byId[h.flowerId]?.name || h.flowerId}</strong>
                  <div className="muted small">
                    {fmtDate(h.date)} · {t('h.rowSummary', { cut: h.cut, sold: h.sold })}
                    {h.price > 0 && <> · {fmtMoney(h.price, cur)} {t('h.each')} = <b>{fmtMoney(entryTotal(h), cur)}</b></>}
                  </div>
                  {h.note && <div className="small">{h.note}</div>}
                </div>
                <button className="icon-btn" aria-label={t('common.delete')} onClick={() => remove(h.id)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state"><Flower2 size={36} strokeWidth={1.5} /><p>{t('h.empty')}</p></div>
      )}
      </>)}
    </div>
  );
}
