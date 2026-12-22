import { useState } from 'react';
import { BellRing, Sprout, Scissors, CalendarPlus, Check, Bug, RotateCcw } from 'lucide-react';
import { reminders, downloadICS, notifySupported, askNotifyPermission } from '../lib/reminders.js';
import { addDays, fmtDate, toISODate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

// "Reminders" card on the Calendar screen: what to sow or start cutting soon.
export default function Reminders({ plan, setPlan, settings, setSettings }) {
  const t = useT();
  const [msg, setMsg] = useState('');
  const items = reminders(plan);
  if (!items.length) return null;

  const when = (r) => (r.days < 0 ? t('rem.overdue', { date: fmtDate(r.date) })
    : r.days === 0 ? t('rem.today') : r.days === 1 ? t('rem.tomorrow') : t('rem.inDays', { n: r.days, date: fmtDate(r.date) }));
  // A pest or disease check: gone, or look again in a week.
  const checked = (r, gone) => setPlan((p) => p.map((x) => (x.id !== r.planting.id ? x : {
    ...x,
    problems: (x.problems || []).map((y) => (y.id !== r.problem.id ? y
      : gone ? { ...y, resolved: true, resolvedOn: toISODate(new Date()) } : { ...y, checkOn: toISODate(addDays(new Date(), 7)) })),
  })));
  const advance = (r) => setPlan((p) => p.map((x) => (x.id === r.planting.id ? { ...x, status: r.kind === 'sow' ? 'sown' : 'harvesting' } : x)));
  const showTurnOn = notifySupported() && !settings.notify && Notification.permission !== 'denied';

  async function turnOn() {
    const res = await askNotifyPermission();
    if (res === 'granted') setSettings((s) => ({ ...s, notify: true }));
  }
  function calendar() {
    const n = downloadICS(plan, t);
    setMsg(n ? t('rem.calendarDone', { n }) : t('rem.calendarEmpty'));
  }

  return (
    <div className="card reminders">
      <h3><BellRing size={18} /> {t('rem.title')}</h3>
      <ul className="rem-list">
        {items.map((r) => (
          <li key={r.key} className={r.days < 0 ? 'late' : r.days === 0 ? 'now' : ''}>
            <span className="rem-icon">{r.kind === 'sow' ? <Sprout size={17} /> : r.kind === 'check' ? <Bug size={17} /> : <Scissors size={17} />}</span>
            <span className="grow">
              <b>{r.kind === 'check' ? t('rem.check', { problem: r.threat?.name || '', name: r.flower.name }) : t(r.kind === 'sow' ? 'rem.sow' : 'rem.cut', { name: r.flower.name })}</b>
              {r.planting.bed && <span className="muted"> · {r.planting.bed}</span>}
              <span className="rem-when">{when(r)}</span>
            </span>
            {r.kind === 'check' && r.days <= 2 && (
              <span className="row gap-sm">
                <button className="btn ghost sm" onClick={() => checked(r, true)}><Check size={15} /> {t('prob.markGone')}</button>
                <button className="btn ghost sm" onClick={() => checked(r, false)}><RotateCcw size={15} /> {t('prob.stillThere')}</button>
              </span>
            )}
            {r.kind !== 'check' && r.days <= 2 && (
              <button className="btn ghost sm" onClick={() => advance(r)}>
                <Check size={15} /> {t(r.kind === 'sow' ? 'rem.markSown' : 'rem.startHarvest')}
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="row gap wrap">
        {showTurnOn && <button className="btn sm" onClick={turnOn}><BellRing size={15} /> {t('rem.notifyOn')}</button>}
        <button className="btn ghost sm" onClick={calendar}><CalendarPlus size={15} /> {t('rem.calendar')}</button>
      </div>
      {msg && <p className="small muted">{msg}</p>}
    </div>
  );
}
