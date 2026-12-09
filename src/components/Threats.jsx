import { useState } from 'react';
import { THREATS } from '../data/threats.js';

const KINDS = [
  { id: 'all', label: 'All' },
  { id: 'weed', label: 'Weeds' },
  { id: 'disease', label: 'Diseases' },
  { id: 'pest', label: 'Pests' },
];

export default function Threats({ goTo }) {
  const [kind, setKind] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);

  const shown = THREATS.filter((t) =>
    (kind === 'all' || t.kind === kind) &&
    (!q || `${t.name} ${t.latin} ${t.signs} ${t.harm}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="stack">
      <div className="seg">
        {KINDS.map((k) => (
          <button key={k.id} className={kind === k.id ? 'on' : ''} onClick={() => setKind(k.id)}>{k.label}</button>
        ))}
      </div>
      <div className="row gap">
        <input className="grow" value={q} placeholder="Search by name or symptom (e.g. grey fuzz)" onChange={(e) => setQ(e.target.value)} />
        <button className="btn ghost" onClick={() => goTo('identify')}>📷 ID</button>
      </div>
      <div className="list">
        {shown.map((t) => (
          <button key={t.id} className={`card threat-card sev-${t.severity}`} onClick={() => setOpen(open === t.id ? null : t.id)}>
            <div className="row">
              <div className="grow">
                <strong>{t.name}</strong> <span className="badge">{t.kind}</span>
                <div className="muted small"><i>{t.latin}</i></div>
              </div>
              <span className={`sev sev-${t.severity}`}>{t.severity}</span>
            </div>
            <div className="small"><b>Signs:</b> {t.signs}</div>
            {open === t.id && (
              <>
                <div className="small"><b>Why it matters:</b> {t.harm}</div>
                <div className="small"><b>Control:</b> {t.control}</div>
              </>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
