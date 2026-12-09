import { useMemo, useState } from 'react';
import { Plus, Trash2, ArrowRight, Sprout, Scissors } from 'lucide-react';
import Harvest from './Harvest.jsx';
import { FLOWERS, FLOWERS_AZ, byId } from '../data/flowers.js';
import { addDays, fmtDate, toISODate, followOnSuggestions } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

const STATUSES = ['planned', 'sown', 'growing', 'harvesting', 'done'];

export default function Plan({ settings, plan, setPlan, addPlanting, harvests, setHarvests }) {
  const t = useT();
  const [view, setView] = useState('plantings');
  const [flowerId, setFlowerId] = useState(FLOWERS[0].id);
  const [date, setDate] = useState(toISODate(new Date()));
  const [bed, setBed] = useState('');
  const [showDone, setShowDone] = useState(false);

  const follow = useMemo(() => Object.fromEntries(
    followOnSuggestions(plan, settings.hemisphere).map((x) => [x.planting.id, x])
  ), [plan, settings.hemisphere]);

  const update = (id, patch) => setPlan((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id) => setPlan((p) => p.filter((x) => x.id !== id));

  const items = plan
    .filter((p) => showDone || p.status !== 'done')
    .sort((a, b) => a.plantDate.localeCompare(b.plantDate));

  return (
    <div className="stack">
      <div className="hero-band slim">
        <div className="eyebrow">{t('plan.eyebrow')}</div>
        <h1>{t('plan.title')}</h1>
        <p>{t('plan.sub')}</p>
      </div>

      <div className="seg">
        <button className={view === 'plantings' ? 'on' : ''} onClick={() => setView('plantings')}><Sprout size={17} /> {t('h.tabPlantings')}</button>
        <button className={view === 'harvest' ? 'on' : ''} onClick={() => setView('harvest')}><Scissors size={17} /> {t('h.tabHarvest')}</button>
      </div>

      {view === 'harvest' ? <Harvest plan={plan} harvests={harvests} setHarvests={setHarvests} settings={settings} /> : (<>

      <div className="card">
        <h3>{t('plan.add')}</h3>
        <div className="form">
          <label>{t('plan.flower')}
            <select value={flowerId} onChange={(e) => setFlowerId(e.target.value)}>
              {FLOWERS_AZ.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </label>
          <label>{t('plan.date')}
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>{t('plan.bed')}
            <input value={bed} placeholder={t('plan.bedPh')} onChange={(e) => setBed(e.target.value)} />
          </label>
        </div>
        <button className="btn" onClick={() => { addPlanting(flowerId, date, bed); setBed(''); }}><Plus size={18} /> {t('common.add')}</button>
      </div>

      <div className="row">
        <h3 className="grow">{t('plan.mine', { n: plan.filter((p) => p.status !== 'done').length })}</h3>
        <label className="small check"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> {t('plan.showDone')}</label>
      </div>

      {items.length === 0 && (
        <div className="empty-state"><Sprout size={36} strokeWidth={1.5} /><p>{t('plan.empty')}</p></div>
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
                    {p.bed && <>{p.bed} · </>}{t('plan.planted', { date: fmtDate(p.plantDate) })} · {t('plan.firstCut', { date: fmtDate(addDays(p.plantDate, f.daysToBloom)) })}
                  </div>
                </div>
                <select value={p.status} aria-label="Status" onChange={(e) => update(p.id, { status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
                </select>
              </div>
              <textarea rows="2" placeholder={t('plan.notesPh')} value={p.notes} onChange={(e) => update(p.id, { notes: e.target.value })} />
              {fo && (
                <div className="small">
                  <b>{t('plan.next', { date: fmtDate(fo.bedFree) })}:</b>{' '}
                  {fo.candidates.length ? fo.candidates.map((c) => c.name).join(', ') : t('plan.restOrManure')}
                </div>
              )}
              <div className="row gap">
                {fo?.candidates[0] && (
                  <button className="btn ghost sm" onClick={() => addPlanting(fo.candidates[0].id, toISODate(fo.bedFree), p.bed)}>
                    <ArrowRight size={16} /> {t('plan.planNext', { name: fo.candidates[0].name })}
                  </button>
                )}
                <button className="btn ghost sm danger-text" onClick={() => remove(p.id)}><Trash2 size={16} /> {t('common.delete')}</button>
              </div>
            </div>
          );
        })}
      </div>
      </>)}
    </div>
  );
}
