import { useRef, useState } from 'react';
import {
  Download, Upload, KeyRound, Languages, Palette, Store, Check, HardDrive, UserRound, LogOut, UserPlus,
  ShieldCheck, CircleHelp, ChevronRight, ExternalLink, Camera, Info, CheckCircle2, AlertCircle, ImagePlus, Trash2, Loader2, BellRing, CalendarPlus,
} from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { saveFile } from '../lib/native.js';
import { makeCustomTheme } from '../lib/customTheme.js';
import { notifySupported, askNotifyPermission, downloadICS } from '../lib/reminders.js';
import { CURRENCIES } from '../lib/harvest.js';
import { byId } from '../data/flowers.js';
import { CLIMATES } from '../data/climate.js';
import LocationPicker from './LocationPicker.jsx';
import RegionPicker from './RegionPicker.jsx';
import AccountTools from './AccountTools.jsx';
import { THEMES, THEME_IDS, CREDITS, currentSeason } from '../data/themes.js';
import { LANGS, useT } from '../i18n/index.jsx';

// Settings are grouped: Account → Farm → Appearance → Photo identification → Data → Help & about.
function Group({ title, children }) {
  return (
    <section className="settings-group">
      <h2 className="group-title">{title}</h2>
      {children}
    </section>
  );
}

