import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Save, X, Flower, BookHeart } from 'lucide-react';
import { FLOWERS_AZ, byId } from '../data/flowers.js';
import { recipeCost, canMake, stemForecast, avgPrices } from '../lib/forecast.js';
import { fmtMoney } from '../lib/harvest.js';
import { uid } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';
import { MEANINGS } from '../data/meanings.js';

const ROLES = ['focal', 'secondary', 'filler', 'foliage'];
const blank = () => ({ id: null, name: '', items: [], materials: '', labour: '20' });

// Bouquet recipes: stems per bouquet, costing, suggested price and how many the forecast can supply.
export default function Recipes({ recipes, setRecipes, plan, harvests, settings }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const [draft, setDraft] = useState(null);
  const [err, setErr] = useState('');
  const prices = useMemo(() => avgPrices(harvests), [harvests]);
  const fc = useMemo(() => stemForecast(plan, settings.hemisphere, 2), [plan, settings.hemisphere]);

  const start = (r) => { setErr(''); setDraft(r ? JSON.parse(JSON.stringify({ ...r, materials: String(r.materials ?? ''), labour: String(r.labour ?? '') })) : blank()); };
  const setD = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const setItem = (i, patch) => setDraft((d) => ({ ...d, items: d.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
  const addItem = () => {
    const f = FLOWERS_AZ[0];
    setDraft((d) => ({ ...d, items: [...d.items, { flowerId: f.id, stems: '3', price: String(prices[f.id] ?? ''), role: 'focal' }] }));
  };

  function save() {
    const items = draft.items
      .map((x) => ({ ...x, stems: Math.max(0, Math.round(Number(x.stems) || 0)), price: Math.max(0, Number(x.price) || 0) }))
      .filter((x) => x.stems > 0 && byId[x.flowerId]);
    if (!draft.name.trim()) { setErr(t('rec.needName')); return; }
    if (!items.length) { setErr(t('rec.needItems')); return; }
    const r = { id: draft.id || uid(), name: draft.name.trim(), items, materials: Math.max(0, Number(draft.materials) || 0), labour: Math.max(0, Number(draft.labour) || 0) };
    setRecipes((all) => (draft.id ? all.map((x) => (x.id === draft.id ? r : x)) : [...all, r]));
    setDraft(null);
  }
  const remove = (id) => { if (window.confirm(t('rec.confirmDelete'))) setRecipes((all) => all.filter((x) => x.id !== id)); };

  const live = draft && recipeCost({ ...draft, items: draft.items.map((x) => ({ ...x })) });

  return (
    <>
      {draft ? (
        <div className="card">
          <h3>{draft.id ? t('rec.edit') : t('rec.new')}</h3>
          <label className="form-label">{t('rec.name')}<input maxLength={60} value={draft.name} placeholder={t('rec.namePh')} onChange={(e) => setD({ name: e.target.value })} /></label>
          <div className="rec-items">
            {draft.items.map((it, i) => (
              <div key={i} className="rec-item">
                <select value={it.flowerId} aria-label={t('plan.flower')}
                  onChange={(e) => setItem(i, { flowerId: e.target.value, price: it.price || String(prices[e.target.value] ?? '') })}>
                  {FLOWERS_AZ.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
                <select value={it.role} aria-label={t('rec.role')} onChange={(e) => setItem(i, { role: e.target.value })}>
                  {ROLES.map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}
                </select>
                <label className="mini">{t('orders.stems')}<input type="number" min="1" inputMode="numeric" value={it.stems} onChange={(e) => setItem(i, { stems: e.target.value })} /></label>
                <label className="mini">{t('rec.perStem', { cur })}<input type="number" min="0" step="0.01" inputMode="decimal" value={it.price} onChange={(e) => setItem(i, { price: e.target.value })} /></label>
                <button className="icon-btn" aria-label={t('common.delete')} onClick={() => setDraft((d) => ({ ...d, items: d.items.filter((_, j) => j !== i) }))}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <button className="btn ghost sm" onClick={addItem}><Plus size={16} /> {t('rec.addFlower')}</button>
          <div className="form">
            <label>{t('rec.materials', { cur })}<input type="number" min="0" step="0.01" inputMode="decimal" value={draft.materials} placeholder={t('rec.materialsPh')} onChange={(e) => setD({ materials: e.target.value })} /></label>
            <label>{t('rec.labour')}<input type="number" min="0" max="300" inputMode="numeric" value={draft.labour} onChange={(e) => setD({ labour: e.target.value })} /></label>
          </div>
          <p className="small"><b>{t('rec.suggested', { price: fmtMoney(live.price, cur) })}</b> · {t('rec.stemsTotal', { n: live.stems })}</p>
          <p className="muted small">{t('rec.priceHint')}</p>
          {err && <p className="small error-text">{err}</p>}
          <div className="row gap">
            <button className="btn" onClick={save}><Save size={18} /> {t('common.save')}</button>
            <button className="btn ghost" onClick={() => setDraft(null)}><X size={18} /> {t('rec.cancel')}</button>
          </div>
        </div>
      ) : (
        <button className="btn big" onClick={() => start(null)}><Plus size={18} /> {t('rec.new')}</button>
      )}

      {recipes.length === 0 && !draft && (
        <div className="empty-state"><BookHeart size={36} strokeWidth={1.5} /><p>{t('rec.empty')}</p></div>
      )}

      <div className="list">
        {recipes.map((r) => {
          const c = recipeCost(r);
          const now = canMake(r, fc.weeks[0]), next = canMake(r, fc.weeks[1]);
          return (
            <div key={r.id} className="card">
              <div className="row">
                <strong className="grow">{r.name}</strong>
                <span className="score">{fmtMoney(c.price, cur)}</span>
              </div>
              <div className="chips">
                {r.items.map((it, i) => (
                  <span key={i} className={`chip role-${it.role}`}><Flower size={13} /> {it.stems} × {byId[it.flowerId]?.name}</span>
                ))}
              </div>
              {r.items.some((it) => MEANINGS[it.flowerId]) && (
                <div className="small"><i>{t('mean.card')}: {[...new Set(r.items.map((it) => it.flowerId))].filter((id) => MEANINGS[id]).slice(0, 3).map((id) => `${byId[id].name} – ${MEANINGS[id].toLowerCase()}`).join('; ')}</i></div>
              )}
              <div className="muted small">
                {t('rec.breakdown', { flowers: fmtMoney(c.flowers, cur), materials: fmtMoney(c.materials, cur), labour: fmtMoney(c.labour, cur) })}
              </div>
              <div className="small">{t('rec.canMake', { now, next })}</div>
              <div className="row gap">
                <button className="btn ghost sm" onClick={() => start(r)}><Pencil size={16} /> {t('rec.editBtn')}</button>
                <button className="btn ghost sm danger-text" onClick={() => remove(r.id)}><Trash2 size={16} /> {t('common.delete')}</button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
