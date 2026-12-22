import { useMemo, useState } from 'react';
import { Layers, ChevronDown, FlaskConical, CheckCircle2, AlertTriangle, XCircle, Sprout, Hand, Wrench, Search } from 'lucide-react';
import { FLOWERS_AZ } from '../data/flowers.js';
import { SOILS, PH, PROBLEMS, soilMatch } from '../data/soil.js';
import { useT } from '../i18n/index.jsx';

// The Guide's soil page: pick your soil and pH, see what grows well in it and how to improve
// it, learn to tell soil types apart, and spot and fix nutrient deficiencies.
export default function Soil({ switcher, settings, setSettings, onFlower }) {
  const t = useT();
  const soil = settings?.soil || '';
  const ph = settings?.soilPh || '';
  const set = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const [openType, setOpenType] = useState(null);
  const [openProb, setOpenProb] = useState(null);
  const [showAll, setShowAll] = useState({});
  const [q, setQ] = useState('');

  const groups = useMemo(() => {
    const g = { good: [], work: [], poor: [], pot: [] };
    if (!soil && !ph) return g;
    for (const f of FLOWERS_AZ) g[soilMatch(f.id, soil, ph)].push(f);
    return g;
  }, [soil, ph]);

  const chips = (key, list, cls) => {
    const all = showAll[key];
    const shown = all ? list : list.slice(0, 18);
    return (
      <div className="chips">
        {shown.map((f) => <button key={f.id} type="button" className={`chip hop ${cls}`} onClick={() => onFlower(f.id)}>{f.name}</button>)}
        {list.length > shown.length && (
          <button type="button" className="chip" onClick={() => setShowAll((s) => ({ ...s, [key]: true }))}>{t('soil.more', { n: list.length - shown.length })}</button>
        )}
      </div>
    );
  };

  const probs = PROBLEMS.filter((id) => !q || `${t(`soil.p.${id}.name`)} ${t(`soil.p.${id}.signs`)}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="stack">
      <div className="hero-band slim"><h1>{t('soil.title')}</h1></div>
      {switcher}

      <div className="card">
        <h3><Layers size={18} /> {t('soil.mine')}</h3>
        <div className="form">
          <label>{t('soil.type')}
            <select value={soil} onChange={(e) => set({ soil: e.target.value })}>
              <option value="">{t('soil.notSure')}</option>
              {SOILS.map((s) => <option key={s} value={s}>{t(`soil.${s}.name`)}</option>)}
            </select>
          </label>
          <label>{t('soil.ph')}
            <select value={ph} onChange={(e) => set({ soilPh: e.target.value })}>
              <option value="">{t('soil.phUnknown')}</option>
              {PH.map((p) => <option key={p.id} value={p.id}>{t(`soil.ph.${p.id}`)}</option>)}
            </select>
          </label>
        </div>
        {!soil && <p className="muted small">{t('soil.notSureHelp')}</p>}
        {soil && (
          <div className="care">
            <p><Sprout size={15} /> <span>{t(`soil.${soil}.traits`)}</span></p>
            <p><Wrench size={15} /> <span><b>{t('soil.improve')}:</b> {t(`soil.${soil}.fix`)}</span></p>
          </div>
        )}
        {ph && <p className="small"><FlaskConical size={14} /> {t(`soil.phNote.${ph}`)}</p>}
      </div>

      {(soil || ph) && (
        <div className="card">
          <h3><Sprout size={18} /> {t('soil.whatToGrow')}</h3>
          <p className="ok-text small"><CheckCircle2 size={15} /> {t('soil.good', { n: groups.good.length })}</p>
          {chips('good', groups.good, 'green')}
          {groups.work.length > 0 && <>
            <p className="warn-text small"><AlertTriangle size={15} /> {t('soil.work', { n: groups.work.length })}</p>
            <p className="muted small">{t('soil.workHelp')}</p>
            {chips('work', groups.work, 'sev-medium')}
          </>}
          {groups.poor.length > 0 && <>
            <p className="error-text small"><XCircle size={15} /> {t('soil.poor', { n: groups.poor.length })}</p>
            <p className="muted small">{t('soil.poorHelp')}</p>
            {chips('poor', groups.poor, 'sev-high')}
          </>}
          {groups.pot.length > 0 && <>
            <p className="small"><b>{t('soil.pot', { n: groups.pot.length })}</b></p>
            {chips('pot', groups.pot, 'sev-low')}
          </>}
          <p className="muted tiny">{t('soil.tapFlower')}</p>
        </div>
      )}

      <div className="card">
        <h3><Hand size={18} /> {t('soil.testTitle')}</h3>
        <div className="care">
          <p><Hand size={15} /> <span><b>{t('soil.test.squeeze')}:</b> {t('soil.test.squeezeHow')}</span></p>
          <p><Layers size={15} /> <span><b>{t('soil.test.jar')}:</b> {t('soil.test.jarHow')}</span></p>
          <p><FlaskConical size={15} /> <span><b>{t('soil.test.ph')}:</b> {t('soil.test.phHow')}</span></p>
          <p><Sprout size={15} /> <span><b>{t('soil.test.lab')}:</b> {t('soil.test.labHow')}</span></p>
        </div>
      </div>

      <h3>{t('soil.types')}</h3>
      <div className="list">
        {SOILS.map((s) => {
          const isOpen = openType === s;
          return (
            <div key={s} className={`card soil-card${soil === s ? ' mine' : ''}`}>
              <button className="threat-head" onClick={() => setOpenType(isOpen ? null : s)} aria-expanded={isOpen}>
                <Layers size={18} />
                <strong className="grow">{t(`soil.${s}.name`)}</strong>
                <ChevronDown size={18} className={`chev ${isOpen ? 'up' : ''}`} />
              </button>
              {isOpen && (
                <div className="care">
                  <p><Hand size={15} /> <span><b>{t('soil.feel')}:</b> {t(`soil.${s}.feel`)}</span></p>
                  <p><Sprout size={15} /> <span>{t(`soil.${s}.traits`)}</span></p>
                  <p><Wrench size={15} /> <span><b>{t('soil.improve')}:</b> {t(`soil.${s}.fix`)}</span></p>
                  <div className="links">
                    <b>{t('soil.bestFor')}:</b>
                    {chips(`type-${s}`, FLOWERS_AZ.filter((f) => soilMatch(f.id, s, '') === 'good'), 'green')}
                  </div>
                  {soil !== s && <button className="btn ghost sm" onClick={() => set({ soil: s })}>{t('soil.thisIsMine')}</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <h3>{t('soil.problems')}</h3>
      <p className="muted small">{t('soil.problemsIntro')}</p>
      <div className="search">
        <Search size={18} />
        <input value={q} placeholder={t('soil.searchPh')} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="list">
        {probs.map((id) => {
          const isOpen = openProb === id;
          return (
            <div key={id} className="card">
              <button className="threat-head" onClick={() => setOpenProb(isOpen ? null : id)} aria-expanded={isOpen}>
                <FlaskConical size={18} />
                <span className="grow"><strong>{t(`soil.p.${id}.name`)}</strong><br /><span className="muted small">{t(`soil.p.${id}.signs`)}</span></span>
                <ChevronDown size={18} className={`chev ${isOpen ? 'up' : ''}`} />
              </button>
              {isOpen && (
                <div className="care">
                  <p><AlertTriangle size={15} /> <span><b>{t('soil.cause')}:</b> {t(`soil.p.${id}.cause`)}</span></p>
                  <p><Wrench size={15} /> <span><b>{t('soil.fix')}:</b> {t(`soil.p.${id}.fix`)}</span></p>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="muted tiny">{t('soil.disclaimer')}</p>
    </div>
  );
}
