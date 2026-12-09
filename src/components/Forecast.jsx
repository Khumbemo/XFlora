import { useMemo, useState } from 'react';
import { TrendingUp, TriangleAlert, Info } from 'lucide-react';
import { byId } from '../data/flowers.js';
import { stemForecast, orderedByWeek } from '../lib/forecast.js';
import { fmtDate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

// Stem forecast: expected stems per week for the next 12 weeks, with what orders already need.
export default function Forecast({ plan, settings, orders, recipes }) {
  const t = useT();
  const fc = useMemo(() => stemForecast(plan, settings.hemisphere, 12), [plan, settings.hemisphere]);
  const ordered = useMemo(() => orderedByWeek(orders, recipes, fc.weeks), [orders, recipes, fc.weeks]);
  const [open, setOpen] = useState(fc.weeks.findIndex((w) => w.total > 0));
  const max = Math.max(1, ...fc.weeks.map((w) => w.total));
  const total = fc.weeks.reduce((s, w) => s + w.total, 0);
  const shortWeeks = fc.weeks.map((w, i) => Object.entries(ordered[i]).filter(([id, n]) => n > (w.byFlower[id] || 0)));

  return (
    <>
      <div className="card">
        <h3><TrendingUp size={18} /> {t('fc.title')}</h3>
        <p className="small muted">{t('fc.sub', { n: total })}</p>
        {total === 0 ? <p className="small">{t('fc.none')}</p> : (
          <div className="fc-bars" role="img" aria-label={t('fc.title')}>
            {fc.weeks.map((w, i) => {
              const need = Object.values(ordered[i]).reduce((s, n) => s + n, 0);
              return (
                <button key={w.key} className={`fc-bar ${open === i ? 'on' : ''} ${shortWeeks[i].length ? 'short' : ''}`} onClick={() => setOpen(i)}
                  title={`${fmtDate(w.start)}: ${w.total}`}>
                  <span className="fc-n">{w.total || ''}</span>
                  <span className="fc-fill" style={{ height: `${(w.total / max) * 100}%` }}>
                    {need > 0 && <span className="fc-need" style={{ height: `${Math.min(100, (need / Math.max(1, w.total)) * 100)}%` }} />}
                  </span>
                  <span className="fc-label">{w.start.getDate()}/{w.start.getMonth() + 1}</span>
                </button>
              );
            })}
          </div>
        )}
        {total > 0 && <div className="legend small muted"><span className="sw cut" /> {t('fc.expected')} <span className="sw need" /> {t('fc.ordered')}</div>}
      </div>

      {open >= 0 && fc.weeks[open] && fc.weeks[open].total > 0 && (
        <div className="card">
          <h3>{t('fc.week', { date: fmtDate(fc.weeks[open].start) })}</h3>
          <table className="report-table">
            <thead><tr><th>{t('plan.flower')}</th><th>{t('fc.expected')}</th><th>{t('fc.ordered')}</th><th>{t('fc.free')}</th></tr></thead>
            <tbody>
              {Object.entries(fc.weeks[open].byFlower).sort((a, b) => b[1] - a[1]).map(([id, n]) => {
                const need = ordered[open][id] || 0;
                return (
                  <tr key={id}>
                    <td>{byId[id].name}</td><td>{n}</td><td>{need || '–'}</td>
                    <td className={n - need < 0 ? 'low' : ''}><b>{n - need}</b></td>
                  </tr>
                );
              })}
              {Object.entries(ordered[open]).filter(([id]) => !fc.weeks[open].byFlower[id]).map(([id, need]) => (
                <tr key={id}><td>{byId[id].name}</td><td>0</td><td>{need}</td><td className="low"><b>{-need}</b></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {shortWeeks.some((s) => s.length) && (
        <div className="card warn">
          <b><TriangleAlert size={16} /> {t('fc.shortTitle')}</b>
          <ul className="plain">
            {shortWeeks.map((s, i) => s.map(([id, n]) => (
              <li key={`${i}-${id}`}>{t('fc.shortLine', { date: fmtDate(fc.weeks[i].start), name: byId[id].name, need: n, have: fc.weeks[i].byFlower[id] || 0 })}</li>
            )))}
          </ul>
        </div>
      )}

      {fc.missingQty.length > 0 && (
        <div className="card">
          <p className="small"><Info size={15} /> {t('fc.missing', { names: fc.missingQty.map((p) => byId[p.flowerId]?.name).join(', ') })}</p>
        </div>
      )}
      <p className="tiny strong-on-photo">{t('fc.note')}</p>
    </>
  );
}
