import { useState } from 'react';
import { Bug, Check, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { THREATS } from '../data/threats.js';
import { problemsOf } from '../data/hosts.js';
import { uid } from '../lib/store.js';
import { addDays, fmtDate, toISODate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

const threatName = (id) => THREATS.find((x) => x.id === id)?.name || id;

// Pest and disease log for one planting. Each entry gets a "check again" date, which shows
// up in Reminders until it is marked gone. Entries live on the planting: p.problems.
export default function PlantProblems({ planting: p, update, today, onOpenGuide }) {
  const t = useT();
  const [adding, setAdding] = useState(false);
  const likely = problemsOf(p.flowerId);
  const others = THREATS.filter((x) => !likely.includes(x)).sort((a, b) => a.name.localeCompare(b.name));
  const [threatId, setThreatId] = useState(likely[0]?.id || others[0]?.id || '');
  const [note, setNote] = useState('');
  const [action, setAction] = useState('');
  const [days, setDays] = useState('7');
  const list = p.problems || [];
  const day = today || toISODate(new Date());

  const save = (problems) => update(p.id, { problems });
  function add() {
    if (!threatId) return;
    const entry = { id: uid(), threatId, date: day, note: note.trim(), action: action.trim(), checkOn: toISODate(addDays(day, Number(days))), resolved: false };
    save([entry, ...list]);
    setAdding(false); setNote(''); setAction(''); setDays('7');
  }
  const change = (id, patch) => save(list.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  return (
    <div className="problems">
      <div className="row gap-sm">
        <b className="grow"><Bug size={15} /> {t('prob.title')}</b>
        {!adding && <button type="button" className="btn ghost sm" onClick={() => setAdding(true)}><Plus size={15} /> {t('prob.log')}</button>}
      </div>
      {adding && (
        <div className="form">
          <label>{t('prob.what')}
            <select value={threatId} onChange={(e) => setThreatId(e.target.value)}>
              {likely.length > 0 && (
                <optgroup label={t('prob.likely')}>
                  {likely.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </optgroup>
              )}
              <optgroup label={t('prob.allProblems')}>
                {others.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </optgroup>
            </select>
          </label>
          <label>{t('prob.note')}
            <input value={note} placeholder={t('prob.notePh')} onChange={(e) => setNote(e.target.value)} />
          </label>
          <label>{t('prob.action')}
            <input value={action} placeholder={t('prob.actionPh')} onChange={(e) => setAction(e.target.value)} />
          </label>
          <label>{t('prob.checkIn')}
            <select value={days} onChange={(e) => setDays(e.target.value)}>
              {[3, 7, 14].map((n) => <option key={n} value={n}>{t('prob.days', { n })}</option>)}
            </select>
          </label>
          <div className="row gap">
            <button type="button" className="btn sm" onClick={add}><Plus size={15} /> {t('common.add')}</button>
            <button type="button" className="btn ghost sm" onClick={() => setAdding(false)}>{t('common.cancel')}</button>
          </div>
        </div>
      )}
      {list.length === 0 && !adding && <p className="muted small">{t('prob.none')}</p>}
      {list.map((x) => (
        <div key={x.id} className={`problem ${x.resolved ? 'faded' : ''}`}>
          <div className="row gap-sm">
            <span className="grow small">
              <button type="button" className="link-btn" onClick={() => onOpenGuide?.(x.threatId)}><b>{threatName(x.threatId)}</b></button>
              {' · '}{fmtDate(x.date)}
              {x.resolved ? <> · <span className="ok-text">{t('prob.gone')}</span></> : <> · {t('prob.checkOn', { date: fmtDate(x.checkOn) })}</>}
            </span>
            <button type="button" className="icon-btn" aria-label={t('common.delete')} onClick={() => save(list.filter((y) => y.id !== x.id))}><Trash2 size={15} /></button>
          </div>
          {x.note && <div className="small">{x.note}</div>}
          {x.action && <div className="small muted">{t('prob.actionShort')}: {x.action}</div>}
          {!x.resolved ? (
            <div className="row gap-sm">
              <button type="button" className="btn ghost sm" onClick={() => change(x.id, { resolved: true, resolvedOn: day })}><Check size={15} /> {t('prob.markGone')}</button>
              <button type="button" className="btn ghost sm" onClick={() => change(x.id, { checkOn: toISODate(addDays(day, 7)) })}><RotateCcw size={15} /> {t('prob.stillThere')}</button>
            </div>
          ) : (
            <button type="button" className="btn ghost sm" onClick={() => change(x.id, { resolved: false, checkOn: toISODate(addDays(day, 7)) })}><RotateCcw size={15} /> {t('prob.back')}</button>
          )}
        </div>
      ))}
    </div>
  );
}

// Open (not resolved) problems on a planting.
export const openProblems = (p) => (p.problems || []).filter((x) => !x.resolved);
