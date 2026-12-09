import { useMemo, useState } from 'react';
import { Plus, Trash2, Package, TriangleAlert } from 'lucide-react';
import { FLOWERS_AZ } from '../data/flowers.js';
import { stockStatus } from '../lib/farm.js';
import { uid } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';

export const UNITS = ['seeds', 'bulbs', 'corms', 'tubers', 'plugs', 'packets'];

// Seed and bulb stock, checked against the quantities on planned sowings.
export default function Stock({ stock, setStock, plan }) {
  const t = useT();
  const [form, setForm] = useState({ flowerId: FLOWERS_AZ[0].id, qty: '', unit: 'seeds', source: '' });
  const rows = useMemo(() => stockStatus(stock, plan), [stock, plan]);
  const short = rows.filter((r) => r.short);

  function add(e) {
    e.preventDefault();
    const qty = Math.max(0, Math.round(Number(form.qty) || 0));
    if (!qty) return;
    setStock((s) => [...s, { id: uid(), flowerId: form.flowerId, qty, unit: form.unit, source: form.source.trim() }]);
    setForm((f) => ({ ...f, qty: '', source: '' }));
  }
  const setQty = (id, v) => setStock((s) => s.map((x) => (x.id === id ? { ...x, qty: Math.max(0, Math.round(Number(v) || 0)) } : x)));
  const remove = (id) => setStock((s) => s.filter((x) => x.id !== id));
  const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });

  return (
    <>
      <form className="card" onSubmit={add}>
        <h3>{t('stock.add')}</h3>
        <div className="form">
          <label>{t('plan.flower')}
            <select {...field('flowerId')}>{FLOWERS_AZ.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
          </label>
          <label>{t('stock.qty')}<input type="number" min="1" inputMode="numeric" {...field('qty')} /></label>
          <label>{t('stock.unit')}
            <select {...field('unit')}>{UNITS.map((u) => <option key={u} value={u}>{t(`unit.${u}`)}</option>)}</select>
          </label>
          <label>{t('stock.source')}<input maxLength={60} placeholder={t('stock.sourcePh')} {...field('source')} /></label>
        </div>
        <button className="btn"><Plus size={18} /> {t('common.add')}</button>
        <p className="muted small">{t('stock.hint')}</p>
      </form>

      {short.length > 0 && (
        <div className="card warn">
          <b><TriangleAlert size={16} /> {t('stock.shortTitle')}</b>
          <ul className="plain">
            {short.map((r) => <li key={r.flowerId}>{t('stock.shortLine', { name: r.flower.name, need: r.need, have: r.have })}</li>)}
          </ul>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="empty-state"><Package size={36} strokeWidth={1.5} /><p>{t('stock.empty')}</p></div>
      ) : (
        <div className="list">
          {rows.map((r) => (
            <div key={r.flowerId} className={`card ${r.short ? 'danger' : ''}`}>
              <div className="row">
                <strong className="grow">{r.flower.name}</strong>
                <span className={`badge ${r.short ? 'bad' : ''}`}>{r.left < 0 ? t('stock.short', { n: -r.left }) : t('stock.left', { n: r.left })}</span>
              </div>
              <div className="muted small">{t('stock.haveNeed', { have: r.have, need: r.need })}</div>
              {r.items.map((s) => (
                <div key={s.id} className="row gap-sm stock-item">
                  <input className="qty-input" type="number" min="0" inputMode="numeric" value={s.qty} aria-label={t('stock.qty')}
                    onChange={(e) => setQty(s.id, e.target.value)} />
                  <span className="grow small">{t(`unit.${s.unit}`)}{s.source && <span className="muted"> · {s.source}</span>}</span>
                  <button className="icon-btn" aria-label={t('common.delete')} onClick={() => remove(s.id)}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
