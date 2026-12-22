import { useEffect, useState } from 'react';
import { hostsOf } from '../data/hosts.js';
import { Search, ScanLine, ChevronDown } from 'lucide-react';
import { THREATS } from '../data/threats.js';
import GuidePhoto from './GuidePhoto.jsx';
import { useT } from '../i18n/index.jsx';

const KINDS = [
  { id: 'all', key: 'common.all' },
  { id: 'weed', key: 'kind.weeds' },
  { id: 'disease', key: 'kind.diseases' },
  { id: 'pest', key: 'kind.pests' },
];

export default function Threats({ goTo, switcher, focusId, onFlower }) {
  const t = useT();
  const [kind, setKind] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(focusId || null);
  // Opened from a flower's card: show that problem, open, on screen.
  useEffect(() => {
    if (!focusId) return;
    setOpen(focusId);
    requestAnimationFrame(() => document.getElementById(`t-${focusId}`)?.scrollIntoView({ block: 'start' }));
  }, [focusId]);

  const shown = THREATS.filter((x) =>
    (kind === 'all' || x.kind === kind) &&
    (!q || `${x.name} ${x.nameEn || ''} ${x.latin} ${x.signs} ${x.harm}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="stack">
      <div className="hero-band slim">
        <h1>{t('threats.title')}</h1>
      </div>
      {switcher}
      <div className="seg">
        {KINDS.map((k) => (
          <button key={k.id} className={kind === k.id ? 'on' : ''} onClick={() => setKind(k.id)}>{t(k.key)}</button>
        ))}
      </div>
      <div className="row gap">
        <div className="search grow">
          <Search size={18} />
          <input value={q} placeholder={t('threats.search')} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn ghost" onClick={() => goTo('identify')}><ScanLine size={18} /> {t('nav.identify')}</button>
      </div>
      <div className="list guide-list">
        {shown.map((x) => (
          <div key={x.id} id={`t-${x.id}`} className={`card threat-card sev-${x.severity}`}>
            <GuidePhoto id={x.id} name={x.name} credit={open === x.id} />
            <button className="threat-head" aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)}>
              <span className="grow">
                <strong>{x.name}</strong> <span className="badge">{t(`kind.${x.kind}`)}</span>
                <span className="muted small block"><i>{x.latin}</i></span>
              </span>
              <span className={`sev sev-${x.severity}`}>{t(`sev.${x.severity}`)}</span>
              <ChevronDown size={18} className={`chev ${open === x.id ? 'up' : ''}`} />
            </button>
            {open === x.id && (
              <>
                <div className="small"><b>{t('threats.signs')}:</b> {x.signs}</div>
                <div className="small"><b>{t('threats.why')}:</b> {x.harm}</div>
                <div className="small"><b>{t('threats.control')}:</b> {x.control}</div>
                {hostsOf(x.id).length > 0 && (
                  <div className="links small">
                    <b>{t('hosts.attacks')}:</b>
                    <div className="chips">
                      {hostsOf(x.id).map((f) => <button key={f.id} type="button" className="chip hop green" onClick={() => onFlower?.(f.id)}>{f.name}</button>)}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
