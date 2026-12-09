import { useState } from 'react';
import { Download, Upload, KeyRound, Languages, Palette, Store, Check, HardDrive, UserRound, LogOut, UserPlus } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { THEMES, THEME_IDS, CREDITS, currentSeason } from '../data/themes.js';
import { LANGS, useT } from '../i18n/index.jsx';

export default function Settings({ settings, setSettings, plan, notes, setPlan, setNotes, theme }) {
  const t = useT();
  const auth = useAuth();
  const [key, setKey] = useState(settings.apiKey);
  const [msg, setMsg] = useState('');
  const set = (patch) => setSettings((s) => ({ ...s, ...patch }));

  function exportData() {
    const blob = new Blob([JSON.stringify({ settings: { ...settings, apiKey: '' }, plan, notes }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `xflora-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importData(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (Array.isArray(data.plan)) setPlan(data.plan);
      if (Array.isArray(data.notes)) setNotes(data.notes);
      setMsg(t('settings.restored'));
    } catch {
      setMsg(t('settings.badFile'));
    }
  }

  const autoSeason = currentSeason(settings.hemisphere);
  const credit = CREDITS[theme.id];

  return (
    <div className="stack">
      <div className="hero-band slim">
        <div className="eyebrow">{t('settings.eyebrow')}</div>
        <h1>{t('settings.title')}</h1>
        {credit && <a className="credit" href={credit.url} target="_blank" rel="noreferrer">Photo: {credit.author} / Unsplash</a>}
      </div>

      <div className="card row">
        <div className="avatar">{auth.guest ? <UserRound size={20} /> : (auth.displayName || '?').slice(0, 1).toUpperCase()}</div>
        <div className="grow">
          <strong>{auth.guest ? t('auth.guestName') : auth.displayName}</strong>
          <div className="muted small">{auth.guest ? t('auth.guestHint') : auth.user?.email}</div>
        </div>
        <button className="btn ghost sm" onClick={auth.signOut}>
          {auth.guest ? <><UserPlus size={16} /> {t('auth.signup')}</> : <><LogOut size={16} /> {t('auth.signOut')}</>}
        </button>
      </div>

      <div className="card">
        <h3><Palette size={18} /> {t('settings.theme')}</h3>
        <p className="muted small">{t('settings.themeSub')}</p>
        <div className="theme-grid">
          {THEME_IDS.map((id) => {
            const wp = THEMES[id === 'auto' ? autoSeason : id];
            const selected = settings.theme === id;
            return (
              <button key={id} className={`theme-tile ${selected ? 'on' : ''}`}
                style={{ backgroundImage: `url(${wp.wallpaper})` }}
                onClick={() => set({ theme: id })} aria-pressed={selected}>
                <span className="swatch" style={{ background: wp.vars['--lime'] }} />
                <span className="name">{t(`theme.${id}`)}{id === 'auto' && ` · ${t(`theme.${autoSeason}`)}`}</span>
                {selected && <span className="tick"><Check size={14} strokeWidth={3} /></span>}
              </button>
            );
          })}
        </div>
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
        </div>
      </div>

      <div className="card">
        <h3><KeyRound size={18} /> {t('settings.apiTitle')}</h3>
        <p className="small muted">{t('settings.apiHelp')}</p>
        <div className="row gap">
          <input className="grow" type="password" value={key} placeholder={t('settings.apiPh')} onChange={(e) => setKey(e.target.value)} />
          <button className="btn" onClick={() => { set({ apiKey: key.trim() }); setMsg(t('settings.keySaved')); }}>{t('common.save')}</button>
        </div>
      </div>

      <div className="card">
        <h3><HardDrive size={18} /> {t('settings.backup')}</h3>
        <p className="small muted">{t('settings.backupHelp')}</p>
        <div className="row gap">
          <button className="btn ghost" onClick={exportData}><Download size={18} /> {t('settings.export')}</button>
          <label className="btn ghost"><Upload size={18} /> {t('settings.import')}<input type="file" accept="application/json" hidden onChange={importData} /></label>
        </div>
      </div>
      {msg && <div className="card ok">{msg}</div>}
    </div>
  );
}
