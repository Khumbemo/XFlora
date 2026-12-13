import { useState } from 'react';
import { Plus, Trash2, FileText, Printer, Pencil, Save, X, Copy, Check, MessageCircle } from 'lucide-react';
import { nextNumber, quoteTotals, linesFromOrder, awaitingPayment } from '../lib/shop.js';
import { fmtMoney } from '../lib/harvest.js';
import { fmtDate, toISODate, addDays } from '../lib/recommend.js';
import { uid } from '../lib/store.js';
import Logo from './Logo.jsx';
import { printPage, openWhatsApp } from '../lib/native.js';
import { useT } from '../i18n/index.jsx';

const blank = (quotes, kind = 'quote') => ({
  id: null, kind, number: nextNumber(quotes, kind), date: toISODate(new Date()), validUntil: toISODate(addDays(new Date(), 30)),
  customer: '', contact: '', event: '', lines: [{ text: '', qty: 1, price: 0 }], taxPct: '0', depositPct: '30', notes: '', status: 'draft',
});

// Quotes and invoices for weddings and events. Print or save as PDF from the browser.
export default function Quotes({ quotes, setQuotes, orders, setOrders, recipes, customers, settings, setSettings }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const [draft, setDraft] = useState(null);
  const [printing, setPrinting] = useState(null);
  const [fromOrder, setFromOrder] = useState('');
  const setD = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const setLine = (i, patch) => setDraft((d) => ({ ...d, lines: d.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));
  const openOrders = orders.filter((o) => o.status !== 'done');

  function startFromOrder() {
    const o = orders.find((x) => x.id === fromOrder);
    if (!o) return;
    const c = customers.find((x) => x.id === o.customerId || x.name.toLowerCase() === o.customer.toLowerCase());
    setDraft({
      ...blank(quotes), customer: o.customer, contact: o.contact || c?.phone || c?.email || '', orderId: o.id,
      event: `${t(`orderKind.${o.kind}`)} · ${fmtDate(o.due)}`,
      lines: linesFromOrder(o, recipes).map((l) => ({ ...l, text: l.text === o.kind ? t(`orderKind.${o.kind}`) : l.text })),
    });
  }

  function save() {
    const q = {
      ...draft, id: draft.id || uid(),
      lines: draft.lines.filter((l) => l.text.trim() || Number(l.price) > 0)
        .map((l) => ({ text: l.text.trim(), qty: Math.max(0, Number(l.qty) || 0), price: Math.max(0, Number(l.price) || 0) })),
      taxPct: Math.max(0, Number(draft.taxPct) || 0), depositPct: Math.min(100, Math.max(0, Number(draft.depositPct) || 0)),
    };
    setQuotes((all) => (draft.id ? all.map((x) => (x.id === draft.id ? q : x)) : [q, ...all]));
    setDraft(null);
  }

  // Turn an accepted quote into an invoice (new number, keeps the lines).
  const toInvoice = (q) => setQuotes((all) => [{ ...q, id: uid(), kind: 'invoice', number: nextNumber(all, 'invoice'), date: toISODate(new Date()), status: 'sent', fromQuote: q.number }, ...all.map((x) => (x.id === q.id ? { ...x, status: 'accepted' } : x))]);
  const setDeposit = (id, paid) => setQuotes((all) => all.map((x) => (x.id === id ? { ...x, depositPaid: paid, depositDate: paid ? toISODate(new Date()) : '' } : x)));
  const setStatus = (id, status) => setQuotes((all) => all.map((x) => (x.id === id ? { ...x, status } : x)));
  function markPaid(q) {
    setStatus(q.id, 'paid');
    // An invoice made from an order marks that order paid too, so the money counts once, in Orders.
    if (q.orderId) setOrders((all) => all.map((o) => (o.id === q.orderId && !o.paid ? { ...o, paid: true, paidDate: toISODate(new Date()) } : o)));
  }
  const remove = (id) => { if (window.confirm(t('quote.confirmDelete'))) setQuotes((all) => all.filter((x) => x.id !== id)); };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // The quote as a WhatsApp message, to the customer's number when the contact holds one.
  function whatsapp(q) {
    const tot = quoteTotals(q);
    const text = [
      `${t(q.kind === 'invoice' ? 'quote.invoice' : 'quote.quote')} ${q.number}${settings.farmName ? ` · ${settings.farmName}` : ''}`,
      q.event,
      '',
      ...q.lines.map((l) => `${l.text} × ${l.qty} = ${fmtMoney(l.qty * l.price, cur)}`),
      '',
      tot.tax > 0 ? `${t('quote.taxLine', { pct: q.taxPct })}: ${fmtMoney(tot.tax, cur)}` : null,
      `${t('quote.total')}: ${fmtMoney(tot.total, cur)}`,
      tot.deposit > 0 ? cap(t('quote.depositAmt', { value: fmtMoney(tot.deposit, cur) })) : null,
      q.kind === 'quote' && q.validUntil ? `${t('quote.validUntil')}: ${fmtDate(q.validUntil)}` : null,
      q.notes ? `\n${q.notes}` : null,
    ].filter((x) => x != null).join('\n');
    openWhatsApp(q.contact, text);
  }

  function print(q) {
    setPrinting(q);
    document.body.classList.add('printing-doc');
    setTimeout(async () => {
      await printPage();
      document.body.classList.remove('printing-doc');
      setPrinting(null);
    }, 50);
  }

  const live = draft && quoteTotals(draft);

  return (
    <>
      <div className="card no-print">
        <details className="more"><summary>{t('quote.business')}</summary>
        <div className="form">
          <label>{t('settings.farmName')}<input maxLength={80} value={settings.farmName} onChange={(e) => setSettings((s) => ({ ...s, farmName: e.target.value }))} /></label>
          <label>{t('quote.details')}<textarea rows="2" maxLength={300} placeholder={t('quote.detailsPh')} value={settings.businessDetails || ''}
            onChange={(e) => setSettings((s) => ({ ...s, businessDetails: e.target.value }))} /></label>
        </div>
        </details>
      </div>

      {draft ? (
        <div className="card no-print">
          <h3>{t(draft.kind === 'invoice' ? 'quote.invoice' : 'quote.quote')} {draft.number}</h3>
          <div className="form">
            <label>{t('quote.type')}
              <select value={draft.kind} onChange={(e) => setD({ kind: e.target.value, number: draft.id ? draft.number : nextNumber(quotes, e.target.value) })}>
                <option value="quote">{t('quote.quote')}</option><option value="invoice">{t('quote.invoice')}</option>
              </select>
            </label>
            <label>{t('orders.customer')}<input maxLength={80} list="customer-names" value={draft.customer} onChange={(e) => setD({ customer: e.target.value })} /></label>
            <label>{t('gallery.contact')}<input maxLength={120} value={draft.contact} onChange={(e) => setD({ contact: e.target.value })} /></label>
            <label>{t('quote.event')}<input maxLength={120} value={draft.event} placeholder={t('quote.eventPh')} onChange={(e) => setD({ event: e.target.value })} /></label>
            <label>{t('h.date')}<input type="date" value={draft.date} onChange={(e) => setD({ date: e.target.value })} /></label>
            {draft.kind === 'quote' && <label>{t('quote.validUntil')}<input type="date" value={draft.validUntil} onChange={(e) => setD({ validUntil: e.target.value })} /></label>}
          </div>
          <datalist id="customer-names">{customers.map((c) => <option key={c.id} value={c.name} />)}</datalist>
          <div className="rec-items">
            {draft.lines.map((l, i) => (
              <div key={i} className="quote-line">
                <input maxLength={120} placeholder={t('quote.linePh')} value={l.text} onChange={(e) => setLine(i, { text: e.target.value })} />
                <input type="number" min="0" inputMode="decimal" aria-label={t('rec.howMany')} value={l.qty} onChange={(e) => setLine(i, { qty: e.target.value })} />
                <input type="number" min="0" step="0.01" inputMode="decimal" aria-label={t('quote.unitPrice')} value={l.price} onChange={(e) => setLine(i, { price: e.target.value })} />
                <button className="icon-btn" aria-label={t('common.delete')} onClick={() => setD({ lines: draft.lines.filter((_, j) => j !== i) })}><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
          <div className="row gap-sm wrap">
            <button className="btn ghost sm" onClick={() => setD({ lines: [...draft.lines, { text: '', qty: 1, price: 0 }] })}><Plus size={15} /> {t('quote.addLine')}</button>
            <button className="btn ghost sm" onClick={() => setD({ lines: [...draft.lines, { text: t('quote.delivery'), qty: 1, price: 0 }] })}><Plus size={15} /> {t('quote.delivery')}</button>
            <button className="btn ghost sm" onClick={() => setD({ lines: [...draft.lines, { text: t('quote.setup'), qty: 1, price: 0 }] })}><Plus size={15} /> {t('quote.setup')}</button>
          </div>
          <div className="form">
            <label>{t('quote.tax')}<input type="number" min="0" step="0.1" inputMode="decimal" value={draft.taxPct} onChange={(e) => setD({ taxPct: e.target.value })} /></label>
            <label>{t('quote.deposit')}<input type="number" min="0" max="100" inputMode="numeric" value={draft.depositPct} onChange={(e) => setD({ depositPct: e.target.value })} /></label>
          </div>
          <textarea rows="2" maxLength={600} placeholder={t('quote.notesPh')} value={draft.notes} onChange={(e) => setD({ notes: e.target.value })} />
          <p className="small"><b>{t('quote.total')}: {fmtMoney(live.total, cur)}</b> · {t('quote.depositAmt', { value: fmtMoney(live.deposit, cur) })}</p>
          <div className="row gap">
            <button className="btn" onClick={save}><Save size={18} /> {t('common.save')}</button>
            <button className="btn ghost" onClick={() => setDraft(null)}><X size={18} /> {t('rec.cancel')}</button>
          </div>
        </div>
      ) : (
        <div className="card no-print">
          <div className="row gap wrap">
            <button className="btn" onClick={() => setDraft(blank(quotes))}><Plus size={18} /> {t('quote.newQuote')}</button>
            <button className="btn ghost" onClick={() => setDraft(blank(quotes, 'invoice'))}><Plus size={18} /> {t('quote.newInvoice')}</button>
          </div>
          {openOrders.length > 0 && (
            <div className="row gap-sm">
              <select className="grow" value={fromOrder} aria-label={t('quote.fromOrder')} onChange={(e) => setFromOrder(e.target.value)}>
                <option value="">{t('quote.fromOrder')}</option>
                {openOrders.map((o) => <option key={o.id} value={o.id}>{o.customer} · {fmtDate(o.due)}</option>)}
              </select>
              <button className="btn ghost sm" disabled={!fromOrder} onClick={startFromOrder}><Copy size={15} /> {t('quote.use')}</button>
            </div>
          )}
        </div>
      )}

      {quotes.length === 0 && !draft && <div className="empty-state no-print"><FileText size={36} strokeWidth={1.5} /><p>{t('quote.empty')}</p></div>}

      <div className="list no-print">
        {quotes.map((q) => {
          const tot = quoteTotals(q);
          return (
            <div key={q.id} className="card">
              <div className="row">
                <div className="grow">
                  <strong>{q.number}</strong> <span className="badge">{t(q.kind === 'invoice' ? 'quote.invoice' : 'quote.quote')}</span>{' '}
                  <span className={`badge ${q.status === 'paid' || q.status === 'accepted' ? '' : 'no-caps'}`}>{t(`qstatus.${q.status}`)}</span>
                  <div className="muted small">{q.customer || '–'} · {fmtDate(q.date)}{q.event && ` · ${q.event}`}</div>
                </div>
                <span className="score">{fmtMoney(tot.total, cur)}</span>
              </div>
              {tot.deposit > 0 && awaitingPayment(q) && (
                <div className="small">
                  {q.depositPaid
                    ? <><b>{t('dep.balance', { value: fmtMoney(tot.balance, cur) })}</b> <span className="muted">· {t('dep.paidOn', { value: fmtMoney(tot.deposit, cur), date: fmtDate(q.depositDate) })}</span></>
                    : <span className="muted">{t('quote.depositAmt', { value: fmtMoney(tot.deposit, cur) })}</span>}
                </div>
              )}
              <div className="row gap-sm wrap">
                <button className="btn ghost sm" onClick={() => print(q)}><Printer size={15} /> {t('quote.print')}</button>
                <button className="btn ghost sm" onClick={() => whatsapp(q)}><MessageCircle size={15} /> {t('quote.whatsapp')}</button>
                <button className="btn ghost sm" onClick={() => setDraft({ ...q, taxPct: String(q.taxPct), depositPct: String(q.depositPct) })}><Pencil size={15} /> {t('rec.editBtn')}</button>
                {q.kind === 'quote' && q.status !== 'accepted' && <button className="btn ghost sm" onClick={() => toInvoice(q)}><Check size={15} /> {t('quote.accept')}</button>}
                {q.kind === 'quote' && q.status === 'draft' && <button className="btn ghost sm" onClick={() => setStatus(q.id, 'sent')}>{t('quote.markSent')}</button>}
                {tot.deposit > 0 && awaitingPayment(q) && (q.depositPaid
                  ? <button className="btn ghost sm" onClick={() => setDeposit(q.id, false)}>{t('dep.undo')}</button>
                  : <button className="btn ghost sm" onClick={() => setDeposit(q.id, true)}><Check size={15} /> {t('dep.received')}</button>)}
                {q.kind === 'invoice' && q.status !== 'paid' && <button className="btn ghost sm" onClick={() => markPaid(q)}><Check size={15} /> {t('quote.markPaid')}</button>}
                <button className="btn ghost sm danger-text" onClick={() => remove(q.id)}><Trash2 size={15} /> {t('common.delete')}</button>
              </div>
            </div>
          );
        })}
      </div>

      {printing && <PrintDoc q={printing} settings={settings} />}
    </>
  );
}

// The printable quote or invoice (only visible when printing).
function PrintDoc({ q, settings }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const tot = quoteTotals(q);
  return (
    <div className="print-doc">
      <header>
        <div className="row gap"><Logo size={48} /><div><h2>{settings.farmName || 'XFlora'}</h2><p className="pre">{settings.businessDetails}</p></div></div>
        <div className="doc-meta">
          <h1>{t(q.kind === 'invoice' ? 'quote.invoice' : 'quote.quote')}</h1>
          <p>{q.number}<br />{t('h.date')}: {fmtDate(q.date)}{q.kind === 'quote' && q.validUntil && <><br />{t('quote.validUntil')}: {fmtDate(q.validUntil)}</>}</p>
        </div>
      </header>
      <section><b>{t('quote.billTo')}</b><p className="pre">{q.customer}{q.contact && `\n${q.contact}`}</p>{q.event && <p>{q.event}</p>}</section>
      <table>
        <thead><tr><th>{t('quote.item')}</th><th>{t('rec.howMany')}</th><th>{t('quote.unitPrice')}</th><th>{t('quote.amount')}</th></tr></thead>
        <tbody>{q.lines.map((l, i) => <tr key={i}><td>{l.text}</td><td>{l.qty}</td><td>{fmtMoney(l.price, cur)}</td><td>{fmtMoney(l.qty * l.price, cur)}</td></tr>)}</tbody>
        <tfoot>
          <tr><td colSpan="3">{t('quote.subtotal')}</td><td>{fmtMoney(tot.subtotal, cur)}</td></tr>
          {tot.tax > 0 && <tr><td colSpan="3">{t('quote.taxLine', { pct: q.taxPct })}</td><td>{fmtMoney(tot.tax, cur)}</td></tr>}
          <tr className="grand"><td colSpan="3">{t('quote.total')}</td><td>{fmtMoney(tot.total, cur)}</td></tr>
          {tot.deposit > 0 && <tr><td colSpan="3">{t('quote.depositLine', { pct: q.depositPct })}</td><td>{fmtMoney(tot.deposit, cur)}</td></tr>}
          {tot.deposit > 0 && <tr><td colSpan="3">{t('quote.balance')}</td><td>{fmtMoney(tot.balance, cur)}</td></tr>}
        </tfoot>
      </table>
      {q.notes && <p className="pre">{q.notes}</p>}
      <p className="thanks">{t('quote.thanks')}</p>
    </div>
  );
}
