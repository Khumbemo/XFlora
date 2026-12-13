import { useEffect, useState } from 'react';
import { Sun, Cloud, CloudRain, CloudSnow, CloudFog, CloudLightning, Snowflake, Thermometer, Droplets, MapPin, RefreshCw, ThumbsUp } from 'lucide-react';
import { forecast, sky, advice, atRisk } from '../lib/weather.js';
import { byId } from '../data/flowers.js';
import { fmtDate, parseDate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

const ICONS = { sun: Sun, cloud: Cloud, rain: CloudRain, snow: CloudSnow, fog: CloudFog, storm: CloudLightning };
const LEVEL_ICON = { bad: Snowflake, warn: Thermometer, info: Droplets, ok: ThumbsUp };

// 7-day forecast with frost, heat and rain advice, on the Calendar screen.
export default function Weather({ settings, goTo, plan = [] }) {
  const t = useT();
  const loc = settings.location;
  const [days, setDays] = useState(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function load(force) {
    if (!loc) return;
    setBusy(true); setError(false);
    try { setDays(await forecast(loc, force)); } catch { setError(true); } finally { setBusy(false); }
  }
  useEffect(() => { setDays(null); load(false); }, [loc?.lat, loc?.lon]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loc) {
    return (
      <div className="card row weather-empty">
        <MapPin size={20} />
        <span className="grow small">{t('wx.setup')}</span>
        <button className="btn ghost sm" onClick={() => goTo('settings')}>{t('wx.setPlace')}</button>
      </div>
    );
  }

  const day = (iso) => parseDate(iso).toLocaleDateString(document.documentElement.lang, { weekday: 'short' });
  const tips = days ? advice(days) : [];

  return (
    <div className="card weather">
      <div className="row">
        <h3 className="grow"><MapPin size={17} /> {loc.name}</h3>
        <button className="icon-btn" aria-label={t('gallery.refresh')} disabled={busy} onClick={() => load(true)}><RefreshCw size={16} className={busy ? 'spin' : ''} /></button>
      </div>
      {error && <p className="small error-text">{t('wx.error')}</p>}
      {days && (
        <>
          <div className="wx-days">
            {days.map((d) => {
              const Icon = ICONS[sky(d.code)];
              return (
                <div key={d.date} className={`wx-day ${d.min <= 2 ? 'frost' : ''}`}>
                  <span className="small">{day(d.date)}</span>
                  <Icon size={20} />
                  <b>{Math.round(d.max)}°</b>
                  <span className="muted small">{Math.round(d.min)}°</span>
                  {d.rain >= 1 && <span className="wx-rain">{Math.round(d.rain)}mm</span>}
                </div>
              );
            })}
          </div>
          {tips.map((a) => {
            const Icon = LEVEL_ICON[a.level];
            const vars = a.vars?.date ? { ...a.vars, date: fmtDate(a.vars.date) } : a.vars;
            const hit = atRisk(a.key, plan, byId);
            return (
              <div key={a.key} className={`wx-tip ${a.level}`}>
                <p><Icon size={16} /> {t(a.key, vars)}</p>
                {hit.length > 0 && <p className="small wx-risk">{t('wx.atRisk', { names: hit.slice(0, 4).join(', ') + (hit.length > 4 ? ` +${hit.length - 4}` : '') })}</p>}
              </div>
            );
          })}
        </>
      )}
      <p className="muted tiny">{t('wx.credit')}</p>
    </div>
  );
}
