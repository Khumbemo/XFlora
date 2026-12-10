import { useMemo, useState } from 'react';
import { ShoppingBasket, CheckSquare, Square, Plus, RotateCcw, Trash2, Printer } from 'lucide-react';
import { byId } from '../data/flowers.js';
import { marketNeeds, coolerTotals, PACK_LIST } from '../lib/shop.js';
import { stemForecast, recipeCost } from '../lib/forecast.js';
import { fmtMoney } from '../lib/harvest.js';
import { toISODate, addDays } from '../lib/recommend.js';
import { printPage } from '../lib/native.js';
import { useT } from '../i18n/index.jsx';

const fresh = () => ({ date: toISODate(addDays(new Date(), (6 - new Date().getDay() + 7) % 7 || 7)), bunches: {}, checked: {}, custom: [] });

// Market day: bunches to make, stems to cut, and a packing checklist.
export default function Market({ market, setMarket, recipes, cooler, plan, settings }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const m = market || fresh();
  const set = (patch) => setMarket({ ...m, ...patch });
  const [item, setItem] = useState('');
  const need = useMemo(() => marketNeeds(m.bunches, recipes), [m.bunches, recipes]);
  const inCooler = useMemo(() => coolerTotals(cooler), [cooler]);
  const fc = useMemo(() => stemForecast(plan, settings.hemisphere, 1), [plan, settings.hemisphere]);
  const items = [...PACK_LIST.map((k) => ({ id: k, label: t(`pack.${k}`) })), ...m.custom.map((c) => ({ id: c, label: c, custom: true }))];
  const done = items.filter((i) => m.checked[i.id]).length;
  const bunchCount = Object.values(m.bunches).reduce((s, n) => s + (Number(n) || 0), 0);
  const takings = recipes.reduce((s, r) => s + (Number(m.bunches[r.id]) || 0) * recipeCost(r).price, 0);

  return (
    <div className="stack market">
      <div className="card">
        <h3><ShoppingBasket size={18} /> {t('mkt.title')}</h3>
        <div className="form">
          <label>{t('mkt.date')}<input type="date" value={m.date} onChange={(e) => set({ date: e.target.value })} /></label>
        </div>
        {recipes.length === 0 ? <p className="small muted">{t('mkt.noRecipes')}</p> : (
          <div className="list">
            {recipes.map((r) => (
              <div key={r.id} className="row gap-sm">
                <span className="grow">{r.name} <span className="muted small">· {fmtMoney(recipeCost(r).price, cur)}</span></span>
                <input className="qty-input" type="number" min="0" inputMode="numeric" aria-label={t('rec.howMany')} value={m.bunches[r.id] || ''}
                  onChange={(e) => set({ bunches: { ...m.bunches, [r.id]: Math.max(0, Math.round(Number(e.target.value) || 0)) } })} />
              </div>
            ))}
          </div>
        )}
        {bunchCount > 0 && <p className="small"><b>{t('mkt.summary', { n: bunchCount, value: fmtMoney(takings, cur) })}</b></p>}
      </div>

      {Object.keys(need).length > 0 && (
        <div className="card">
          <h3>{t('mkt.stems')}</h3>
          <table className="report-table">
            <thead><tr><th>{t('plan.flower')}</th><th>{t('mkt.need')}</th><th>{t('cool.tab')}</th><th>{t('mkt.toCut')}</th><th>{t('fc.expected')}</th></tr></thead>
            <tbody>
              {Object.entries(need).sort((a, b) => b[1] - a[1]).map(([id, n]) => {
                const have = inCooler[id] || 0, cut = Math.max(0, n - have), exp = fc.weeks[0]?.byFlower[id] || 0;
                return (
                  <tr key={id}><td>{byId[id]?.name}</td><td>{n}</td><td>{have}</td><td><b>{cut}</b></td><td className={cut > exp ? 'low' : ''}>{exp}</td></tr>
                );
              })}
            </tbody>
          </table>
          <p className="muted small">{t('mkt.stemsHint')}</p>
        </div>
      )}

      <div className="card">
        <div className="row">
          <h3 className="grow">{t('mkt.pack', { done, n: items.length })}</h3>
          <button className="btn ghost sm no-print" onClick={printPage}><Printer size={15} /> {t('mkt.print')}</button>
        </div>
        <div className="checklist">
          {items.map((i) => (
            <div key={i.id} className={`check-row ${m.checked[i.id] ? 'done' : ''}`}>
              <button className="check-btn" aria-pressed={Boolean(m.checked[i.id])} onClick={() => set({ checked: { ...m.checked, [i.id]: !m.checked[i.id] } })}>
                {m.checked[i.id] ? <CheckSquare size={18} /> : <Square size={18} />} <span>{i.label}</span>
              </button>
              {i.custom && <button className="icon-btn no-print" aria-label={t('common.delete')} onClick={() => set({ custom: m.custom.filter((c) => c !== i.id) })}><Trash2 size={14} /></button>}
            </div>
          ))}
        </div>
        <form className="row gap-sm no-print" onSubmit={(e) => { e.preventDefault(); const v = item.trim(); if (v && !m.custom.includes(v)) set({ custom: [...m.custom, v] }); setItem(''); }}>
          <input className="grow" maxLength={60} value={item} placeholder={t('mkt.addItem')} onChange={(e) => setItem(e.target.value)} />
          <button className="btn ghost sm"><Plus size={15} /> {t('common.add')}</button>
        </form>
        <button className="btn ghost sm no-print" onClick={() => set({ checked: {} })}><RotateCcw size={15} /> {t('mkt.reset')}</button>
      </div>
    </div>
  );
}
