import { useMemo, useState } from 'react';
import { recommend, yearCalendar, fmtDate, toISODate, MONTHS } from '../lib/recommend.js';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function MonthGrid({ selected, onSelect, plan }) {
  const [view, setView] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));
  const y = view.getFullYear();
  const m = view.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const todayKey = toISODate(new Date());
  const selKey = toISODate(selected);
  const planned = new Set(plan.map((p) => p.plantDate));

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);

  return (
    <div className="card calendar">
      <div className="cal-head">
        <button className="icon-btn" aria-label="Previous month" onClick={() => setView(new Date(y, m - 1, 1))}>‹</button>
        <strong>{MONTHS[m]} {y}</strong>
        <button className="icon-btn" aria-label="Next month" onClick={() => setView(new Date(y, m + 1, 1))}>›</button>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((w) => <span key={w} className="wd">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const key = toISODate(new Date(y, m, d));
          const cls = [key === selKey && 'sel', key === todayKey && 'today', planned.has(key) && 'dot'].filter(Boolean).join(' ');
          return (
            <button key={key} className={cls} onClick={() => onSelect(new Date(y, m, d))}>{d}</button>
          );
        })}
      </div>
    </div>
  );
}

export default function Today({ settings, plan, addPlanting, goTo }) {
  const [date, setDate] = useState(() => new Date());
  const [showYear, setShowYear] = useState(false);
  const rec = useMemo(() => recommend(date, settings.hemisphere, plan), [date, settings.hemisphere, plan]);
  const year = useMemo(() => yearCalendar(settings.hemisphere), [settings.hemisphere]);
  const [added, setAdded] = useState({});

  const top = rec.sowNow[0];

  return (
    <div className="stack">
      <MonthGrid selected={date} onSelect={setDate} plan={plan} />

      {top && (
        <div className="card hero">
          <div className="eyebrow">Best pick to plant on {fmtDate(date)}</div>
          <h2>{top.flower.name}</h2>
          <p className="muted"><i>{top.flower.latin}</i> · first cut around <b>{fmtDate(top.harvest)}</b></p>
          <p>{top.reasons.join(' · ')}</p>
          <p className="tip">💡 {top.flower.tip}</p>
          <button className="btn"
            disabled={added[top.flower.id]}
            onClick={() => { addPlanting(top.flower.id, toISODate(date)); setAdded({ ...added, [top.flower.id]: true }); }}>
            {added[top.flower.id] ? 'Added to plan ✓' : 'Add to my plan'}
          </button>
        </div>
      )}

      <section>
        <h3>Plant now ({rec.sowNow.length})</h3>
        {rec.sowNow.length === 0 && <p className="muted">Nothing in the catalog is sown this month. Use the time to prep beds and order seed.</p>}
        <div className="list">
          {rec.sowNow.slice(1).map(({ flower: f, harvest, reasons }) => (
            <div key={f.id} className="card row">
              <div className="grow">
                <strong>{f.name}</strong> <span className="badge">{f.type}</span>
                <div className="muted small">Cut from ~{fmtDate(harvest)} · {f.sun} · vase {f.vaseLife}d</div>
                <div className="small">{reasons.join(' · ')}</div>
              </div>
              <button className="btn ghost"
                disabled={added[f.id]}
                onClick={() => { addPlanting(f.id, toISODate(date)); setAdded({ ...added, [f.id]: true }); }}>
                {added[f.id] ? '✓' : '+ Plan'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>In season to cut & sell</h3>
        <div className="chips">
          {rec.cutNow.map((f) => <span key={f.id} className="chip">{f.name}</span>)}
          {rec.cutNow.length === 0 && <span className="muted">Few field flowers this month – lean on dried stock or greenhouse crops.</span>}
        </div>
      </section>

      {rec.followOn.length > 0 && (
        <section>
          <h3>What to plant next in your beds</h3>
          <div className="list">
            {rec.followOn.slice(0, 4).map(({ planting, flower, bedFree, candidates }) => (
              <div key={planting.id} className="card">
                <strong>{planting.bed || 'Bed'}: {flower.name}</strong>
                <div className="muted small">Bed frees up around {fmtDate(bedFree)}</div>
                <div className="chips">
                  {candidates.length ? candidates.map((c) => <span key={c.id} className="chip green">→ {c.name}</span>)
                    : <span className="muted small">Rest the bed or sow a green manure.</span>}
                </div>
              </div>
            ))}
          </div>
          <button className="btn ghost" onClick={() => goTo('plan')}>Open plan</button>
        </section>
      )}

      <section>
        <button className="btn ghost" onClick={() => setShowYear((s) => !s)}>
          {showYear ? 'Hide' : 'Show'} year-round planting calendar
        </button>
        {showYear && (
          <div className="year">
            {year.map((mo) => (
              <div key={mo.label} className="card small">
                <strong>{mo.label}</strong>
                <div><span className="muted">Sow:</span> {mo.sow.map((f) => f.name).join(', ') || '–'}</div>
                <div><span className="muted">Cut:</span> {mo.cut.map((f) => f.name).join(', ') || '–'}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
