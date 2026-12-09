import { useRef, useState } from 'react';
import { Camera, ScanLine, Flower2, Bug, TriangleAlert, Save, Plus, KeyRound, BookOpen, Loader2 } from 'lucide-react';
import { identifyPlant, identifyDisease } from '../lib/plantnet.js';
import { shrinkImage } from '../lib/store.js';
import { matchThreat } from '../data/threats.js';
import { FLOWERS } from '../data/flowers.js';
import { useT } from '../i18n/index.jsx';

const ORGANS = ['auto', 'flower', 'leaf', 'fruit', 'bark'];

function catalogMatch(latin) {
  const genus = (latin || '').split(' ')[0].toLowerCase();
  return FLOWERS.find((f) => f.latin.toLowerCase().split(' ')[0] === genus);
}

export default function Identify({ settings, addNote, addPlanting, goTo }) {
  const t = useT();
  const fileRef = useRef();
  const [mode, setMode] = useState('plant');
  const [organ, setOrgan] = useState('auto');
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  const [saved, setSaved] = useState('');

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(''); setResults(null); setSaved('');
    try {
      const big = await shrinkImage(file, 1280);
      const thumb = await shrinkImage(file, 360, 0.7);
      setPhoto({ blob: big.blob, preview: big.dataUrl, thumb: thumb.dataUrl });
    } catch {
      setError(t('photo.bad'));
    }
  }

  async function run() {
    if (!photo) return;
    setBusy(true); setError(''); setResults(null);
    try {
      setResults(mode === 'plant'
        ? await identifyPlant(settings.apiKey, photo.blob, organ)
        : await identifyDisease(settings.apiKey, photo.blob));
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  }

  function save(title, body, tag) {
    addNote({ title, text: body, tag, photo: photo?.thumb });
    setSaved(t('id.saved', { title }));
  }

  const switchMode = (m) => { setMode(m); setResults(null); };

  return (
    <div className="stack">
      <div className="hero-band">
        <div className="eyebrow">{t('id.eyebrow')}</div>
        <h1>{mode === 'plant' ? t('id.titlePlant') : t('id.titleDisease')}</h1>
        <p>{mode === 'plant' ? t('id.subPlant') : t('id.subDisease')}</p>
      </div>

      <div className="seg">
        <button className={mode === 'plant' ? 'on' : ''} onClick={() => switchMode('plant')}><Flower2 size={17} /> {t('id.modePlant')}</button>
        <button className={mode === 'disease' ? 'on' : ''} onClick={() => switchMode('disease')}><Bug size={17} /> {t('id.modeDisease')}</button>
      </div>

      {!settings.apiKey && (
        <div className="card warn">
          <p>{t('id.needKey')}</p>
          <div className="row gap">
            <button className="btn ghost sm" onClick={() => goTo('settings')}><KeyRound size={16} /> {t('id.openSettings')}</button>
            <button className="btn ghost sm" onClick={() => goTo('threats', 'threats')}><BookOpen size={16} /> {t('id.openGuide')}</button>
          </div>
        </div>
      )}

      <div className="card">
        <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
        {photo
          ? <img className="photo" src={photo.preview} alt="" />
          : (
            <button className="photo empty" onClick={() => fileRef.current.click()}>
              <Camera size={40} strokeWidth={1.5} />
              <span>{t('id.noPhoto')}</span>
            </button>
          )}
        <div className="row gap">
          <button className="btn ghost" onClick={() => fileRef.current.click()}><Camera size={18} /> {photo ? t('id.retake') : t('id.takePhoto')}</button>
          {mode === 'plant' && (
            <select value={organ} onChange={(e) => setOrgan(e.target.value)} aria-label={t('id.part')}>
              {ORGANS.map((o) => <option key={o} value={o}>{t('id.part')}: {t(`organ.${o}`)}</option>)}
            </select>
          )}
          <button className="btn" disabled={!photo || busy} onClick={run}>
            {busy ? <><Loader2 size={18} className="spin" /> {t('id.identifying')}</> : <><ScanLine size={18} /> {t('id.identify')}</>}
          </button>
        </div>
        {mode === 'disease' && <p className="muted small">{t('id.diseaseHint')}</p>}
      </div>

      {error && <div className="card error">{error}</div>}
      {saved && <div className="card ok">{saved}</div>}
      {results && results.length === 0 && <div className="card">{t('id.noMatch')}</div>}

      {results && mode === 'plant' && results.map((r) => {
        const threat = matchThreat(r.latin);
        const crop = catalogMatch(r.latin);
        const pct = Math.round(r.score * 100);
        return (
          <div key={r.latin} className={`card ${threat ? 'danger' : ''}`}>
            <div className="row">
              <div className="grow">
                <strong>{r.common || r.latin}</strong>
                <div className="muted small"><i>{r.latin}</i> · {r.family}</div>
              </div>
              <span className="score">{pct}%</span>
            </div>
            {threat && (
              <div className="threat">
                <TriangleAlert size={16} /> <b>{t('id.harmful', { kind: t(`kind.${threat.kind}`) })}</b> ({t('id.risk', { level: t(`sev.${threat.severity}`) })}): {threat.harm}
                <div><b>{t('id.control')}:</b> {threat.control}</div>
              </div>
            )}
            {crop && !threat && <div className="small"><Flower2 size={14} /> {t('id.inCatalog', { name: crop.name })} {crop.tip}</div>}
            <div className="row gap">
              <button className="btn ghost sm" onClick={() => save(r.common || r.latin, `${r.latin} (${pct}%)${threat ? `\n${t('id.harmful', { kind: t(`kind.${threat.kind}`) })}. ${t('id.control')}: ${threat.control}` : ''}`, threat ? 'weed' : 'id')}>
                <Save size={16} /> {t('id.saveNote')}
              </button>
              {crop && !threat && (
                <button className="btn ghost sm" onClick={() => { addPlanting(crop.id); setSaved(t('id.addedToPlan', { name: crop.name })); }}>
                  <Plus size={16} /> {t('common.plan')}
                </button>
              )}
            </div>
          </div>
        );
      })}

      {results && mode === 'disease' && results.map((r) => (
        <div key={r.code + r.name} className="card danger">
          <div className="row">
            <strong className="grow">{r.name}</strong>
            <span className="score">{Math.round(r.score * 100)}%</span>
          </div>
          <button className="btn ghost sm" onClick={() => save(r.name, `${r.name} (${Math.round(r.score * 100)}%)`, 'disease')}>
            <Save size={16} /> {t('id.saveNote')}
          </button>
        </div>
      ))}
      {results && mode === 'disease' && results.length > 0 && (
        <button className="btn ghost" onClick={() => goTo('threats', 'threats')}><BookOpen size={18} /> {t('id.compareGuide')}</button>
      )}
    </div>
  );
}
