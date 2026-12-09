import { useMemo, useState } from 'react';
import { FLOWERS, byId } from '../data/flowers.js';
import { addDays, fmtDate, toISODate, followOnSuggestions } from '../lib/recommend.js';

export default function Plan({ settings, plan, setPlan, addPlanting }) {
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
      <div className="card">
        <h3>Add a planting</h3>
        <div className="form">
          <label>Flower
            <select value={flowerId} onChange={(e) => setFlowerId(e.target.value)}>
              {FLOWERS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </label>
          <label>Plant date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>Bed / location
            <input value={bed} placeholder="e.g. Bed 3" onChange={(e) => setBed(e.target.value)} />
          </label>
        </div>
        <button className="btn" onClick={() => { addPlanting(flowerId, date, bed); setBed(''); }}>Add</button>
      </div>

      <div className="row">
        <h3 className="grow">My plantings ({plan.filter((p) => p.status !== 'done').length})</h3>
        <label className="small"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> show finished</label>
      </div>

      {items.length === 0 && <p className="muted">No plantings yet. Pick from the Calendar's recommendations or add one above.</p>}

      <div className="list">
        {items.map((p) => {
          const f = byId[p.flowerId];
          if (!f) return null;
          const cut = addDays(p.plantDate, f.daysToBloom);
          const fo = follow[p.id];
          return (
            <div key={p.id} className={`card ${p.status === 'done' ? 'faded' : ''}`}>
              <div className="row">
                <div className="grow">
                  <strong>{f.name}</strong> <span className="badge">{p.status}</span>
                  <div className="muted small">
                    {p.bed && <>{p.bed} · </>}planted {fmtDate(p.plantDate)} · first cut ~{fmtDate(cut)}
                  </div>
                </div>
                <select value={p.status} aria-label="Status" onChange={(e) => update(p.id, { status: e.target.value })}>
                  <option value="planned">planned</option>
                  <option value="sown">sown</option>
                  <option value="growing">growing</option>
                  <option value="harvesting">harvesting</option>
                  <option value="done">done</option>
                </select>
              </div>
              <textarea rows="2" placeholder="Notes for this planting…" value={p.notes}
                onChange={(e) => update(p.id, { notes: e.target.value })} />
              {fo && (
                <div className="small">
                  <b>Next in this bed</b> (free ~{fmtDate(fo.bedFree)}):{' '}
                  {fo.candidates.length ? fo.candidates.map((c) => c.name).join(', ') : 'rest or green manure'}
                </div>
              )}
              <div className="row gap">
                {fo?.candidates[0] && (
                  <button className="btn ghost" onClick={() => addPlanting(fo.candidates[0].id, toISODate(fo.bedFree), p.bed)}>
                    + Plan {fo.candidates[0].name} next
                  </button>
                )}
                <button className="btn ghost danger-text" onClick={() => remove(p.id)}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
