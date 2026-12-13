import { ClipboardList, ChevronRight, Gift, Coins } from 'lucide-react';
import { upcomingOrders } from '../lib/farm.js';
import { upcomingDates, balancesDue } from '../lib/shop.js';
import { fmtMoney } from '../lib/harvest.js';
import { fmtDate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

// Small card on the Calendar screen: customer orders due in the next 7 days.
export default function OrdersSoon({ orders, customers = [], quotes = [], settings = {}, goTo }) {
  const t = useT();
  const soon = upcomingOrders(orders, 7);
  const dates = upcomingDates(customers, 7);
  const balances = balancesDue(quotes, orders, 7);
  if (!soon.length && !dates.length && !balances.length) return null;
  return (
    <>
    {balances.length > 0 && (
      <button className="card settings-link orders-soon" onClick={() => goTo('shop', 'quotes')}>
        <Coins size={20} />
        <span className="grow">
          <b>{t('dep.soon', { n: balances.length })}</b>
          <span className="small muted block">{balances.slice(0, 3).map((b) => t('dep.soonLine', { name: b.order.customer, value: fmtMoney(b.balance, settings.currency || 'USD'), date: fmtDate(b.order.due) })).join(' — ')}</span>
        </span>
        <ChevronRight size={18} />
      </button>
    )}
    {dates.length > 0 && (
      <button className="card settings-link orders-soon" onClick={() => goTo('shop', 'customers')}>
        <Gift size={20} />
        <span className="grow">
          <b>{t('cust.soonShort', { n: dates.length })}</b>
          <span className="small muted block">{dates.slice(0, 3).map((d) => `${d.customer.name} · ${d.label} · ${fmtDate(d.date)}`).join(' — ')}</span>
        </span>
        <ChevronRight size={18} />
      </button>
    )}
    {soon.length > 0 && (
    <button className="card settings-link orders-soon" onClick={() => goTo('shop', 'orders')}>
      <ClipboardList size={20} />
      <span className="grow">
        <b>{t('orders.soon', { n: soon.length })}</b>
        <span className="small muted block">{soon.slice(0, 3).map((o) => `${o.customer} · ${fmtDate(o.due)}`).join(' — ')}</span>
      </span>
      <ChevronRight size={18} />
    </button>
    )}
    </>
  );
}
