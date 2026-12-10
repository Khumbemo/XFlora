import { useRef, useState } from 'react';
import { Camera, Save, Search, Trash2, NotebookPen } from 'lucide-react';
import { shrinkImage } from '../lib/store.js';
import { fmtDate, parseDate, toISODate } from '../lib/recommend.js';
import { useT } from '../i18n/index.jsx';

const TAGS = ['general', 'id', 'weed', 'disease', 'harvest', 'customer'];

// Notes for one calendar day (`date`), or all of them when scope is 'all'.
export default function Notes({ date, scope, setScope, notes, setNotes, addNote }) {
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
    // A note for today keeps the time; one for another day is stamped at noon that day.
    const at = date === toISODate(new Date()) ? new Date() : parseDate(date);
    if (date !== toISODate(new Date())) at.setHours(12);
    addNote({ date: at.toISOString(), title: title.trim() || t('notes.untitled'), text, tag, photo });
    setTitle(''); setText(''); setPhoto(null);
  }

  const ofDay = notes.filter((n) => toISODate(new Date(n.date)) === date);
  const shown = (scope === 'day' ? ofDay : [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date)))).filter((n) =>
    scope === 'day' || ((filter === 'all' || n.tag === filter) &&
    (!q || `${n.title} ${n.text}`.toLowerCase().includes(q.toLowerCase()))));

  return (
    <>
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

      <div className="seg">
        <button className={scope === 'day' ? 'on' : ''} onClick={() => setScope('day')}>{t('plan.thisDay', { n: ofDay.length })}</button>
        <button className={scope === 'all' ? 'on' : ''} onClick={() => setScope('all')}>{t('plan.allDays', { n: notes.length })}</button>
      </div>

      {scope === 'all' && <div className="row gap">
        <div className="search grow">
          <Search size={18} />
          <input value={q} placeholder={t('notes.search')} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
          <option value="all">{t('common.all')}</option>
          {TAGS.map((x) => <option key={x} value={x}>{t(`tag.${x}`)}</option>)}
        </select>
      </div>}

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
    </>
  );
}
