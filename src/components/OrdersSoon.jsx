import { ClipboardList, ChevronRight } from 'lucide-react';
import { upcomingOrders } from '../lib/farm.js';
import { fmtDate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

// Small card on the Calendar screen: customer orders due in the next 7 days.
export default function OrdersSoon({ orders, goTo }) {
  const t = useT();
  const soon = upcomingOrders(orders, 7);
  if (!soon.length) return null;
  return (
    <button className="card settings-link orders-soon" onClick={() => goTo('plan', 'orders')}>
      <ClipboardList size={20} />
      <span className="grow">
        <b>{t('orders.soon', { n: soon.length })}</b>
        <span className="small muted block">{soon.slice(0, 3).map((o) => `${o.customer} · ${fmtDate(o.due)}`).join(' — ')}</span>
      </span>
      <ChevronRight size={18} />
    </button>
  );
}
