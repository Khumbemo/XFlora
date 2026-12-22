import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, ArrowRight, Sprout, Scissors, LayoutGrid, Package, TriangleAlert, TrendingUp, Info, ChevronDown, NotebookPen } from 'lucide-react';
import Harvest from './Harvest.jsx';
import Beds from './Beds.jsx';
import Stock from './Stock.jsx';
import Forecast from './Forecast.jsx';
import { CareDetails } from './Care.jsx';
import { bedNames, stockStatus, takeFromStock } from '../lib/farm.js';
import { FLOWERS, FLOWERS_AZ, byId } from '../data/flowers.js';
import { addDays, fmtDate, toISODate, followOnSuggestions } from '../lib/recommend.js';
import Notes from './Notes.jsx';
import PlantProblems, { openProblems } from './PlantProblems.jsx';
import { useT } from '../i18n/index.jsx';

const STATUSES = ['planned', 'sown', 'growing', 'harvesting', 'done'];

const VIEWS = [
  { id: 'plantings', key: 'h.tabPlantings', Icon: Sprout },
  { id: 'notes', key: 'nav.notes', Icon: NotebookPen },
  { id: 'beds', key: 'beds.tab', Icon: LayoutGrid },
  { id: 'forecast', key: 'fc.tab', Icon: TrendingUp },
  { id: 'stock', key: 'stock.tab', Icon: Package },
  { id: 'harvest', key: 'h.tabHarvest', Icon: Scissors },
];

