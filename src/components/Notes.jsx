import { useRef, useState } from 'react';
import { Camera, Save, Search, Trash2, NotebookPen } from 'lucide-react';
import { shrinkImage } from '../lib/store.js';
import { fmtDate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

const TAGS = ['general', 'id', 'weed', 'disease', 'harvest', 'customer'];

export default function Notes({ notes, setNotes, addNote }) {
  const t = useT();
  const fileRef = useRef();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [tag, setTag] = useState('general');
  const [photo, setPhoto] = useState(null);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [photoErr, setPhotoErr] = useState('');

  async function onFile(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setPhotoErr('');
    try { setPhoto((await shrinkImage(f, 360, 0.7)).dataUrl); } catch { setPhotoErr(t('photo.bad')); }
  }

  function submit(e) {
    e.preventDefault();
    if (!title.trim() && !text.trim()) return;
    addNote({ title: title.trim() || t('notes.untitled'), text, tag, photo });
    setTitle(''); setText(''); setPhoto(null);
  }

  const shown = notes.filter((n) =>
    (filter === 'all' || n.tag === filter) &&
    (!q || `${n.title} ${n.text}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="stack">
      <div className="hero-band slim">
        <div className="eyebrow">{t('notes.eyebrow')}</div>
        <h1>{t('notes.title')}</h1>
        <p>{t('notes.sub')}</p>
      </div>

      <form className="card" onSubmit={submit}>
        <h3>{t('notes.new')}</h3>
        <input value={title} placeholder={t('notes.titlePh')} onChange={(e) => setTitle(e.target.value)} />
        <textarea rows="3" value={text} placeholder={t('notes.textPh')} onChange={(e) => setText(e.target.value)} />
        <div className="row gap">
          <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Tag">
            {TAGS.map((x) => <option key={x} value={x}>{t(`tag.${x}`)}</option>)}
          </select>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
          <button type="button" className="btn ghost" onClick={() => fileRef.current.click()}>
            <Camera size={18} /> {photo ? t('notes.changePhoto') : t('notes.photo')}
          </button>
          <button className="btn"><Save size={18} /> {t('common.save')}</button>
        </div>
        {photo && <img className="thumb" src={photo} alt="" />}
        {photoErr && <p className="small error-text">{photoErr}</p>}
      </form>

      <div className="row gap">
        <div className="search grow">
          <Search size={18} />
          <input value={q} placeholder={t('notes.search')} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
          <option value="all">{t('common.all')}</option>
          {TAGS.map((x) => <option key={x} value={x}>{t(`tag.${x}`)}</option>)}
        </select>
      </div>

      {shown.length === 0 && (
        <div className="empty-state"><NotebookPen size={36} strokeWidth={1.5} /><p>{t('notes.empty')}</p></div>
      )}
      <div className="list">
        {shown.map((n) => (
          <div key={n.id} className="card row top">
            {n.photo && <img className="thumb" src={n.photo} alt="" />}
            <div className="grow">
              <strong>{n.title}</strong> <span className="badge">{t(`tag.${n.tag}`)}</span>
              <div className="muted small">{fmtDate(n.date)}</div>
              <p className="pre">{n.text}</p>
            </div>
            <button className="icon-btn" aria-label={t('common.delete')} onClick={() => setNotes((all) => all.filter((x) => x.id !== n.id))}>
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
