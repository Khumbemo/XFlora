import { Truck, Phone, MapPin, MessageCircle } from 'lucide-react';
import { toISODate } from '../lib/recommend.js';
import { openLink, openWhatsApp, phoneDigits, mapLink } from '../lib/native.js';
import { useT } from '../i18n/index.jsx';

// Orders tab: open orders due today, with call, WhatsApp and map buttons.
export default function Deliveries({ orders, customers = [] }) {
  const t = useT();
  const today = toISODate(new Date());
  const list = orders.filter((o) => o.status !== 'done' && o.due === today);
  if (!list.length) return null;
  return (
    <div className="card">
      <h3><Truck size={18} /> {t('del.title', { n: list.length })}</h3>
      <div className="list">
        {list.map((o) => {
          const c = customers.find((x) => x.id === o.customerId || x.name.toLowerCase() === o.customer.toLowerCase());
          const phone = phoneDigits(o.contact) ? o.contact : c?.phone || '';
          return (
            <div key={o.id} className="delivery">
              <b>{o.customer}</b> <span className="badge">{t(`orderKind.${o.kind}`)}</span>
              {o.address && <div className="small muted">{o.address}</div>}
              <div className="row gap-sm wrap">
                {phoneDigits(phone) && <a className="btn ghost sm" href={`tel:${phone.replace(/[^\d+]/g, '')}`}><Phone size={15} /> {t('del.call')}</a>}
                {phoneDigits(phone) && <button className="btn ghost sm" onClick={() => openWhatsApp(phone, '')}><MessageCircle size={15} /> {t('quote.whatsapp')}</button>}
                {o.address && <button className="btn ghost sm" onClick={() => openLink(mapLink(o.address))}><MapPin size={15} /> {t('del.map')}</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
