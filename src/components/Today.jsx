import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lightbulb, Plus, Check, ScanLine, ArrowRight, CalendarRange, Flower2 } from 'lucide-react';
import { recommend, yearCalendar, addDays, fmtDate, parseDate, toISODate, monthName } from '../lib/recommend.js';
import { byId } from '../data/flowers.js';
import { useT } from '../i18n/index.jsx';
import Reminders from './Reminders.jsx';
import Weather from './Weather.jsx';
import Plan from './Plan.jsx';
import OrdersSoon from './OrdersSoon.jsx';

function weekdayNames() {
  // Monday-first short weekday names in the current locale.
  return [...Array(7)].map((_, i) => fmtWeekday(new Date(2026, 0, 5 + i)));
}
function fmtWeekday(d) {
  return d.toLocaleDateString(document.documentElement.lang || undefined, { weekday: 'narrow' });
}

function MonthGrid({ selected, onSelect, plan }) {
  const [view, setView] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));
  const selMonth = toISODate(selected).slice(0, 7);
  useEffect(() => { setView(new Date(selected.getFullYear(), selected.getMonth(), 1)); }, [selMonth]);
  const y = view.getFullYear();
  const m = view.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const todayKey = toISODate(new Date());
  const selKey = toISODate(selected);
  // A dot on every day something is planted or ready for its first cut.
  const planned = new Set(plan.filter((p) => p.status !== 'done').flatMap((p) => [p.plantDate, byId[p.flowerId] && toISODate(addDays(p.plantDate, byId[p.flowerId].daysToBloom))]));

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);

  return (
    <div className="card calendar">
      <div className="cal-head">
        <button className="icon-btn round" aria-label="Previous month" onClick={() => setView(new Date(y, m - 1, 1))}><ChevronLeft size={18} /></button>
        <strong>{monthName(m)} {y}</strong>
        <button className="icon-btn round" aria-label="Next month" onClick={() => setView(new Date(y, m + 1, 1))}><ChevronRight size={18} /></button>
      </div>
      <div className="cal-grid">
        {weekdayNames().map((w, i) => <span key={i} className="wd">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const key = toISODate(new Date(y, m, d));
          const cls = [key === selKey && 'sel', key === todayKey && 'today', planned.has(key) && 'dot'].filter(Boolean).join(' ');
          return <button key={key} className={cls} onClick={() => onSelect(new Date(y, m, d))}>{d}</button>;
        })}
      </div>
    </div>
  );
}

