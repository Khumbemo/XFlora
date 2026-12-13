import { useMemo } from 'react';
import { TriangleAlert, CheckCircle2, Scale } from 'lucide-react';
import { stemsNeeded } from '../lib/shop.js';
import { fmtDate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

// Orders tab: stems needed by the orders due in the next 7 days, against the cooler and the beds.
export default function StemsNeeded({ orders, recipes, cooler, plan, settings }) {
  const t = useT();
  const check = useMemo(() => stemsNeeded(orders, recipes, cooler, plan, settings.hemisphere), [orders, recipes, cooler, plan, settings.hemisphere]);
  if (!check.orders) return null;
  const short = check.rows.filter((r) => r.short > 0);
  return (
    <div className={`card ${short.length ? 'warn' : ''}`}>
      <h3><Scale size={18} /> {t('need.title')}</h3>
      {check.rows.length === 0 && <p className="small muted">{t('need.none')}</p>}
      {check.rows.length > 0 && short.length === 0 && <p className="small ok-text"><CheckCircle2 size={14} /> {t('need.allOk')}</p>}
      <ul className="plain need-list">
        {check.rows.map((r) => (
          <li key={r.flowerId} className="small">
            {r.short > 0 ? <TriangleAlert size={14} /> : <CheckCircle2 size={14} />}{' '}
            <b>{r.flower.name}</b>: {r.short > 0
              ? t('need.short', { n: r.short, date: fmtDate(r.firstDue) })
              : t('need.ok')}
            <span className="muted block">{t('need.detail', { need: r.need, cooler: r.cooler, growing: r.growing })}</span>
          </li>
        ))}
      </ul>
      {check.noRecipe > 0 && check.rows.length > 0 && <p className="small muted">{t('need.noRecipe', { n: check.noRecipe })}</p>}
    </div>
  );
}
