import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Sprout, ScanLine, Images, NotebookPen, BookOpen, Store, Settings as SettingsIcon, CircleHelp } from 'lucide-react';
import { useStored, uid } from './lib/store.js';
import { toISODate } from './lib/recommend.js';
import { resolveTheme } from './data/themes.js';
import { I18nProvider, useT } from './i18n/index.jsx';
import Today from './components/Today.jsx';
import Identify from './components/Identify.jsx';
import Plan from './components/Plan.jsx';
import Gallery from './components/Gallery.jsx';
import Notes from './components/Notes.jsx';
import Guide from './components/Guide.jsx';
import Shop from './components/Shop.jsx';
import Settings from './components/Settings.jsx';
import Help from './components/Help.jsx';
import Logo from './components/Logo.jsx';
import Splash from './components/Splash.jsx';
import AuthScreen, { NewPasswordScreen } from './components/AuthScreen.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import { notifyDue } from './lib/reminders.js';

const TABS = [
  { id: 'today', key: 'nav.calendar', Icon: CalendarDays },
  { id: 'plan', key: 'nav.plan', Icon: Sprout },
  { id: 'shop', key: 'nav.shop', Icon: Store },
  { id: 'identify', key: 'nav.identify', Icon: ScanLine },
  { id: 'gallery', key: 'nav.gallery', Icon: Images },
  { id: 'notes', key: 'nav.notes', Icon: NotebookPen },
  { id: 'threats', key: 'nav.guide', Icon: BookOpen },
];

const DEFAULT_SETTINGS = { hemisphere: 'north', apiKey: '', farmName: '', lang: 'en', theme: 'auto', currency: 'USD', notify: false };

export default function App() {
  const [settings, setSettings] = useStored('settings', DEFAULT_SETTINGS);
  const s = { ...DEFAULT_SETTINGS, ...settings };
  return (
    <I18nProvider lang={s.lang}>
      <AuthProvider>
        <Gate settings={s} setSettings={setSettings} />
      </AuthProvider>
    </I18nProvider>
  );
}

