import { useMemo, useState } from 'react';
import { Plus, Trash2, ClipboardList, Check, RotateCcw, Flower2, LayoutGrid, Coins, Undo2, Refrigerator, MapPin } from 'lucide-react';
import StemsNeeded from './StemsNeeded.jsx';
import Deliveries from './Deliveries.jsx';
import { takeOrderStems } from '../lib/shop.js';
import { openLink, mapLink } from '../lib/native.js';
import { bloomOn } from '../lib/farm.js';
import { addDays, fmtDate, toISODate } from '../lib/recommend.js';
import { fmtMoney } from '../lib/harvest.js';
import { uid } from '../lib/store.js';
import { orderNeeds, recipeCost } from '../lib/forecast.js';
import { byId } from '../data/flowers.js';
import { useT } from '../i18n/index.jsx';

export const ORDER_KINDS = ['wedding', 'event', 'bouquet', 'subscription', 'market', 'wholesale', 'other'];

const blank = () => ({ customer: '', due: toISODate(addDays(new Date(), 14)), kind: 'bouquet', stems: '', price: '', contact: '', address: '', notes: '', recipeId: '', qty: '1' });

// Customer orders, each showing what will be in bloom on its due date.
export default function Orders({ orders, setOrders, plan, settings, recipes = [], customers = [], cooler = [], setCooler }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const [form, setForm] = useState(blank);
  const [err, setErr] = useState('');
  const [showDone, setShowDone] = useState(false);
  const today = toISODate(new Date());

  const list = useMemo(() => orders
    .filter((o) => showDone || o.status !== 'done')
    .sort((a, b) => a.due.localeCompare(b.due)), [orders, showDone]);
  const open = orders.filter((o) => o.status !== 'done');
  const openValue = open.reduce((s, o) => s + (Number(o.price) || 0), 0);

  function add(e) {
    e.preventDefault();
    if (!form.customer.trim()) { setErr(t('orders.needCustomer')); return; }
    setErr('');
    const recipe = recipes.find((r) => r.id === form.recipeId);
    const qty = Math.max(1, Math.round(Number(form.qty) || 1));
    const suggested = recipe ? Math.round(recipeCost(recipe).price * qty * 100) / 100 : 0;
    const stemsFromRecipe = recipe ? recipe.items.reduce((s, it) => s + it.stems, 0) * qty : 0;
    setOrders((o) => [...o, {
      id: uid(), customer: form.customer.trim(), customerId: customers.find((c) => c.name.toLowerCase() === form.customer.trim().toLowerCase())?.id || '', due: form.due, kind: form.kind,
      stems: Math.max(0, Math.round(Number(form.stems) || 0)) || stemsFromRecipe, price: Math.max(0, Number(form.price) || 0) || suggested,
      recipeId: recipe ? recipe.id : '', qty: recipe ? qty : 0,
      contact: form.contact.trim(), address: form.address.trim(), notes: form.notes.trim(), status: 'open',
    }]);
    setForm(blank());
  }
  const update = (id, patch) => setOrders((o) => o.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id) => setOrders((o) => o.filter((x) => x.id !== id));
  // Done: the recipe's stems leave the cooler. Reopened: they go back with their cut dates.
  function finish(o) {
    const { cooler: next, taken } = takeOrderStems(cooler, orderNeeds(o, recipes));
    if (taken.length) setCooler(next);
    update(o.id, { status: 'done', coolerTaken: taken });
  }
  function reopen(o) {
    if (o.coolerTaken?.length) setCooler((c) => [...c, ...o.coolerTaken.map((b) => ({ id: uid(), ...b }))]);
    update(o.id, { status: 'open', coolerTaken: [] });
  }
  const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });

  return (
    <>
      <form className="card" onSubmit={add}>
        <h3>{t('orders.add')}</h3>
        <div className="form">
          <label>{t('orders.customer')} *<input maxLength={80} list="order-customers" {...field('customer')} /></label>
          <datalist id="order-customers">{customers.map((c) => <option key={c.id} value={c.name} />)}</datalist>
          <label>{t('orders.due')}<input type="date" required {...field('due')} /></label>
          <label>{t('orders.kind')}
            <select {...field('kind')}>{ORDER_KINDS.map((k) => <option key={k} value={k}>{t(`orderKind.${k}`)}</option>)}</select>
          </label>
          <label>{t('orders.price', { cur })}<input type="number" min="0" step="0.01" inputMode="decimal" {...field('price')} /></label>
        </div>
        <details className="more"><summary>{t('common.more')}</summary>
        <div className="form">
          <label>{t('orders.stems')}<input type="number" min="0" inputMode="numeric" {...field('stems')} /></label>
          <label>{t('gallery.contact')}<input maxLength={80} {...field('contact')} /></label>
          <label>{t('orders.address')}<input maxLength={200} {...field('address')} /></label>
          {recipes.length > 0 && (<>
            <label>{t('rec.recipe')}
              <select {...field('recipeId')}>
                <option value="">{t('rec.none')}</option>
                {recipes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
            {form.recipeId && <label>{t('rec.howMany')}<input type="number" min="1" inputMode="numeric" {...field('qty')} /></label>}
          </>)}
        </div>
        <textarea rows="2" maxLength={500} placeholder={t('orders.notesPh')} {...field('notes')} />
        </details>
        {err && <p className="small error-text">{err}</p>}
        <button className="btn"><Plus size={18} /> {t('common.add')}</button>
      </form>

      <Deliveries orders={orders} customers={customers} />
      <StemsNeeded orders={orders} recipes={recipes} cooler={cooler} plan={plan} settings={settings} />

      <div className="row">
        <h3 className="grow strong-on-photo">{t('orders.open', { n: open.length, value: fmtMoney(openValue, cur) })}</h3>
        <label className="small check"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> {t('orders.showDone')}</label>
      </div>

      {list.length === 0 && <div className="empty-state"><ClipboardList size={36} strokeWidth={1.5} /><p>{t('orders.empty')}</p></div>}

      <div className="list">
        {list.map((o) => {
          const late = o.status !== 'done' && o.due < today;
          const { fromBeds, inSeason } = bloomOn(o.due, plan, settings.hemisphere);
          return (
            <div key={o.id} className={`card ${o.status === 'done' ? 'faded' : ''} ${late ? 'danger' : ''}`}>
              <div className="row">
                <div className="grow">
                  <strong>{o.customer}</strong> <span className="badge">{t(`orderKind.${o.kind}`)}</span>
                  {o.paid && <> <span className="badge">{t('orders.paid')}</span></>}
                  <div className="muted small">
                    {late ? t('orders.late', { date: fmtDate(o.due) }) : t('orders.dueOn', { date: fmtDate(o.due) })}
                    {o.stems > 0 && <> · {t('orders.stemsN', { n: o.stems })}</>}
                    {o.price > 0 && <> · {fmtMoney(o.price, cur)}</>}
                    {o.contact && <> · {o.contact}</>}
                  </div>
                </div>
              </div>
              {o.address && <button className="link small" onClick={() => openLink(mapLink(o.address))}><MapPin size={13} /> {o.address}</button>}
              {o.notes && <p className="pre small">{o.notes}</p>}
              {o.coolerTaken?.length > 0 && <div className="small muted"><Refrigerator size={13} /> {t('orders.fromCooler', { n: o.coolerTaken.reduce((s, b) => s + b.stems, 0) })}</div>}
              {o.recipeId && recipes.some((r) => r.id === o.recipeId) && (
                <div className="small">
                  <b>{t('rec.orderLine', { n: o.qty, name: recipes.find((r) => r.id === o.recipeId).name })}</b>{' '}
                  <span className="muted">{Object.entries(orderNeeds(o, recipes)).map(([id, n]) => `${n} ${byId[id]?.name}`).join(', ')}</span>
                </div>
              )}
              {o.status !== 'done' && (
                <div className="small">
                  <b>{t('orders.inBloom')}</b>
                  {fromBeds.length > 0 && (
                    <div className="chips">
                      {fromBeds.map((x, i) => <span key={x.flower.id + i} className="chip green"><LayoutGrid size={13} /> {x.flower.name}{x.bed && ` · ${x.bed}`}</span>)}
                    </div>
                  )}
                  <div className="chips">
                    {inSeason.slice(0, 4).map((f) => <span key={f.id} className="chip"><Flower2 size={13} /> {f.name}</span>)}
                    {fromBeds.length === 0 && inSeason.length === 0 && <span className="muted">{t('today.fewFlowers')}</span>}
                  </div>
                </div>
              )}
              <div className="row gap">
                {o.status === 'done'
                  ? <button className="btn ghost sm" onClick={() => reopen(o)}><RotateCcw size={16} /> {t('orders.reopen')}</button>
                  : <button className="btn ghost sm" onClick={() => finish(o)}><Check size={16} /> {t('orders.markDone')}</button>}
                {o.price > 0 && (o.paid
                  ? <button className="btn ghost sm" onClick={() => update(o.id, { paid: false, paidDate: '' })}><Undo2 size={16} /> {t('orders.unpaid')}</button>
                  : <button className="btn ghost sm" onClick={() => update(o.id, { paid: true, paidDate: today })}><Coins size={16} /> {t('orders.markPaid')}</button>)}
                <button className="btn ghost sm danger-text" onClick={() => remove(o.id)}><Trash2 size={16} /> {t('common.delete')}</button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
