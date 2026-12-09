import { useState } from 'react';
import { Search, ChevronDown, Scissors, Droplets, Snowflake, Sprout, Lightbulb, CalendarClock } from 'lucide-react';
import { FLOWERS_AZ } from '../data/flowers.js';
import { CARE } from '../data/care.js';
import { useT } from '../i18n/index.jsx';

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
    </div>
  );
}

// Flower care guide: when to cut and how to condition every catalog flower.
export default function Care({ switcher }) {
  const t = useT();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const shown = FLOWERS_AZ.filter((f) => !q || `${f.name} ${f.latin}`.toLowerCase().includes(q.toLowerCase()));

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
      <div className="list">
        {shown.map((f) => {
          const c = CARE[f.id];
          const isOpen = open === f.id;
          return (
            <div key={f.id} className="card">
              <button className="threat-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : f.id)}>
                <span className="grow">
                  <strong>{f.name}</strong> <span className="badge">{f.type}</span>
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
