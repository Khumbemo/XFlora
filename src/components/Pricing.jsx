import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { FLOWERS_AZ } from '../data/flowers.js';
import { CARE } from '../data/care.js';
import { stemPricing, PRICING_DEFAULTS } from '../lib/shop.js';
import { fmtMoney } from '../lib/harvest.js';
import { useStored } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';

// Pricing calculator: true cost of one stem, then a price for each way of selling.
export default function Pricing({ settings }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const [p, setP] = useStored('pricing', { flowerId: 'zinnia', stemsPerPlant: String(CARE.zinnia.stems), ...PRICING_DEFAULTS });
  const [copied, setCopied] = useState(false);
  const r = useMemo(() => stemPricing(p), [p]);
  const field = (k) => ({ value: p[k] ?? '', onChange: (e) => setP((x) => ({ ...x, [k]: e.target.value })) });
  const pickFlower = (id) => setP((x) => ({ ...x, flowerId: id, stemsPerPlant: String(CARE[id]?.stems || 1) }));

  return (
    <>
      <div className="card">
        <h3><Calculator size={18} /> {t('price.title')}</h3>
        <div className="form">
          <label>{t('plan.flower')}<select value={p.flowerId} onChange={(e) => pickFlower(e.target.value)}>{FLOWERS_AZ.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
          <label>{t('price.stemsPerPlant')}<input type="number" min="1" inputMode="numeric" {...field('stemsPerPlant')} /></label>
          <label>{t('price.plantCost', { cur })}<input type="number" min="0" step="0.01" inputMode="decimal" {...field('plantCost')} /></label>
          <label>{t('price.growCost', { cur })}<input type="number" min="0" step="0.01" inputMode="decimal" {...field('growCost')} /></label>
          <label>{t('price.minutes')}<input type="number" min="0" step="0.1" inputMode="decimal" {...field('minutes')} /></label>
          <label>{t('price.hourly', { cur })}<input type="number" min="0" step="0.5" inputMode="decimal" {...field('hourly')} /></label>
          <label>{t('price.sleeve', { cur })}<input type="number" min="0" step="0.01" inputMode="decimal" {...field('sleeve')} /></label>
          <label>{t('price.loss')}<input type="number" min="0" max="90" inputMode="numeric" {...field('loss')} /></label>
        </div>
      </div>

      <div className="card price-result">
        <p className="small muted">{t('price.costIs')}</p>
        <p className="price-big">{fmtMoney(r.cost, cur)}</p>
        <div className="price-grid">
          {r.channels.map(({ ch, price }) => (
            <div key={ch} className="price-ch">
              <span className="small muted">{t(`channel.${ch}`)}</span>
              <b>{fmtMoney(price, cur)}</b>
              <label className="mini">× <input type="number" min="1" step="0.1" inputMode="decimal" {...field(`m_${ch}`)} aria-label={t('price.markup')} /></label>
              <span className="tiny muted">{t('price.margin', { pct: price > 0 ? Math.round(((price - r.cost) / price) * 100) : 0 })}</span>
            </div>
          ))}
        </div>
        <button className="btn ghost sm" onClick={() => { setP((x) => ({ ...x, ...PRICING_DEFAULTS })); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
          {copied ? t('price.resetDone') : t('price.reset')}
        </button>
        <p className="muted small">{t('price.hint')}</p>
      </div>
    </>
  );
}