// Opening animation → (admin log-in | sign up / log in / guest) → app.
function Gate({ settings, setSettings }) {
  const auth = useAuth();
  const [splash, setSplash] = useState(true);
  const endSplash = useCallback(() => setSplash(false), []);
  const [adminMode, setAdminMode] = useState(() => window.location.hash === '#admin');
  const theme = resolveTheme(settings.theme, settings.hemisphere, settings.customWallpaper);
  const themeStyle = { ...theme.vars, '--wallpaper': `url(${theme.wallpaper})` };
  const setLang = (lang) => setSettings((x) => ({ ...x, lang }));
  useEffect(() => {
    const onHash = () => setAdminMode(window.location.hash === '#admin');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const enterAdmin = () => { window.location.hash = 'admin'; setAdminMode(true); };
  const exitAdmin = () => { history.replaceState(null, '', window.location.pathname); setAdminMode(false); };

  let screen;
  if (!auth.ready) screen = null;
  else if (auth.recovering) screen = <div className="app" style={themeStyle}><NewPasswordScreen /></div>;
  else if (adminMode) {
    screen = auth.isAdmin
      ? <AdminPanel onExit={exitAdmin} onBack={exitAdmin} />
      : <div className="app" style={themeStyle}><AuthScreen admin lang={settings.lang} setLang={setLang} onExitAdmin={exitAdmin} /></div>;
  } else if (!auth.signedIn) {
    screen = <div className="app" style={themeStyle}><AuthScreen lang={settings.lang} setLang={setLang} onAdminMode={enterAdmin} /></div>;
  } else {
    screen = <Shell settings={settings} setSettings={setSettings} />;
  }

  return (
    <div style={adminMode ? themeStyle : undefined}>
      {screen}
      {splash && <Splash onDone={endSplash} />}
    </div>
  );
}

function Shell({ settings, setSettings }) {
  const t = useT();
  const [tab, setTab] = useState('today');
  const [sub, setSub] = useState(null);
  const [plan, setPlan] = useStored('plan', []);
  const [notes, setNotes] = useStored('notes', []);
  const [harvests, setHarvests] = useStored('harvests', []);
  const [beds, setBeds] = useStored('beds', []);
  const [stock, setStock] = useStored('stock', []);
  const [orders, setOrders] = useStored('orders', []);
  const [recipes, setRecipes] = useStored('recipes', []);
  const [customers, setCustomers] = useStored('customers', []);
  const [cooler, setCooler] = useStored('cooler', []);
  const [expenses, setExpenses] = useStored('expenses', []);
  const [quotes, setQuotes] = useStored('quotes', []);
  const [market, setMarket] = useStored('market', null);
  const theme = resolveTheme(settings.theme, settings.hemisphere, settings.customWallpaper);

  const addPlanting = (flowerId, plantDate = toISODate(new Date()), bed = '', qty = 0) =>
    setPlan((p) => [...p, { id: uid(), flowerId, plantDate, bed, qty, notes: '', status: 'planned' }]);

  const addNote = (note) =>
    setNotes((n) => [{ id: uid(), date: new Date().toISOString(), ...note }, ...n]);

  // Sowing / first-cut notifications: on open and every 30 minutes while the app runs.
  useEffect(() => {
    if (!settings.notify) return undefined;
    notifyDue(plan, t);
    const id = setInterval(() => notifyDue(plan, t), 30 * 60 * 1000);
    return () => clearInterval(id);
  }, [plan, settings.notify, t]);

  const go = (id, view = null) => { setTab(id); setSub(view); window.scrollTo(0, 0); };
  const shared = { settings, setSettings, harvests, setHarvests, beds, setBeds, stock, setStock, orders, setOrders, recipes, setRecipes, customers, setCustomers, cooler, setCooler, expenses, setExpenses, quotes, setQuotes, market, setMarket, plan, setPlan, notes, setNotes, addPlanting, addNote, goTo: go, theme };

  return (
    <div className="app" style={{ ...theme.vars, '--wallpaper': `url(${theme.wallpaper})` }}>
      <header className="topbar">
        <button className="brand" onClick={() => go('today')}>
          <Logo size={30} />
          <span>XFlora</span>
          {settings.farmName && <small>· {settings.farmName}</small>}
        </button>
        <div className="row gap-sm">
          <button className="icon-btn boxed" aria-label={t('help.title')} onClick={() => go('help')}>
            <CircleHelp size={20} strokeWidth={1.8} />
          </button>
          <button className="icon-btn boxed" aria-label={t('common.settings')} onClick={() => go('settings')}>
            <SettingsIcon size={20} strokeWidth={1.8} />
          </button>
        </div>
      </header>

      <main className="content">
        {tab === 'today' && <Today {...shared} />}
        {tab === 'identify' && <Identify {...shared} />}
        {tab === 'plan' && <Plan key={sub || 'plan'} initialView={sub} {...shared} />}
        {tab === 'shop' && <Shop key={sub || 'shop'} initialView={sub} {...shared} />}
        {tab === 'gallery' && <Gallery {...shared} />}
        {tab === 'notes' && <Notes {...shared} />}
        {tab === 'threats' && <Guide key={sub || 'guide'} initialView={sub} {...shared} />}
        {tab === 'help' && <Help goTo={go} />}
        {tab === 'settings' && (
          <Settings settings={settings} setSettings={setSettings} plan={plan} notes={notes} harvests={harvests} setHarvests={setHarvests}
            beds={beds} setBeds={setBeds} stock={stock} setStock={setStock} orders={orders} setOrders={setOrders} recipes={recipes} setRecipes={setRecipes}
            customers={customers} setCustomers={setCustomers} cooler={cooler} setCooler={setCooler} expenses={expenses} setExpenses={setExpenses} quotes={quotes} setQuotes={setQuotes}
            setPlan={setPlan} setNotes={setNotes} theme={theme} goTo={go} />
        )}
      </main>

      <nav className="tabbar">
        {TABS.map(({ id, key, Icon }) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => go(id)}>
            <span className="tab-icon"><Icon size={21} strokeWidth={1.8} /></span>
            <span className="tab-label">{t(key)}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
