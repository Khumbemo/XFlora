import { useRef, useState } from 'react';
import { identifyPlant, identifyDisease } from '../lib/plantnet.js';
import { shrinkImage } from '../lib/store.js';
import { matchThreat } from '../data/threats.js';
import { FLOWERS } from '../data/flowers.js';

const ORGANS = ['auto', 'flower', 'leaf', 'fruit', 'bark'];

function catalogMatch(latin) {
  const genus = (latin || '').split(' ')[0].toLowerCase();
  return FLOWERS.find((f) => f.latin.toLowerCase().split(' ')[0] === genus);
}

export default function Identify({ settings, addNote, addPlanting, goTo }) {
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
    const big = await shrinkImage(file, 1280);
    const thumb = await shrinkImage(file, 360, 0.7);
    setPhoto({ blob: big.blob, preview: big.dataUrl, thumb: thumb.dataUrl });
  }

  async function run() {
    if (!photo) return;
    setBusy(true); setError(''); setResults(null);
    try {
      const r = mode === 'plant'
        ? await identifyPlant(settings.apiKey, photo.blob, organ)
        : await identifyDisease(settings.apiKey, photo.blob);
      setResults(r);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  }

  function save(title, body, tag) {
    addNote({ title, text: body, tag, photo: photo?.thumb });
    setSaved(title);
  }

  return (
    <div className="stack">
      <div className="seg">
        <button className={mode === 'plant' ? 'on' : ''} onClick={() => { setMode('plant'); setResults(null); }}>🌼 Plant / weed</button>
        <button className={mode === 'disease' ? 'on' : ''} onClick={() => { setMode('disease'); setResults(null); }}>🍂 Disease</button>
      </div>

      {!settings.apiKey && (
        <div className="card warn">
          Photo ID uses Pl@ntNet. Add your free API key in <button className="link" onClick={() => goTo('settings')}>Settings</button>.
          You can still browse the <button className="link" onClick={() => goTo('threats')}>weed & disease guide</button>.
        </div>
      )}

      <div className="card">
        <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
        {photo
          ? <img className="photo" src={photo.preview} alt="Selected plant" />
          : <div className="photo empty">No photo yet</div>}
        <div className="row gap">
          <button className="btn ghost" onClick={() => fileRef.current.click()}>📷 {photo ? 'Retake' : 'Take / choose photo'}</button>
          {mode === 'plant' && (
            <select value={organ} onChange={(e) => setOrgan(e.target.value)} aria-label="Plant part">
              {ORGANS.map((o) => <option key={o} value={o}>{o === 'auto' ? 'Part: auto' : o}</option>)}
            </select>
          )}
          <button className="btn" disabled={!photo || busy} onClick={run}>{busy ? 'Identifying…' : 'Identify'}</button>
        </div>
        {mode === 'disease' && <p className="muted small">Photograph the affected leaf, stem or bloom up close.</p>}
      </div>

      {error && <div className="card error">{error}</div>}
      {saved && <div className="card ok">Saved “{saved}” to Notes.</div>}

      {results && results.length === 0 && <div className="card">No match. Try a sharper photo or a different plant part.</div>}

      {results && mode === 'plant' && results.map((r) => {
        const threat = matchThreat(r.latin);
        const crop = catalogMatch(r.latin);
        return (
          <div key={r.latin} className={`card ${threat ? 'danger' : ''}`}>
            <div className="row">
              <div className="grow">
                <strong>{r.common || r.latin}</strong>
                <div className="muted small"><i>{r.latin}</i> · {r.family}</div>
              </div>
              <span className="score">{Math.round(r.score * 100)}%</span>
            </div>
            {threat && (
              <div className="threat">
                ⚠️ <b>Harmful {threat.kind}</b> ({threat.severity} risk): {threat.harm}
                <div><b>Control:</b> {threat.control}</div>
              </div>
            )}
            {crop && !threat && <div className="small">🌸 In your catalog as <b>{crop.name}</b>. {crop.tip}</div>}
            <div className="row gap">
              <button className="btn ghost" onClick={() => save(r.common || r.latin, `${r.latin} (${Math.round(r.score * 100)}% match)${threat ? `\nHarmful ${threat.kind}. Control: ${threat.control}` : ''}`, threat ? 'weed' : 'id')}>Save note</button>
              {crop && !threat && <button className="btn ghost" onClick={() => { addPlanting(crop.id); setSaved(`${crop.name} added to plan`); }}>+ Plan</button>}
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
          <button className="btn ghost" onClick={() => save(r.name, `Possible disease: ${r.name} (${Math.round(r.score * 100)}%)`, 'disease')}>Save note</button>
        </div>
      ))}
      {results && mode === 'disease' && results.length > 0 && (
        <button className="btn ghost" onClick={() => goTo('threats')}>Compare with the disease guide</button>
      )}
    </div>
  );
}
