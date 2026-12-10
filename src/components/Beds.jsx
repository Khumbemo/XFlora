import { useMemo, useState } from 'react';
import { Plus, Trash2, LayoutGrid, ArrowRight, Sprout } from 'lucide-react';
import { bedOverview } from '../lib/farm.js';
import { fmtDate, toISODate } from '../lib/recommend.js';
import { uid } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';

// Bed map: every bed, what is in it, when it frees up and what goes in next.
export default function Beds({ date, beds, setBeds, plan, setPlan, settings, addPlanting }) {
  const t = useT();
  const [name, setName] = useState('');
  const [size, setSize] = useState('');
  const [err, setErr] = useState('');
  const rows = useMemo(() => bedOverview(beds, plan, settings.hemisphere), [beds, plan, settings.hemisphere]);

  function add(e) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    if (rows.some((r) => r.name.toLowerCase() === n.toLowerCase())) { setErr(t('beds.exists')); return; }
    setBeds((b) => [...b, { id: uid(), name: n, size: size.trim() }]);
    setName(''); setSize(''); setErr('');
  }

  // Deleting a bed keeps its plantings; they just lose the bed name.
  function remove(r) {
    setBeds((b) => b.filter((x) => x.name !== r.name));
    setPlan((p) => p.map((x) => (x.bed === r.name ? { ...x, bed: '' } : x)));
  }

  const freeCount = rows.filter((r) => r.free).length;

  return (
    <>
      <form className="card" onSubmit={add}>
        <h3>{t('beds.add')}</h3>
        <div className="form">
          <label>{t('beds.name')}<input maxLength={40} value={name} placeholder={t('plan.bedPh')} onChange={(e) => setName(e.target.value)} /></label>
          <label>{t('beds.size')}<input maxLength={30} value={size} placeholder={t('beds.sizePh')} onChange={(e) => setSize(e.target.value)} /></label>
        </div>
        {err && <p className="small error-text">{err}</p>}
        <button className="btn"><Plus size={18} /> {t('common.add')}</button>
      </form>

      {rows.length === 0 ? (
        <div className="empty-state"><LayoutGrid size={36} strokeWidth={1.5} /><p>{t('beds.empty')}</p></div>
      ) : (
        <>
          <p className="small strong-on-photo">{t('beds.summary', { n: rows.length, free: freeCount })}</p>
          <div className="bed-grid">
            {rows.map((r) => (
              <div key={r.name} className={`card bed ${r.free ? 'free' : ''}`}>
                <div className="row">
                  <strong className="grow">{r.name}</strong>
                  {r.size && <span className="badge no-caps">{r.size}</span>}
                </div>
                {r.crops.length ? r.crops.map((c) => (
                  <div key={c.planting.id} className="small"><Sprout size={14} /> {c.flower.name} · {t(`status.${c.planting.status}`)}</div>
                )) : <div className="small muted">{t('beds.emptyBed')}</div>}
                <div className={`small bed-free ${r.free ? 'ok' : ''}`}>
                  {r.free ? t('beds.freeNow') : t('beds.freeOn', { date: fmtDate(r.freeOn) })}
                </div>
                {r.next.length > 0 && (
                  <div className="chips">
                    {r.next.slice(0, 3).map((f) => (
                      <button key={f.id} className="chip green" title={t('plan.planNext', { name: f.name })}
                        onClick={() => addPlanting(f.id, r.free || date > toISODate(r.freeOn) ? date : toISODate(r.freeOn), r.name)}>
                        <ArrowRight size={13} /> {f.name}
                      </button>
                    ))}
                  </div>
                )}
                <button className="icon-btn bed-del" aria-label={t('common.delete')} onClick={() => remove(r)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
