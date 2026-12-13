import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Save, X, Users, Phone, Mail, Gift, Heart, ClipboardList, Search, MessageCircle } from 'lucide-react';
import { openWhatsApp, phoneDigits } from '../lib/native.js';
import { FLOWERS_AZ, byId } from '../data/flowers.js';
import { customerOrders, upcomingDates } from '../lib/shop.js';
import { fmtDate, parseDate } from '../lib/recommend.js';
import { fmtMoney } from '../lib/harvest.js';
import { uid } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';

// "MM-DD" shown as day and month in the user's language, without a year.
const dayMonth = (md) => parseDate(`2000-${md}`).toLocaleDateString(document.documentElement.lang, { day: 'numeric', month: 'short' });

const blank = () => ({ id: null, name: '', phone: '', email: '', notes: '', favourites: [], dates: [] });

// Customer book: contacts, favourite flowers, important dates and order history.
export default function Customers({ customers, setCustomers, orders, settings }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const [draft, setDraft] = useState(null);
  const [fav, setFav] = useState(FLOWERS_AZ[0].id);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const soon = useMemo(() => upcomingDates(customers, 30), [customers]);
  const shown = customers.filter((c) => !q || `${c.name} ${c.phone} ${c.email} ${c.notes}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  const setD = (patch) => setDraft((d) => ({ ...d, ...patch }));
  function save() {
    if (!draft.name.trim()) { setErr(t('orders.needCustomer')); return; }
    const c = {
      ...draft, id: draft.id || uid(), name: draft.name.trim(), phone: draft.phone.trim(), email: draft.email.trim(), notes: draft.notes.trim(),
      dates: draft.dates.filter((d) => /^\d{2}-\d{2}$/.test(d.date)).map((d) => ({ label: d.label.trim() || t('cust.date'), date: d.date })),
    };
    setCustomers((all) => (draft.id ? all.map((x) => (x.id === draft.id ? c : x)) : [...all, c]));
    setDraft(null); setErr('');
  }
  const remove = (id) => { if (window.confirm(t('cust.confirmDelete'))) setCustomers((all) => all.filter((x) => x.id !== id)); };

  return (
    <>
      {soon.length > 0 && (
        <div className="card">
          <h3><Gift size={18} /> {t('cust.soon')}</h3>
          <ul className="plain">
            {soon.map((s, i) => (
              <li key={i} className="remind-row">
                {phoneDigits(s.customer.phone) && (
                  <button className="btn ghost sm" onClick={() => openWhatsApp(s.customer.phone, t('cust.waText', { name: s.customer.name, label: s.label, date: fmtDate(s.date) }))}>
                    <MessageCircle size={15} /> {t('quote.whatsapp')}
                  </button>
                )}
                <b>{s.customer.name}</b> · {s.label} · {s.inDays === 0 ? t('rem.today') : t('cust.inDays', { n: s.inDays, date: fmtDate(s.date) })}
                {s.customer.favourites?.length > 0 && <span className="muted"> · {t('cust.likes', { names: s.customer.favourites.map((id) => byId[id]?.name).filter(Boolean).join(', ') })}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {draft ? (
        <div className="card">
          <h3>{draft.id ? t('cust.edit') : t('cust.new')}</h3>
          <div className="form">
            <label>{t('orders.customer')} *<input maxLength={80} value={draft.name} onChange={(e) => setD({ name: e.target.value })} /></label>
            <label>{t('cust.phone')}<input type="tel" maxLength={40} placeholder={t('cust.phonePh')} value={draft.phone} onChange={(e) => setD({ phone: e.target.value })} /></label>
            <label>{t('cust.email')}<input type="email" maxLength={120} value={draft.email} onChange={(e) => setD({ email: e.target.value })} /></label>
          </div>
          <label className="form-label">{t('cust.favourites')}</label>
          <div className="row gap-sm">
            <select value={fav} onChange={(e) => setFav(e.target.value)}>{FLOWERS_AZ.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
            <button className="btn ghost sm" onClick={() => !draft.favourites.includes(fav) && setD({ favourites: [...draft.favourites, fav] })}><Plus size={15} /> {t('common.add')}</button>
          </div>
          <div className="chips">
            {draft.favourites.map((id) => (
              <button key={id} className="chip" onClick={() => setD({ favourites: draft.favourites.filter((x) => x !== id) })}><Heart size={13} /> {byId[id]?.name} <X size={12} /></button>
            ))}
          </div>
          <label className="form-label">{t('cust.dates')}</label>
          {draft.dates.map((d, i) => (
            <div key={i} className="row gap-sm">
              <input className="grow" maxLength={40} placeholder={t('cust.datePh')} value={d.label}
                onChange={(e) => setD({ dates: draft.dates.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
              <input type="date" aria-label={t('cust.date')} value={d.date ? `2000-${d.date}` : ''}
                onChange={(e) => setD({ dates: draft.dates.map((x, j) => (j === i ? { ...x, date: e.target.value.slice(5) } : x)) })} />
              <button className="icon-btn" aria-label={t('common.delete')} onClick={() => setD({ dates: draft.dates.filter((_, j) => j !== i) })}><Trash2 size={15} /></button>
            </div>
          ))}
          <button className="btn ghost sm" onClick={() => setD({ dates: [...draft.dates, { label: '', date: '' }] })}><Plus size={15} /> {t('cust.addDate')}</button>
          <textarea rows="2" maxLength={500} placeholder={t('cust.notesPh')} value={draft.notes} onChange={(e) => setD({ notes: e.target.value })} />
          {err && <p className="small error-text">{err}</p>}
          <div className="row gap">
            <button className="btn" onClick={save}><Save size={18} /> {t('common.save')}</button>
            <button className="btn ghost" onClick={() => setDraft(null)}><X size={18} /> {t('rec.cancel')}</button>
          </div>
        </div>
      ) : (
        <div className="row gap">
          <button className="btn big" onClick={() => setDraft(blank())}><Plus size={18} /> {t('cust.new')}</button>
          {customers.length > 3 && (
            <div className="search grow"><Search size={18} /><input value={q} placeholder={t('cust.search')} onChange={(e) => setQ(e.target.value)} /></div>
          )}
        </div>
      )}

      {customers.length === 0 && !draft && <div className="empty-state"><Users size={36} strokeWidth={1.5} /><p>{t('cust.empty')}</p></div>}

      <div className="list">
        {shown.map((c) => {
          const hist = customerOrders(c, orders);
          const spent = hist.reduce((s, o) => s + (Number(o.price) || 0), 0);
          return (
            <div key={c.id} className="card">
              <div className="row">
                <strong className="grow">{c.name}</strong>
                {hist.length > 0 && <span className="badge no-caps">{t(hist.length === 1 ? 'cust.order1' : 'cust.orders', { n: hist.length, value: fmtMoney(spent, cur) })}</span>}
              </div>
              <div className="small muted">
                {c.phone && <a href={`tel:${c.phone}`}><Phone size={13} /> {c.phone}</a>}{c.phone && c.email && ' · '}
                {c.email && <a href={`mailto:${c.email}`}><Mail size={13} /> {c.email}</a>}
              </div>
              {c.favourites?.length > 0 && <div className="chips">{c.favourites.map((id) => <span key={id} className="chip"><Heart size={13} /> {byId[id]?.name}</span>)}</div>}
              {c.dates?.length > 0 && <div className="small"><Gift size={13} /> {c.dates.map((d) => `${d.label} (${dayMonth(d.date)})`).join(' · ')}</div>}
              {c.notes && <p className="pre small">{c.notes}</p>}
              {hist.length > 0 && (
                <div className="small muted"><ClipboardList size={13} /> {hist.slice(0, 3).map((o) => `${fmtDate(o.due)} · ${t(`orderKind.${o.kind}`)}`).join(' — ')}</div>
              )}
              <div className="row gap">
                <button className="btn ghost sm" onClick={() => { setErr(''); setDraft({ ...blank(), ...c }); }}><Pencil size={16} /> {t('rec.editBtn')}</button>
                <button className="btn ghost sm danger-text" onClick={() => remove(c.id)}><Trash2 size={16} /> {t('common.delete')}</button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