export default function Settings({ settings, setSettings, plan, notes, harvests, setPlan, setNotes, setHarvests, beds, setBeds, stock, setStock, orders, setOrders, recipes, setRecipes, customers = [], setCustomers, cooler = [], setCooler, expenses = [], setExpenses, quotes = [], setQuotes, theme, goTo }) {
  const t = useT();
  const auth = useAuth();
  const [key, setKey] = useState(settings.apiKey);
  const [msg, setMsg] = useState({ where: '', text: '' });
  const set = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const say = (where, text) => setMsg({ where, text });
  const wallRef = useRef(null);
  const [busyWall, setBusyWall] = useState(false);
  const custom = settings.customWallpaper;
  const [perm, setPerm] = useState(() => (notifySupported() ? Notification.permission : 'unsupported'));
  const notifyState = perm === 'unsupported' ? 'unsupported' : perm === 'denied' ? 'blocked' : settings.notify && perm === 'granted' ? 'on' : 'off';
  async function turnOnNotify() {
    const res = await askNotifyPermission();
    setPerm(res);
    if (res === 'granted') set({ notify: true });
  }

  async function uploadWallpaper(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusyWall(true);
    try {
      const next = await makeCustomTheme(f);
      // Make sure the photo fits in browser storage before switching to it.
      localStorage.setItem('xflora:__wallpaper-test', next.src);
      localStorage.removeItem('xflora:__wallpaper-test');
      set({ customWallpaper: next, theme: 'custom' });
      say('theme', t('settings.customSaved'));
    } catch {
      say('theme', t('settings.customFail'));
    } finally {
      setBusyWall(false);
    }
  }

  function removeWallpaper() {
    set({ customWallpaper: null, theme: settings.theme === 'custom' ? 'auto' : settings.theme });
  }

  function exportData() {
    const text = JSON.stringify({ settings: { ...settings, apiKey: '', customWallpaper: undefined }, plan, notes, harvests, beds, stock, orders, recipes, customers, cooler, expenses, quotes }, null, 2);
    saveFile(`xflora-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json', text);
  }

  async function importData(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const ok = (x) => x && typeof x === 'object' && typeof x.id === 'string';
      const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
      if (![data.plan, data.notes, data.harvests, data.beds, data.stock, data.orders, data.recipes, data.customers, data.expenses, data.quotes].some(Array.isArray)) throw new Error('not a backup');
      if (Array.isArray(data.plan)) setPlan(data.plan.filter((p) => ok(p) && byId[p.flowerId] && isDay(p.plantDate)));
      if (Array.isArray(data.notes)) setNotes(data.notes.filter((n) => ok(n) && typeof n.title === 'string'));
      if (Array.isArray(data.harvests)) setHarvests(data.harvests.filter((h) => ok(h) && byId[h.flowerId] && isDay(h.date)));
      if (Array.isArray(data.beds)) setBeds(data.beds.filter((b) => ok(b) && typeof b.name === 'string' && b.name));
      if (Array.isArray(data.stock)) setStock(data.stock.filter((s) => ok(s) && byId[s.flowerId] && Number.isFinite(Number(s.qty))));
      if (Array.isArray(data.recipes)) setRecipes(data.recipes.filter((r) => ok(r) && typeof r.name === 'string' && Array.isArray(r.items)).map((r) => ({ ...r, items: r.items.filter((it) => it && byId[it.flowerId] && Number(it.stems) > 0) })));
      if (Array.isArray(data.customers)) setCustomers(data.customers.filter((c) => ok(c) && typeof c.name === 'string'));
      if (Array.isArray(data.cooler)) setCooler(data.cooler.filter((b) => ok(b) && byId[b.flowerId] && isDay(b.cutDate)));
      if (Array.isArray(data.expenses)) setExpenses(data.expenses.filter((e) => ok(e) && isDay(e.date) && Number.isFinite(Number(e.amount))));
      if (Array.isArray(data.quotes)) setQuotes(data.quotes.filter((q) => ok(q) && Array.isArray(q.lines)));
      if (Array.isArray(data.orders)) setOrders(data.orders.filter((o) => ok(o) && typeof o.customer === 'string' && isDay(o.due)));
      say('data', t('settings.restored'));
    } catch {
      say('data', t('settings.badFile'));
    }
  }

  const autoSeason = currentSeason(settings.hemisphere);
  const credit = CREDITS[theme.id];
  const hasKey = Boolean(settings.apiKey);
  const note = (where) => msg.where === where && msg.text && <div className="card ok small">{msg.text}</div>;

  return (
    <div className="stack">
      <div className="hero-band slim">
        <h1>{t('settings.title')}</h1>
        {credit && <a className="credit" href={credit.url} target="_blank" rel="noreferrer">Photo: {credit.author} / Unsplash</a>}
      </div>

      <Group title={t('settings.group.account')}>
        <div className="card">
          <div className="row">
            <div className="avatar">{auth.guest ? <UserRound size={20} /> : (auth.displayName || '?').slice(0, 1).toUpperCase()}</div>
            <div className="grow">
              <strong>{auth.guest ? t('auth.guestName') : auth.displayName}</strong>
              {auth.isAdmin && <span className="badge admin">{t('role.admin')}</span>}
              <div className="muted small">{auth.guest ? t('auth.guestHint') : auth.user?.email}</div>
            </div>
            <button className="btn ghost sm" onClick={auth.signOut}>
              {auth.guest ? <><UserPlus size={16} /> {t('auth.signup')}</> : <><LogOut size={16} /> {t('auth.signOut')}</>}
            </button>
          </div>
          {auth.isAdmin && (
            <button className="settings-link" onClick={() => { window.location.hash = 'admin'; }}>
              <ShieldCheck size={18} /> <span className="grow">{t('settings.adminPanel')}</span> <ChevronRight size={18} />
            </button>
          )}
        </div>
        <AccountTools />
      </Group>

      <Group title={t('settings.group.farm')}>
        <div className="card">
          <h3><Store size={18} /> {t('settings.farm')}</h3>
          <div className="form">
            <label>{t('settings.farmName')}
              <input value={settings.farmName} onChange={(e) => set({ farmName: e.target.value })} />
            </label>
            <label>{t('settings.hemisphere')}
              <select value={settings.hemisphere} onChange={(e) => set({ hemisphere: e.target.value })}>
                <option value="north">{t('settings.north')}</option>
                <option value="south">{t('settings.south')}</option>
              </select>
            </label>
            <label>{t('settings.climate')}
              <select value={settings.climate || 'temperate'} onChange={(e) => set({ climate: e.target.value })}>
                {CLIMATES.map((c) => <option key={c} value={c}>{t(`climate.${c}`)}</option>)}
              </select>
              <span className="muted small">{t(`climate.${settings.climate || 'temperate'}Help`)}</span>
            </label>
            <label>{t('settings.currency')}
              <select value={settings.currency} onChange={(e) => set({ currency: e.target.value })}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
        </div>
        <RegionPicker settings={settings} setSettings={setSettings} />
        <LocationPicker settings={settings} setSettings={setSettings} />
      </Group>

      <Group title={t('settings.group.reminders')}>
        <div className="card">
          <h3><BellRing size={18} /> {t('settings.notifyTitle')}</h3>
          <div className={`status-line ${notifyState === 'on' ? 'on' : 'off'}`}>
            {notifyState === 'on' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {t(`settings.notify.${notifyState}`)}
          </div>
          <div className="row gap wrap">
            {notifyState === 'off' && <button className="btn sm" onClick={turnOnNotify}><BellRing size={15} /> {t('settings.notifyEnable')}</button>}
            {notifyState === 'on' && <button className="btn ghost sm" onClick={() => set({ notify: false })}>{t('settings.notifyDisable')}</button>}
            <button className="btn ghost sm" onClick={() => { const n = downloadICS(plan, t); say('notify', n ? t('rem.calendarDone', { n }) : t('rem.calendarEmpty')); }}>
              <CalendarPlus size={15} /> {t('rem.calendar')}
            </button>
          </div>
          {note('notify')}
        </div>
      </Group>

      <Group title={t('settings.group.appearance')}>
        <div className="card">
          <h3><Palette size={18} /> {t('settings.theme')}</h3>
          <div className="theme-grid">
            {THEME_IDS.map((id) => {
              const selected = settings.theme === id || (settings.theme === 'auto' && id === autoSeason);
              if (id === 'custom') {
                return (
                  <button key={id} className={`theme-tile custom ${selected ? 'on' : ''} ${custom ? '' : 'empty'}`}
                    style={custom ? { backgroundImage: `url(${custom.src})` } : undefined}
                    onClick={() => (custom ? set({ theme: 'custom' }) : wallRef.current.click())} aria-pressed={selected}>
                    {!custom && <span className="custom-add">{busyWall ? <Loader2 size={26} className="spin" /> : <ImagePlus size={26} />}</span>}
                    {custom && <span className="swatch" style={{ background: custom.vars['--lime'] }} />}
                    <span className="name">{custom ? t('theme.custom') : t('settings.customUpload')}</span>
                    {selected && <span className="tick"><Check size={14} strokeWidth={3} /></span>}
                  </button>
                );
              }
              const wp = THEMES[id];
              return (
                <button key={id} className={`theme-tile ${selected ? 'on' : ''}`}
                  style={{ backgroundImage: `url(${wp.small})` }}
                  onClick={() => set({ theme: id })} aria-pressed={selected}>
                  <span className="swatch" style={{ background: wp.vars['--lime'] }} />
                  <span className="name">{t(`theme.${id}`)}</span>
                  {selected && <span className="tick"><Check size={14} strokeWidth={3} /></span>}
                </button>
              );
            })}
          </div>
          <input ref={wallRef} type="file" accept="image/*" hidden onChange={uploadWallpaper} />
          {custom && (
            <div className="row gap wrap">
              <button className="btn ghost sm" disabled={busyWall} onClick={() => wallRef.current.click()}>
                {busyWall ? <Loader2 size={15} className="spin" /> : <ImagePlus size={15} />} {t('settings.customChange')}
              </button>
              <button className="btn ghost sm danger-text" onClick={removeWallpaper}><Trash2 size={15} /> {t('settings.customRemove')}</button>
            </div>
          )}
          {note('theme')}
        </div>

        <div className="card">
          <h3><Languages size={18} /> {t('settings.language')}</h3>
          <div className="lang-grid">
            {LANGS.map((l) => (
              <button key={l.id} className={`lang ${settings.lang === l.id ? 'on' : ''}`} onClick={() => set({ lang: l.id })}>
                {l.label}
              </button>
            ))}
          </div>
          {t('settings.flowerNames') !== '' && <p className="muted small">{t('settings.flowerNames')}</p>}
        </div>
      </Group>

      <Group title={t('settings.group.identify')}>
        <div className="card">
          <h3><KeyRound size={18} /> {t('settings.apiTitle')}</h3>
          <div className={`status-line ${hasKey ? 'on' : 'off'}`}>
            {hasKey ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {hasKey ? t('settings.apiOn') : t('settings.apiOff')}
          </div>
          <p className="small muted">{t('settings.apiHelp')}</p>
          <div className="row gap">
            <input className="grow" type="password" value={key} placeholder={t('settings.apiPh')} onChange={(e) => setKey(e.target.value)} />
            <button className="btn" onClick={() => { set({ apiKey: key.trim() }); say('key', t('settings.keySaved')); }}>{t('common.save')}</button>
          </div>
          <div className="row gap wrap">
            <a className="btn ghost sm" href="https://my.plantnet.org" target="_blank" rel="noreferrer"><ExternalLink size={15} /> {t('settings.getKey')}</a>
            {hasKey && <button className="btn ghost sm" onClick={() => goTo('identify')}><Camera size={15} /> {t('nav.identify')}</button>}
          </div>
          {note('key')}
        </div>
      </Group>

      <Group title={t('settings.group.data')}>
        <div className="card">
          <h3><HardDrive size={18} /> {t('settings.backup')}</h3>
          <p className="small"><b>{t('settings.dataSummary', { plan: plan.length, notes: notes.length, harvests: harvests.length, beds: beds.length, stock: stock.length, orders: orders.length })}</b></p>
          <p className="small muted">{t('settings.backupHelp')}</p>
          <div className="row gap">
            <button className="btn ghost" onClick={exportData}><Download size={18} /> {t('settings.export')}</button>
            <label className="btn ghost"><Upload size={18} /> {t('settings.import')}<input type="file" accept="application/json" hidden onChange={importData} /></label>
          </div>
          {note('data')}
        </div>
      </Group>

      <Group title={t('settings.group.help')}>
        <div className="card">
          <button className="settings-link" onClick={() => goTo('help')}>
            <CircleHelp size={18} />
            <span className="grow"><b>{t('settings.helpGuide')}</b></span>
            <ChevronRight size={18} />
          </button>
          <div className="settings-link static">
            <Info size={18} />
            <span className="grow"><b>XFlora</b><span className="muted small block">{t('settings.about')}</span></span>
          </div>
          <div className="muted small credits">
            {t('settings.credits')}{' '}
            {Object.values(CREDITS).map((c, i) => (
              <span key={c.author}>{i > 0 && ', '}<a href={c.url} target="_blank" rel="noreferrer">{c.author}</a></span>
            ))} · Unsplash
          </div>
        </div>
      </Group>
    </div>
  );
}
