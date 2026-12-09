import { useMemo, useState } from 'react';
import { Plus, Trash2, Refrigerator, Minus, Snowflake } from 'lucide-react';
import { FLOWERS_AZ, byId } from '../data/flowers.js';
import { CARE } from '../data/care.js';
import { coolerStatus } from '../lib/shop.js';
import { fmtDate, toISODate } from '../lib/recommend.js';
import { uid } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';

// Cooler stock: cut stems waiting to be sold, oldest first, with a sell-by date.
export default function Cooler({ cooler, setCooler }) {
  const t = useT();
  const [form, setForm] = useState({ flowerId: FLOWERS_AZ[0].id, stems: '', cutDate: toISODate(new Date()) });
  const rows = useMemo(() => cooler.filter((b) => Number(b.stems) > 0)
    .map((b) => ({ ...b, st: coolerStatus(b) }))
    .sort((a, b) => a.st.left - b.st.left), [cooler]);
  const total = rows.reduce((s, b) => s + Number(b.stems), 0);
  const urgent = rows.filter((b) => b.st.state !== 'fresh');

  function add(e) {
    e.preventDefault();
    const stems = Math.max(0, Math.round(Number(form.stems) || 0));
    if (!stems) return;
    setCooler((c) => [...c, { id: uid(), flowerId: form.flowerId, stems, cutDate: form.cutDate }]);
    setForm((f) => ({ ...f, stems: '' }));
  }
  const use = (id, n) => setCooler((c) => c.map((b) => (b.id === id ? { ...b, stems: Math.max(0, Number(b.stems) - n) } : b)).filter((b) => b.stems > 0));
  const remove = (id) => setCooler((c) => c.filter((b) => b.id !== id));
  const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });

  return (
    <>
      <form className="card" onSubmit={add}>
        <h3><Snowflake size={18} /> {t('cool.add')}</h3>
        <div className="form">
          <label>{t('plan.flower')}<select {...field('flowerId')}>{FLOWERS_AZ.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
          <label>{t('orders.stems')}<input type="number" min="1" inputMode="numeric" {...field('stems')} /></label>
          <label>{t('cool.cutDate')}<input type="date" {...field('cutDate')} /></label>
        </div>
        {CARE[form.flowerId] && <p className="muted small">{CARE[form.flowerId].cool == null ? t('care.noCold') : t('care.coolAt', { n: CARE[form.flowerId].cool })}</p>}
        <button className="btn"><Plus size={18} /> {t('common.add')}</button>
      </form>

      {rows.length === 0 ? (
        <div className="empty-state"><Refrigerator size={36} strokeWidth={1.5} /><p>{t('cool.empty')}</p></div>
      ) : (
        <>
          <h3 className="strong-on-photo">{t('cool.total', { n: total, urgent: urgent.length })}</h3>
          <div className="list">
            {rows.map((b) => (
              <div key={b.id} className={`card cool-row ${b.st.state}`}>
                <div className="row">
                  <div className="grow">
                    <strong>{b.stems} × {byId[b.flowerId]?.name}</strong>
                    <div className="small muted">{t(b.st.age === 0 ? 'cool.cutToday' : b.st.age === 1 ? 'cool.cut1' : 'cool.cut', { date: fmtDate(b.cutDate), n: b.st.age })}</div>
                  </div>
                  <span className={`badge no-caps ${b.st.state === 'past' ? 'bad' : ''}`}>
                    {b.st.state === 'past' ? t('cool.past') : b.st.state === 'soon' ? t('cool.soon') : t('cool.sellBy', { date: fmtDate(b.st.sellBy) })}
                  </span>
                </div>
                <div className="row gap-sm wrap">
                  {[1, 5, 10].filter((n) => n <= b.stems).map((n) => (
                    <button key={n} className="btn ghost sm" onClick={() => use(b.id, n)}><Minus size={14} /> {n}</button>
                  ))}
                  <button className="btn ghost sm" onClick={() => use(b.id, b.stems)}>{t('cool.allGone')}</button>
                  <button className="icon-btn" aria-label={t('common.delete')} onClick={() => remove(b.id)}><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </div>
          <p className="tiny strong-on-photo">{t('cool.note')}</p>
        </>
      )}
    </>
  );
}
