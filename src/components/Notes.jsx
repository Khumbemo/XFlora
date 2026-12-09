import { useRef, useState } from 'react';
import { shrinkImage } from '../lib/store.js';
import { fmtDate } from '../lib/recommend.js';

const TAGS = ['general', 'id', 'weed', 'disease', 'harvest', 'customer'];

export default function Notes({ notes, setNotes, addNote }) {
  const fileRef = useRef();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [tag, setTag] = useState('general');
  const [photo, setPhoto] = useState(null);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');

  async function onFile(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) setPhoto((await shrinkImage(f, 360, 0.7)).dataUrl);
  }

  function submit(e) {
    e.preventDefault();
    if (!title.trim() && !text.trim()) return;
    addNote({ title: title.trim() || 'Note', text, tag, photo });
    setTitle(''); setText(''); setPhoto(null);
  }

  const shown = notes.filter((n) =>
    (filter === 'all' || n.tag === filter) &&
    (!q || `${n.title} ${n.text}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="stack">
      <form className="card" onSubmit={submit}>
        <h3>New note</h3>
        <input value={title} placeholder="Title" onChange={(e) => setTitle(e.target.value)} />
        <textarea rows="3" value={text} placeholder="What did you see, harvest or decide?" onChange={(e) => setText(e.target.value)} />
        <div className="row gap">
          <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Tag">
            {TAGS.map((t) => <option key={t}>{t}</option>)}
          </select>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
          <button type="button" className="btn ghost" onClick={() => fileRef.current.click()}>📷 {photo ? 'Change photo' : 'Photo'}</button>
          <button className="btn">Save</button>
        </div>
        {photo && <img className="thumb" src={photo} alt="Note attachment" />}
      </form>

      <div className="row gap">
        <input className="grow" value={q} placeholder="Search notes" onChange={(e) => setQ(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
          <option value="all">all</option>
          {TAGS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      {shown.length === 0 && <p className="muted">No notes yet.</p>}
      <div className="list">
        {shown.map((n) => (
          <div key={n.id} className="card row top">
            {n.photo && <img className="thumb" src={n.photo} alt="" />}
            <div className="grow">
              <strong>{n.title}</strong> <span className="badge">{n.tag}</span>
              <div className="muted small">{fmtDate(n.date)}</div>
              <p className="pre">{n.text}</p>
            </div>
            <button className="icon-btn" aria-label="Delete note" onClick={() => setNotes((all) => all.filter((x) => x.id !== n.id))}>🗑️</button>
          </div>
        ))}
      </div>
    </div>
  );
}
