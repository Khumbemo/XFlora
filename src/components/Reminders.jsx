import { useState } from 'react';
import { BellRing, Sprout, Scissors, CalendarPlus, Check } from 'lucide-react';
import { reminders, downloadICS, notifySupported, askNotifyPermission } from '../lib/reminders.js';
import { fmtDate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';
import { CARE } from '../data/care.js';

// "Reminders" card on the Calendar screen: what to sow or start cutting soon.
export default function Reminders({ plan, setPlan, settings, setSettings }) {
  const t = useT();
  const [msg, setMsg] = useState('');
  const items = reminders(plan);
  if (!items.length) return null;

  const when = (r) => (r.days < 0 ? t('rem.overdue', { date: fmtDate(r.date) })
    : r.days === 0 ? t('rem.today') : r.days === 1 ? t('rem.tomorrow') : t('rem.inDays', { n: r.days, date: fmtDate(r.date) }));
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
            <span className="rem-icon">{r.kind === 'sow' ? <Sprout size={17} /> : <Scissors size={17} />}</span>
            <span className="grow">
              <b>{t(r.kind === 'sow' ? 'rem.sow' : 'rem.cut', { name: r.flower.name })}</b>
              {r.planting.bed && <span className="muted"> · {r.planting.bed}</span>}
              <span className="rem-when">{when(r)}</span>
              {r.kind === 'cut' && CARE[r.flower.id] && <span className="rem-care">{t('care.stage')}: {CARE[r.flower.id].stage}</span>}
            </span>
            {r.days <= 2 && (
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
