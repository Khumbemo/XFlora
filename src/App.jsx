import { lazy, Suspense, useCallback, useEffect, useMemo, useLayoutEffect, useRef, useState } from 'react';
import { CalendarDays, ScanLine, Images, BookOpen, Store, Settings as SettingsIcon, CircleHelp } from 'lucide-react';
import { useStored, uid } from './lib/store.js';
import { applyClimate } from './data/climate.js';
import { toISODate } from './lib/recommend.js';
import { resolveTheme } from './data/themes.js';
import { I18nProvider, useT, useLang } from './i18n/index.jsx';
import Today from './components/Today.jsx';
import Logo from './components/Logo.jsx';
import Splash from './components/Splash.jsx';
import AuthScreen, { NewPasswordScreen } from './components/AuthScreen.jsx';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import { notifyDue } from './lib/reminders.js';
import { useSwipe, useBack } from './lib/swipe.js';

// These screens are separate files, so the app opens sooner; they load quietly once it is open.
const screens = {
  Identify: () => import('./components/Identify.jsx'),
  Gallery: () => import('./components/Gallery.jsx'),
  Guide: () => import('./components/Guide.jsx'),
  Shop: () => import('./components/Shop.jsx'),
  Settings: () => import('./components/Settings.jsx'),
  Help: () => import('./components/Help.jsx'),
  AdminPanel: () => import('./components/AdminPanel.jsx'),
};
const Identify = lazy(screens.Identify);
const Gallery = lazy(screens.Gallery);
const Guide = lazy(screens.Guide);
const Shop = lazy(screens.Shop);
const Settings = lazy(screens.Settings);
const Help = lazy(screens.Help);
const AdminPanel = lazy(screens.AdminPanel);

const TABS = [
  { id: 'today', key: 'nav.calendar', Icon: CalendarDays },
  { id: 'shop', key: 'nav.shop', Icon: Store },
  { id: 'identify', key: 'nav.identify', Icon: ScanLine },
  { id: 'gallery', key: 'nav.gallery', Icon: Images },
  { id: 'threats', key: 'nav.guide', Icon: BookOpen },
];

const DEFAULT_SETTINGS = { hemisphere: 'north', climate: 'temperate', apiKey: '', farmName: '', lang: 'en', theme: 'auto', currency: 'USD', notify: false };

export default function App() {
  const [settings, setSettings] = useStored('settings', DEFAULT_SETTINGS);
  const s = { ...DEFAULT_SETTINGS, ...settings };
  applyClimate(s.climate, s.highland);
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
  const [mounted, setMounted] = useState(false);
  const showApp = useCallback(() => setMounted(true), []);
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
  if (!mounted || !auth.ready) screen = null;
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
      <Suspense fallback={null}>{screen}</Suspense>
      {splash && <Splash onReady={showApp} onDone={endSplash} />}
    </div>
  );
}

function Shell({ settings, setSettings }) {
  const t = useT();
  const lang = useLang();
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
  const theme = useMemo(() => resolveTheme(settings.theme, settings.hemisphere, settings.customWallpaper), [settings.theme, settings.hemisphere, settings.customWallpaper]);

  useEffect(() => {
    const load = () => Object.values(screens).forEach((get) => get().catch(() => {}));
    if (!window.requestIdleCallback) { const id = setTimeout(load, 1500); return () => clearTimeout(id); }
    const id = window.requestIdleCallback(load, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }, []);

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

  const mainRef = useRef(null);
  const slide = useRef(0);
  const [toast, setToast] = useState('');
  // Planning and notes live inside the Calendar tab.
  const go = (id, view = null) => {
    if (id === 'notes') { setTab('today'); setSub({ plan: 'notes' }); return; }
    if (id === 'plan') { setTab('today'); setSub({ plan: view || 'plantings' }); return; }
    setTab(id); setSub(view); window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Next or previous tab, going round at the ends.
  const step = (dir) => {
    const at = TABS.findIndex((x) => x.id === tab);
    slide.current = dir;
    go(at < 0 ? 'today' : TABS[(at + dir + TABS.length) % TABS.length].id);
  };
  useLayoutEffect(() => {
    const dir = slide.current;
    slide.current = 0;
    if (!dir || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    mainRef.current.animate([{ transform: `translate3d(${dir * 40}%,0,0)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }, [tab]);
  useSwipe(mainRef, step);

  // Back swipe: the next or previous tab. Back button: the Calendar, then press twice to leave.
  const leaveAt = useRef(0);
  useBack((edge) => {
    if (edge) { step(edge === 'right' ? 1 : -1); return true; }
    if (tab !== 'today') { slide.current = -1; go('today'); return true; }
    if (Date.now() - leaveAt.current < 2500) return false;
    leaveAt.current = Date.now();
    setToast(t('nav.backAgain'));
    return true;
  });
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(id);
  }, [toast]);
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

      <main className="content" ref={mainRef}>
        {/* Changing the climate or language redraws the screens so every list uses the new months. */}
        <Suspense key={tab === 'settings' ? `settings-${lang}` : `${settings.climate || 'temperate'}-${settings.highland ? 'h' : ''}-${lang}`} fallback={null}>
        {tab === 'today' && <Today {...shared} openPlan={sub?.plan ? sub : null} />}
        {tab === 'identify' && <Identify {...shared} />}
        {tab === 'shop' && <Shop key={sub || 'shop'} initialView={sub} {...shared} />}
        {tab === 'gallery' && <Gallery {...shared} />}
        {tab === 'threats' && <Guide key={sub || 'guide'} initialView={sub} {...shared} />}
        {tab === 'help' && <Help goTo={go} />}
        {tab === 'settings' && (
          <Settings settings={settings} setSettings={setSettings} plan={plan} notes={notes} harvests={harvests} setHarvests={setHarvests}
            beds={beds} setBeds={setBeds} stock={stock} setStock={setStock} orders={orders} setOrders={setOrders} recipes={recipes} setRecipes={setRecipes}
            customers={customers} setCustomers={setCustomers} cooler={cooler} setCooler={setCooler} expenses={expenses} setExpenses={setExpenses} quotes={quotes} setQuotes={setQuotes}
            setPlan={setPlan} setNotes={setNotes} theme={theme} goTo={go} />
        )}
        </Suspense>
      </main>

      {toast && <div className="toast" role="status">{toast}</div>}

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
