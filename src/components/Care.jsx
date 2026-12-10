import { useState } from 'react';
import { Search, ChevronDown, Scissors, Droplets, Snowflake, Sprout, Lightbulb, CalendarClock, Heart, Palette } from 'lucide-react';
import { FLOWERS_AZ } from '../data/flowers.js';
import { CARE } from '../data/care.js';
import GuidePhoto from './GuidePhoto.jsx';
import { useT } from '../i18n/index.jsx';
import { COLOUR_GROUPS, inColourGroup } from '../lib/shop.js';
import { catalogMonth, monthName } from '../lib/recommend.js';
import { MEANINGS } from '../data/meanings.js';

// One flower's harvest and care details (also used inline on plantings).
export function CareDetails({ id }) {
  const t = useT();
  const c = CARE[id];
  if (!c) return null;
  return (
    <div className="care">
      <p><Scissors size={15} /> <span><b>{t('care.stage')}:</b> {c.stage}</span></p>
      <p><Droplets size={15} /> <span><b>{t('care.condition')}:</b> {c.condition}</span></p>
      <p><Snowflake size={15} /> <span><b>{t('care.cool')}:</b> {c.cool == null ? t('care.noCold') : t('care.coolAt', { n: c.cool })}</span></p>
      <p><Lightbulb size={15} /> <span>{c.tip}</span></p>
      {MEANINGS[id] && <p><Heart size={15} /> <span><b>{t('mean.label')}:</b> {MEANINGS[id]}</span></p>}
    </div>
  );
}

// Flower care guide: when to cut and how to condition every catalog flower.
export default function Care({ switcher, settings }) {
  const t = useT();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [colours, setColours] = useState([]);
  const [month, setMonth] = useState('');
  const hemi = settings?.hemisphere || 'north';
  const toggle = (c) => setColours((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));
  const shown = FLOWERS_AZ.filter((f) =>
    (!q || `${f.name} ${f.latin} ${MEANINGS[f.id] || ''}`.toLowerCase().includes(q.toLowerCase())) &&
    (!colours.length || colours.some((c) => inColourGroup(f, c))) &&
    (month === '' || f.bloom.includes(catalogMonth(Number(month) + 1, hemi))));

  return (
    <div className="stack">
      <div className="hero-band slim">
        <div className="eyebrow">{t('care.eyebrow')}</div>
        <h1>{t('care.title')}</h1>
        <p>{t('care.sub')}</p>
      </div>
      {switcher}
      <div className="search">
        <Search size={18} />
        <input value={q} placeholder={t('care.search')} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="card colour-finder">
        <div className="row gap-sm wrap">
          <Palette size={17} /> <b className="grow">{t('colour.title')}</b>
          <select value={month} aria-label={t('colour.month')} onChange={(e) => setMonth(e.target.value)}>
            <option value="">{t('colour.anyMonth')}</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{t('colour.inBloom', { month: monthName(i) })}</option>)}
          </select>
        </div>
        <div className="swatches">
          {Object.entries(COLOUR_GROUPS).map(([id, g]) => (
            <button key={id} className={`swatch ${colours.includes(id) ? 'on' : ''}`} aria-pressed={colours.includes(id)} onClick={() => toggle(id)}>
              <span style={{ background: g.swatch }} /> {t(`colour.${id}`)}
            </button>
          ))}
        </div>
        <p className="muted small">{t('colour.count', { n: shown.length })}</p>
      </div>
      <div className="list guide-list">
        {shown.map((f) => {
          const c = CARE[f.id];
          const isOpen = open === f.id;
          return (
            <div key={f.id} className="card">
              <GuidePhoto id={f.id} name={f.name} credit={isOpen} />
              <button className="threat-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : f.id)}>
                <span className="grow">
                  <strong>{f.name}</strong> <span className="badge">{f.type}</span>
                  <span className="dots">{f.colors.slice(0, 6).map((c) => <i key={c} title={c} style={{ background: Object.values(COLOUR_GROUPS).find((g) => g.names.includes(c))?.swatch }} />)}</span>
                  <span className="muted small block"><CalendarClock size={13} /> {t('today.vase', { n: f.vaseLife })} · <Sprout size={13} /> {t('care.yield', { n: c.stems })}</span>
                </span>
                <ChevronDown size={18} className={`chev ${isOpen ? 'up' : ''}`} />
              </button>
              {isOpen && <CareDetails id={f.id} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
