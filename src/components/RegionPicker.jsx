import { useState } from 'react';
import { Globe2, LocateFixed, Check } from 'lucide-react';
import { CONTINENTS, REGIONS, regionById, profileOf, regionSettings, guessRegion } from '../data/regions.js';
import { useT } from '../i18n/index.jsx';

// Settings card: the farm's growing region. Choosing one sets the hemisphere and the climate,
// so planting months, suggestions and the calendar follow the region.
export default function RegionPicker({ settings, setSettings }) {
  const t = useT();
  const region = settings.region || null;
  const [custom, setCustom] = useState(() => ({
    lat: region?.mode === 'custom' ? region.lat : '',
    lon: region?.mode === 'custom' ? (region.lon ?? '') : '',
    elev: region?.mode === 'custom' ? (region.elev ?? '') : '',
  }));
  const [mode, setMode] = useState(region?.mode === 'custom' ? 'custom' : region?.mode === 'farm' ? 'farm' : region?.id || '');
  const [msg, setMsg] = useState('');
  const loc = settings.location;

  const apply = (m, place) => {
    const next = regionSettings(m, place);
    if (next) setSettings((s) => ({ ...s, ...next }));
    return next;
  };

  const choose = (value) => {
    setMode(value); setMsg('');
    if (!value) { setSettings((s) => ({ ...s, region: null })); return; }
    if (value === 'custom') return;
    if (value === 'farm') { if (loc) apply('farm', loc); return; }
    apply('preset', regionById[value]);
  };

  const detect = () => {
    const r = guessRegion();
    if (!r) { setMsg(t('region.noGuess')); return; }
    setMode(r.id); apply('preset', r); setMsg(t('region.guessed', { name: r.name }));
  };

  const saveCustom = (e) => {
    e.preventDefault();
    const lat = Number(custom.lat);
    if (custom.lat === '' || Number.isNaN(lat) || lat < -90 || lat > 90) { setMsg(t('region.badLat')); return; }
    apply('custom', { name: t('region.custom'), lat, lon: custom.lon === '' ? null : Number(custom.lon), elev: custom.elev === '' ? null : Number(custom.elev) });
    setMsg(t('region.saved'));
  };

  const p = region ? profileOf(region) : null;
  const ns = (v, pos, neg) => `${Math.abs(v).toFixed(2)}° ${v < 0 ? neg : pos}`;

  return (
    <div className="card">
      <h3><Globe2 size={18} /> {t('region.title')}</h3>
      <p className="muted small">{t('region.intro')}</p>
      <div className="form">
        <label>{t('region.choose')}
          <select value={mode} onChange={(e) => choose(e.target.value)}>
            <option value="">{t('region.none')}</option>
            {CONTINENTS.map((c) => (
              <optgroup key={c} label={t(`continent.${c}`)}>
                {REGIONS.filter((r) => r.continent === c).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </optgroup>
            ))}
            <optgroup label={t('region.other')}>
              <option value="farm" disabled={!loc}>{t('region.fromFarm')}{loc ? ` (${loc.name})` : ''}</option>
              <option value="custom">{t('region.custom')}</option>
            </optgroup>
          </select>
        </label>
      </div>
      <button className="btn ghost sm" onClick={detect}><LocateFixed size={15} /> {t('region.detect')}</button>
      {mode === 'farm' && !loc && <p className="small muted">{t('region.needFarm')}</p>}
      {mode === 'custom' && (
        <form className="form" onSubmit={saveCustom}>
          <div className="row gap-sm wrap">
            <label className="grow">{t('region.lat')}
              <input type="number" step="0.01" min="-90" max="90" inputMode="decimal" value={custom.lat} onChange={(e) => setCustom({ ...custom, lat: e.target.value })} />
            </label>
            <label className="grow">{t('region.lon')}
              <input type="number" step="0.01" min="-180" max="180" inputMode="decimal" value={custom.lon} onChange={(e) => setCustom({ ...custom, lon: e.target.value })} />
            </label>
            <label className="grow">{t('region.elev')}
              <input type="number" step="1" min="-500" max="6000" inputMode="numeric" value={custom.elev} onChange={(e) => setCustom({ ...custom, elev: e.target.value })} />
            </label>
          </div>
          <span className="muted small">{t('region.customHelp')}</span>
          <button className="btn sm"><Check size={15} /> {t('region.apply')}</button>
        </form>
      )}
      {msg && <p className="small ok-text">{msg}</p>}

      {p && (
        <div className="profile">
          <div className="profile-zone">
            <b>{t(`zone.${p.zone}`)}</b>
            <span className="muted small">{t(`zone.${p.zone}Help`)}</span>
          </div>
          <dl>
            {p.continent && <><dt>{t('region.continent')}</dt><dd>{t(`continent.${p.continent}`)}</dd></>}
            <dt>{t('region.position')}</dt>
            <dd>{ns(p.lat, 'N', 'S')}{p.lon != null ? `, ${ns(p.lon, 'E', 'W')}` : ''} · {t(`band.${p.latBand}`)}</dd>
            <dt>{t('region.elevation')}</dt>
            <dd>{p.elev == null ? t('region.unknown') : `${Math.round(p.elev).toLocaleString()} m · ${t(`elev.${p.elevBand}`)}`}</dd>
            <dt>{t('region.time')}</dt><dd>{p.gmt}{p.tz ? ` · ${p.tz}` : ''}</dd>
            <dt>{t('settings.hemisphere')}</dt><dd>{t(p.hemisphere === 'south' ? 'settings.south' : 'settings.north')}</dd>
            <dt>{t('region.daylight')}</dt><dd>{t('region.daylightValue', { min: p.day.min, max: p.day.max })}</dd>
            <dt>{t('region.frost')}</dt><dd>{t(`frost.${p.frost}`)}</dd>
            <dt>{t('settings.climate')}</dt><dd>{t(`climate.${p.climate}`)}</dd>
          </dl>
          <p className="muted small">{t(p.day.max - p.day.min < 1.5 ? 'region.shortDayTropic' : 'region.shortDay')}</p>
          <p className="muted small">{t('region.applied')}</p>
        </div>
      )}
    </div>
  );
}
