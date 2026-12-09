import { useState } from 'react';
import { ClipboardList, BookHeart, Users, FileText, Refrigerator, ShoppingBasket, Wallet, Calculator } from 'lucide-react';
import Orders from './Orders.jsx';
import Recipes from './Recipes.jsx';
import Customers from './Customers.jsx';
import Quotes from './Quotes.jsx';
import Cooler from './Cooler.jsx';
import Market from './Market.jsx';
import Expenses from './Expenses.jsx';
import Pricing from './Pricing.jsx';
import { useT } from '../i18n/index.jsx';

const VIEWS = [
  { id: 'orders', key: 'orders.tab', Icon: ClipboardList },
  { id: 'recipes', key: 'rec.tab', Icon: BookHeart },
  { id: 'customers', key: 'cust.tab', Icon: Users },
  { id: 'quotes', key: 'quote.tab', Icon: FileText },
  { id: 'cooler', key: 'cool.tab', Icon: Refrigerator },
  { id: 'market', key: 'mkt.tab', Icon: ShoppingBasket },
  { id: 'expenses', key: 'exp.tab', Icon: Wallet },
  { id: 'pricing', key: 'price.tab', Icon: Calculator },
];

// The Shop tab: everything about selling flowers.
export default function Shop(props) {
  const t = useT();
  const { initialView } = props;
  const [view, setView] = useState(VIEWS.some((v) => v.id === initialView) ? initialView : 'orders');
  const go = (v) => { setView(v); window.scrollTo(0, 0); };

  return (
    <div className="stack">
      <div className="hero-band slim no-print">
        <div className="eyebrow">{t('shop.eyebrow')}</div>
        <h1>{t('shop.title')}</h1>
        <p>{t('shop.sub')}</p>
      </div>
      <div className="seg scroll no-print" role="tablist">
        {VIEWS.map(({ id, key, Icon }) => (
          <button key={id} role="tab" aria-selected={view === id} className={view === id ? 'on' : ''} onClick={() => go(id)}><Icon size={17} /> {t(key)}</button>
        ))}
      </div>
      {view === 'orders' && <Orders {...props} />}
      {view === 'recipes' && <Recipes {...props} />}
      {view === 'customers' && <Customers {...props} openView={go} />}
      {view === 'quotes' && <Quotes {...props} />}
      {view === 'cooler' && <Cooler {...props} />}
      {view === 'market' && <Market {...props} />}
      {view === 'expenses' && <Expenses {...props} />}
      {view === 'pricing' && <Pricing {...props} />}
    </div>
  );
}