// The plan for one calendar day: `date` is the selected day, onDate changes it.
export default function Plan({ date, onDate, openView, settings, plan, setPlan, notes, setNotes, addNote, addPlanting, harvests, setHarvests, beds, setBeds, stock, setStock, orders, setOrders, recipes, setRecipes, expenses = [], goTo }) {
  const [careOpen, setCareOpen] = useState(null);
  const t = useT();
  const [view, setView] = useState('plantings');
  const [scope, setScope] = useState('day');
  useEffect(() => { if (VIEWS.some((v) => v.id === openView?.plan)) { setView(openView.plan); setScope('all'); } }, [openView]);
  useEffect(() => { setScope('day'); setAddedMsg(''); }, [date]);
  const [qty, setQty] = useState('');
  const [repeat, setRepeat] = useState('1');
  const [every, setEvery] = useState('2');
  const [addedMsg, setAddedMsg] = useState('');
  const bedList = useMemo(() => bedNames(beds, plan), [beds, plan]);
  const short = useMemo(() => new Set(stockStatus(stock, plan).filter((r) => r.short).map((r) => r.flowerId)), [stock, plan]);
  const [flowerId, setFlowerId] = useState(FLOWERS[0].id);
  const [bed, setBed] = useState('');
  const [showDone, setShowDone] = useState(false);
  const [harvestFor, setHarvestFor] = useState(null);

  const follow = useMemo(() => Object.fromEntries(
    followOnSuggestions(plan, settings.hemisphere).map((x) => [x.planting.id, x])
  ), [plan, settings.hemisphere]);

  const update = (id, patch) => setPlan((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id) => setPlan((p) => p.filter((x) => x.id !== id));
  function setStatus(p, status) {
    const res = takeFromStock(stock, p, status);
    if (res.stock !== stock) setStock(res.stock);
    update(p.id, { status, stockUsed: res.used });
  }

  const firstCut = (p) => toISODate(addDays(p.plantDate, byId[p.flowerId].daysToBloom));
  const listed = plan.filter((p) => byId[p.flowerId] && (showDone || p.status !== 'done'));
  const ofDay = listed.filter((p) => p.plantDate === date || firstCut(p) === date);
  const items = (scope === 'day' ? ofDay : [...listed])
    .sort((a, b) => a.plantDate.localeCompare(b.plantDate));

  return (
    <>
      <h2 className="day-title strong-on-photo">{t('plan.forDate', { date: fmtDate(date) })}</h2>

      <div className="seg scroll no-print" role="tablist">
        {VIEWS.map(({ id, key, Icon }) => (
          <button key={id} role="tab" aria-selected={view === id} className={view === id ? 'on' : ''} onClick={() => setView(id)}><Icon size={17} /> {t(key)}</button>
        ))}
      </div>

      {view === 'notes' && <Notes date={date} scope={scope} setScope={setScope} notes={notes} setNotes={setNotes} addNote={addNote} />}
      {view === 'harvest' && <Harvest date={date} preset={harvestFor} plan={plan} harvests={harvests} setHarvests={setHarvests} settings={settings} expenses={expenses} orders={orders} />}
      {view === 'beds' && <Beds date={date} beds={beds} setBeds={setBeds} plan={plan} setPlan={setPlan} settings={settings} addPlanting={addPlanting} />}
      {view === 'stock' && <Stock stock={stock} setStock={setStock} plan={plan} />}
      {view === 'forecast' && <Forecast plan={plan} settings={settings} orders={orders} recipes={recipes} />}

      {view === 'plantings' && (<>

      <div className="card">
        <h3>{t('plan.add')}</h3>
        <div className="form">
          <label>{t('plan.flower')}
            <select value={flowerId} onChange={(e) => setFlowerId(e.target.value)}>
              {FLOWERS_AZ.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </label>
        </div>
        <details className="more"><summary>{t('common.more')}</summary>
        <div className="form">
          <label>{t('plan.bed')}
            <input value={bed} list="bed-names" placeholder={t('plan.bedPh')} onChange={(e) => setBed(e.target.value)} />
            <datalist id="bed-names">{bedList.map((b) => <option key={b} value={b} />)}</datalist>
          </label>
          <label>{t('plan.qty')}
            <input type="number" min="0" inputMode="numeric" value={qty} placeholder={t('plan.qtyPh')} onChange={(e) => setQty(e.target.value)} />
          </label>
          <label>{t('succ.times')}
            <select value={repeat} onChange={(e) => setRepeat(e.target.value)}>
              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => <option key={n} value={n}>{n === 1 ? t('succ.once') : t('succ.nTimes', { n })}</option>)}
            </select>
          </label>
          {repeat !== '1' && (
            <label>{t('succ.every')}
              <select value={every} onChange={(e) => setEvery(e.target.value)}>
                {[1, 2, 3, 4, 6].map((n) => <option key={n} value={n}>{t('succ.weeks', { n })}</option>)}
              </select>
            </label>
          )}
        </div>
        {repeat !== '1' && <p className="muted small">{t('succ.hint', { n: repeat, w: every, last: fmtDate(addDays(date, (Number(repeat) - 1) * Number(every) * 7)) })}</p>}
        </details>
        <button className="btn" onClick={() => {
          const n = Number(repeat) || 1, q = Math.max(0, Math.round(Number(qty) || 0));
          for (let i = 0; i < n; i++) addPlanting(flowerId, toISODate(addDays(date, i * Number(every) * 7)), bed.trim(), q);
          setBed(''); setQty(''); setRepeat('1');
          setAddedMsg(t('succ.added', { n, name: byId[flowerId].name }));
        }}><Plus size={18} /> {t('common.add')}</button>
        {addedMsg && <p className="small ok-text">{addedMsg}</p>}
      </div>

      <div className="row gap wrap">
        <div className="seg grow">
          <button className={scope === 'day' ? 'on' : ''} onClick={() => setScope('day')}>{t('plan.thisDay', { n: ofDay.length })}</button>
          <button className={scope === 'all' ? 'on' : ''} onClick={() => setScope('all')}>{t('plan.allDays', { n: listed.length })}</button>
        </div>
        {plan.some((p) => p.status === 'done') && <label className="small check"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> {t('plan.showDone')}</label>}
      </div>

      {items.length === 0 && (
        <div className="empty-state"><Sprout size={36} strokeWidth={1.5} /><p>{t(scope === 'day' ? 'plan.dayEmpty' : 'plan.empty')}</p></div>
      )}

      <div className="list">
        {items.map((p) => {
          const f = byId[p.flowerId];
          if (!f) return null;
          const fo = follow[p.id];
          return (
            <div key={p.id} className={`card ${p.status === 'done' ? 'faded' : ''}`}>
              <div className="row">
                <div className="grow">
                  <strong>{f.name}</strong> <span className="badge">{t(`status.${p.status}`)}</span>
                  <div className="muted small">
                    {p.bed && <>{p.bed} · </>}{p.qty > 0 && <>{t('plan.qtyN', { n: p.qty })} · </>}{p.stockUsed > 0 && <>{t('plan.fromStock', { n: p.stockUsed })} · </>}{t('plan.planted', { date: fmtDate(p.plantDate) })} · {t('plan.firstCut', { date: fmtDate(addDays(p.plantDate, f.daysToBloom)) })}
                  </div>
                </div>
                {careOpen === p.id && <input className="qty-input" type="number" min="0" inputMode="numeric" value={p.qty || ''} placeholder={t('plan.qty')}
                  aria-label={t('plan.qty')} title={t('plan.qtyPh')} onChange={(e) => update(p.id, { qty: Math.max(0, Math.round(Number(e.target.value) || 0)) })} />}
                <select value={p.status} aria-label="Status" onChange={(e) => setStatus(p, e.target.value)}>
                  {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
                </select>
                <button className="icon-btn" aria-label={t('common.more')} aria-expanded={careOpen === p.id} onClick={() => setCareOpen(careOpen === p.id ? null : p.id)}><ChevronDown size={18} className={`chev ${careOpen === p.id ? 'up' : ''}`} /></button>
              </div>
              {p.status === 'harvesting' && (
                <button className="btn ghost sm" onClick={() => { setHarvestFor({ flowerId: p.flowerId, at: Date.now() }); setView('harvest'); }}>
                  <Scissors size={16} /> {t('plan.logHarvest')}
                </button>
              )}
              {openProblems(p).length > 0 && careOpen !== p.id && (
                <div className="small warn-text"><TriangleAlert size={14} /> {t('prob.openN', { n: openProblems(p).length })}</div>
              )}
              {p.status === 'planned' && p.qty > 0 && short.has(p.flowerId) && (
                <div className="small warn-text"><TriangleAlert size={14} /> {t('stock.plantingShort')}</div>
              )}
              {careOpen === p.id && (<>
              <textarea rows="2" placeholder={t('plan.notesPh')} value={p.notes} onChange={(e) => update(p.id, { notes: e.target.value })} />
              {fo && (
                <div className="small">
                  <b>{t('plan.next', { date: fmtDate(fo.bedFree) })}:</b>{' '}
                  {fo.candidates.length ? fo.candidates.map((c) => c.name).join(', ') : t('plan.restOrManure')}
                </div>
              )}
              <PlantProblems planting={p} update={update} onOpenGuide={(id) => goTo?.('threats', `threats:${id}`)} />
              <CareDetails id={p.flowerId} settings={settings} onProblem={(id) => goTo?.('threats', `threats:${id}`)} />
              <div className="row gap wrap">
                {fo?.candidates[0] && (
                  <button className="btn ghost sm" onClick={() => addPlanting(fo.candidates[0].id, toISODate(fo.bedFree), p.bed)}>
                    <ArrowRight size={16} /> {t('plan.planNext', { name: fo.candidates[0].name })}
                  </button>
                )}
                <button className="btn ghost sm danger-text" onClick={() => remove(p.id)}><Trash2 size={16} /> {t('common.delete')}</button>
              </div>
              </>)}
            </div>
          );
        })}
      </div>
      </>)}
    </>
  );
}
