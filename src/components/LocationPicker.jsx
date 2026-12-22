import { useState } from 'react';
import { MapPin, Search, LocateFixed, X, Loader2 } from 'lucide-react';
import { searchPlaces, hereLocation, elevationAt } from '../lib/weather.js';
import { regionSettings, deviceZone } from '../data/regions.js';
import { useT } from '../i18n/index.jsx';

// Farm location for the weather card. Picking a place also sets the hemisphere, and the growing
// region too when the region follows the farm location.
export default function LocationPicker({ settings, setSettings }) {
  const t = useT();
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const loc = settings.location;

  const pick = (place) => {
    setSettings((s) => {
      const next = { ...s, location: place, hemisphere: place.lat < 0 ? 'south' : 'north' };
      return s.region?.mode === 'farm' ? { ...next, ...regionSettings('farm', place) } : next;
    });
    setResults(null); setQ('');
  };

  async function search(e) {
    e.preventDefault();
    if (!q.trim()) return;
    setBusy(true); setErr('');
    try {
      const r = await searchPlaces(q.trim(), settings.lang);
      setResults(r);
      if (!r.length) setErr(t('wx.noPlace'));
    } catch { setErr(t('wx.error')); } finally { setBusy(false); }
  }

  async function here() {
    setBusy(true); setErr('');
    try {
      const p = await hereLocation();
      const elev = await elevationAt(p);
      pick({ ...p, elev, tz: deviceZone(), name: t('wx.myLocation') });
    } catch { setErr(t('wx.noGps')); } finally { setBusy(false); }
  }

  return (
    <div className="card">
      <h3><MapPin size={18} /> {t('wx.place')}</h3>
      {loc ? (
        <div className="row gap-sm">
          <span className="grow"><b>{loc.name}</b> <span className="muted small">({loc.lat}, {loc.lon})</span></span>
          <button className="btn ghost sm" onClick={() => setSettings((s) => ({ ...s, location: null }))}><X size={15} /> {t('wx.clear')}</button>
        </div>
      ) : null}
      <form className="row gap-sm" onSubmit={search}>
        <div className="search grow">
          <Search size={18} />
          <input value={q} maxLength={80} placeholder={t('wx.searchPh')} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn sm" disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : <Search size={15} />} {t('wx.find')}</button>
      </form>
      <button className="btn ghost sm" disabled={busy} onClick={here}><LocateFixed size={15} /> {t('wx.useHere')}</button>
      {err && <p className="small error-text">{err}</p>}
      {results?.length > 0 && (
        <div className="list">
          {results.map((r) => (
            <button key={`${r.lat},${r.lon}`} className="settings-link" onClick={() => pick(r)}>
              <MapPin size={16} /> <span className="grow">{r.name}</span>
            </button>
          ))}
        </div>
      )}
      <p className="muted tiny">{t('wx.privacy')}</p>
    </div>
  );
}