export default function Today({ openPlan, ...shared }) {
  const { settings, setSettings, plan, setPlan, addPlanting, goTo, orders, customers } = shared;
  const t = useT();
  const [date, setDate] = useState(() => new Date());
  const [showYear, setShowYear] = useState(false);
  const [added, setAdded] = useState({});
  const rec = useMemo(() => recommend(date, settings.hemisphere, plan), [date, settings.hemisphere, plan]);
  const year = useMemo(() => yearCalendar(settings.hemisphere), [settings.hemisphere]);
  const reasonText = (reasons) => reasons.map(([k, v]) => t(k, v)).join(' · ');
  const dayKey = toISODate(date);
  const isAdded = (id) => Boolean(added[`${dayKey}:${id}`]);
  const add = (id) => { addPlanting(id, dayKey); setAdded((a) => ({ ...a, [`${dayKey}:${id}`]: true })); };

  const top = rec.sowNow[0];

  // Picking a day (or opening the plan from elsewhere) brings that day's plan into view.
  const planRef = useRef(null);
  const showPlan = () => setTimeout(() => planRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  const pick = (d) => { setDate(d); showPlan(); };
  useEffect(() => { if (openPlan) showPlan(); }, [openPlan]);

  return (
    <div className="stack">
      <div className="hero-band">
        <div className="eyebrow">{t('today.bestPick', { date: fmtDate(date) })}</div>
        {top ? (
          <>
            <h1>{t('today.plantNext', { name: '\u0000' }).split('\u0000').flatMap((part, i) =>
              i === 0 ? [part] : [<em key={i}>{top.flower.name}</em>, part])}</h1>
            <p><i>{top.flower.latin}</i> · {t('today.firstCut', { date: fmtDate(top.harvest) })}</p>
            <p className="reasons">{reasonText(top.reasons)}</p>
            <p className="tip"><Lightbulb size={16} /> {top.flower.tip}</p>
            <div className="actions">
              <button className="btn big" disabled={isAdded(top.flower.id)} onClick={() => add(top.flower.id)}>
                {isAdded(top.flower.id) ? <><Check size={18} /> {t('today.addedToPlan')}</> : <><Plus size={18} /> {t('today.addToPlan')}</>}
              </button>
              <button className="btn big outline-light" onClick={() => goTo('identify')}>
                <ScanLine size={18} /> {t('today.identify')}
              </button>
            </div>
          </>
        ) : (
          <>
            <h1>{t('today.restTitle')}</h1>
            <p>{t('today.restText')}</p>
          </>
        )}
      </div>

      <MonthGrid selected={date} onSelect={pick} plan={plan} />

      <section ref={planRef} className="stack day-plan">
        <Plan {...shared} date={dayKey} onDate={(iso) => setDate(parseDate(iso))} openView={openPlan} />
      </section>

      {rec.sowNow.length > 1 && (
        <section>
          <h3>{t('today.plantNow', { n: rec.sowNow.length })}</h3>
          <div className="list">
            {rec.sowNow.slice(1).map(({ flower: f, harvest, reasons }) => (
              <div key={f.id} className="card row">
                <div className="flower-dot"><Flower2 size={20} /></div>
                <div className="grow">
                  <strong>{f.name}</strong> <span className="badge">{f.type}</span>
                  <div className="muted small">{t('today.cutFrom', { date: fmtDate(harvest) })} · {f.sun} · {t('today.vase', { n: f.vaseLife })}</div>
                  <div className="small">{reasonText(reasons)}</div>
                </div>
                <button className="btn ghost sm" disabled={isAdded(f.id)} onClick={() => add(f.id)}>
                  {isAdded(f.id) ? <Check size={16} /> : <><Plus size={16} /> {t('common.plan')}</>}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <Weather settings={settings} goTo={goTo} />
      <OrdersSoon orders={orders} customers={customers} goTo={goTo} settings={settings} />
      <Reminders plan={plan} setPlan={setPlan} settings={settings} setSettings={setSettings} />

      <section>
        <h3>{t('today.inSeason')}</h3>
        <div className="chips">
          {rec.cutNow.map((f) => <span key={f.id} className="chip">{f.name}</span>)}
          {rec.cutNow.length === 0 && <span className="muted">{t('today.fewFlowers')}</span>}
        </div>
      </section>

      {rec.followOn.length > 0 && (
        <section>
          <h3>{t('today.nextBeds')}</h3>
          <div className="list">
            {rec.followOn.slice(0, 4).map(({ planting, flower, bedFree, candidates }) => (
              <div key={planting.id} className="card">
                <strong>{planting.bed || t('today.bed')}: {flower.name}</strong>
                <div className="muted small">{t('today.bedFree', { date: fmtDate(bedFree) })}</div>
                <div className="chips">
                  {candidates.length
                    ? candidates.map((c) => <span key={c.id} className="chip green"><ArrowRight size={14} /> {c.name}</span>)
                    : <span className="muted small">{t('today.restBed')}</span>}
                </div>
              </div>
            ))}
          </div>
          <button className="btn ghost" onClick={() => goTo('plan')}>{t('today.openPlan')}</button>
        </section>
      )}

      <section>
        <button className="btn ghost" onClick={() => setShowYear((s) => !s)}>
          <CalendarRange size={18} /> {showYear ? t('today.hideYear') : t('today.showYear')}
        </button>
        {showYear && (
          <div className="year">
            {year.map((mo, i) => (
              <div key={mo.label} className="card small">
                <strong>{monthName(i)}</strong>
                <div><span className="muted">{t('today.sow')}:</span> {mo.sow.map((f) => f.name).join(', ') || '–'}</div>
                <div><span className="muted">{t('today.cut')}:</span> {mo.cut.map((f) => f.name).join(', ') || '–'}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
