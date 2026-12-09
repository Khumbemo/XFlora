import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Heart, MapPin, Store, Search, Send, RefreshCw, Phone, Tag, Loader2, CloudOff, Images, X, LogIn, Trash2, Flag, UserX } from 'lucide-react';
import { listPosts, createPost, likePost, deletePost, subscribe, isOnline, reportPost, REPORT_REASONS, listBlocks, blockUser } from '../lib/gallery.js';
import { TermsSheet } from './Terms.jsx';
import { useAuth } from '../lib/auth.jsx';
import { shrinkImage, useStored } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';

function timeAgo(t, iso) {
  const mins = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (mins < 1) return t('time.now');
  if (mins < 60) return t('time.min', { n: mins });
  if (mins < 1440) return t('time.hour', { n: Math.floor(mins / 60) });
  return t('time.day', { n: Math.floor(mins / 1440) });
}

const EMPTY = { flower: '', caption: '', location: '', price: '', contact: '' };

export default function Gallery({ settings }) {
  const t = useT();
  const auth = useAuth();
  const canPost = !isOnline || Boolean(auth.user);
  const fileRef = useRef();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [shop, setShop] = useStored('gallery-shop', settings.farmName || auth.profile?.shop || auth.displayName || '');
  const [image, setImage] = useState(null);
  const [posting, setPosting] = useState(false);
  const [q, setQ] = useState('');
  const [liked, setLiked] = useStored('gallery-liked', {});
  const [reported, setReported] = useStored('gallery-reported', {});
  const [reporting, setReporting] = useState(null); // { id, reason, busy }
  const [blocked, setBlocked] = useState([]);
  const [, setBlockedNames] = useStored('gallery-blocked-names', {});
  const [askTerms, setAskTerms] = useState(false);
  const [accepting, setAccepting] = useState(false);

  async function load() {
    setLoading(true); setError('');
    try { setPosts(await listPosts()); } catch (e) { setError(e.message || String(e)); } finally { setLoading(false); }
  }

  useEffect(() => {
    if (!auth.user) { setBlocked([]); return; }
    listBlocks().then(setBlocked).catch(() => setBlocked([]));
  }, [auth.user]);

  useEffect(() => {
    load();
    return subscribe((row) => setPosts((p) => (p.some((x) => x.id === row.id) ? p : [row, ...p])));
  }, []);

  async function onFile(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try { setImage(await shrinkImage(f, 1200, 0.8)); } catch { setError(t('photo.bad')); }
  }

  async function submit(e) {
    e.preventDefault();
    if (!image || !form.flower.trim()) { setMsg(t('gallery.needPhoto')); return; }
    setPosting(true); setMsg(''); setError('');
    try {
      const clean = Object.fromEntries(Object.entries({ ...form, shop }).map(([k, v]) => [k, v.trim()]));
      const row = await createPost(clean, image);
      setPosts((p) => [row, ...p.filter((x) => x.id !== row.id)]);
      setForm(EMPTY); setImage(null); setShowForm(false);
      setMsg(t('gallery.posted'));
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setPosting(false);
    }
  }

  async function like(id) {
    if (liked[id]) return;
    setLiked((l) => ({ ...l, [id]: true }));
    setPosts((p) => p.map((x) => (x.id === id ? { ...x, likes: (x.likes || 0) + 1 } : x)));
    try { await likePost(id); } catch { /* keep optimistic count */ }
  }

  async function remove(post) {
    if (!window.confirm(t('admin.confirmDelete', { name: post.flower }))) return;
    try { await deletePost(post); setPosts((p) => p.filter((x) => x.id !== post.id)); } catch (err) { setError(err.message || String(err)); }
  }

  async function sendReport() {
    setReporting((r) => ({ ...r, busy: true }));
    try {
      await reportPost(reporting.id, reporting.reason);
      setReported((x) => ({ ...x, [reporting.id]: true }));
      setReporting(null);
      setMsg(t('report.thanks'));
    } catch (err) {
      setReporting((r) => ({ ...r, busy: false }));
      setError(err.message || String(err));
    }
  }

  function openForm() {
    if (showForm) { setShowForm(false); return; }
    if (!auth.termsAccepted) { setAskTerms(true); return; }
    setShowForm(true);
  }

  async function agreeTerms() {
    setAccepting(true); setError('');
    try { await auth.acceptTerms(); setAskTerms(false); setShowForm(true); } catch (err) { setError(err.message || String(err)); } finally { setAccepting(false); }
  }

  async function block(post) {
    const name = post.shop || post.flower;
    if (!window.confirm(t('block.confirm', { name }))) return;
    try {
      await blockUser(post.user_id);
      setBlocked((b) => [...b, post.user_id]);
      setBlockedNames((n) => ({ ...n, [post.user_id]: name }));
      setMsg(t('block.done', { name }));
    } catch (err) { setError(err.message || String(err)); }
  }

  const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });
  const shown = posts.filter((p) => !blocked.includes(p.user_id)).filter((p) => !q || `${p.flower} ${p.caption} ${p.shop} ${p.location}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="stack">
      <div className="hero-band">
        <div className="eyebrow">{t('gallery.eyebrow')}</div>
        <h1>{t('gallery.title')}</h1>
        <p>{t('gallery.sub')}</p>
        <div className="actions">
          {canPost ? (
          <button className="btn big" onClick={openForm}>
            {showForm ? <><X size={18} /> {t('gallery.close')}</> : <><ImagePlus size={18} /> {t('gallery.share')}</>}
          </button>
          ) : (
            <button className="btn big" onClick={auth.signOut}><LogIn size={18} /> {t('gallery.signInToPost')}</button>
          )}
        </div>
      </div>

      {!isOnline && <div className="card warn row"><CloudOff size={20} /><span className="grow small">{t('gallery.offline')}</span></div>}

      {showForm && (
        <form className="card" onSubmit={submit}>
          <h3>{t('gallery.share')}</h3>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
          {image
            ? <img className="photo" src={image.dataUrl} alt="" onClick={() => fileRef.current.click()} />
            : <button type="button" className="photo empty" onClick={() => fileRef.current.click()}><ImagePlus size={40} strokeWidth={1.5} /><span>{t('gallery.photo')}</span></button>}
          <div className="form">
            <label>{t('gallery.flower')} *<input required maxLength={80} {...field('flower')} /></label>
            <label>{t('gallery.shop')}<input maxLength={80} value={shop} onChange={(e) => setShop(e.target.value)} /></label>
            <label>{t('gallery.location')}<input maxLength={80} {...field('location')} /></label>
            <label>{t('gallery.price')}<input maxLength={40} {...field('price')} /></label>
            <label>{t('gallery.contact')}<input maxLength={120} {...field('contact')} /></label>
          </div>
          <label className="form-label">{t('gallery.caption')}
            <textarea rows="3" maxLength={500} placeholder={t('gallery.captionPh')} {...field('caption')} />
          </label>
          <p className="muted small">{t('gallery.publicWarn')}</p>
          <button className="btn" disabled={posting}>
            {posting ? <><Loader2 size={18} className="spin" /> {t('gallery.posting')}</> : <><Send size={18} /> {t('gallery.post')}</>}
          </button>
        </form>
      )}

      {askTerms && (
        <TermsSheet onClose={() => setAskTerms(false)}>
          <button type="button" className="btn wide" disabled={accepting} onClick={agreeTerms}>
            {accepting ? <Loader2 size={18} className="spin" /> : null} {t('terms.agree')}
          </button>
        </TermsSheet>
      )}

      {msg && <div className="card ok">{msg}</div>}
      {error && <div className="card error">{error}</div>}

      <div className="row gap">
        <div className="search grow">
          <Search size={18} />
          <input value={q} placeholder={t('gallery.search')} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn ghost" onClick={load} aria-label={t('gallery.refresh')}><RefreshCw size={18} className={loading ? 'spin' : ''} /></button>
      </div>

      {!loading && shown.length === 0 && (
        <div className="empty-state"><Images size={36} strokeWidth={1.5} /><p>{t('gallery.empty')}</p></div>
      )}

      <div className="gallery-grid">
        {shown.map((p) => (
          <article key={p.id} className="post">
            <img src={p.image_url} alt={p.flower} loading="lazy" />
            <div className="post-body">
              <div className="row">
                <strong className="grow">{p.flower}</strong>
                <button className={`like ${liked[p.id] ? 'on' : ''}`} onClick={() => like(p.id)} aria-label={t('gallery.like')}
                  disabled={isOnline && !auth.user} title={isOnline && !auth.user ? t('gallery.signInToPost') : undefined}>
                  <Heart size={18} fill={liked[p.id] ? 'currentColor' : 'none'} /> {p.likes || 0}
                </button>
              </div>
              {p.caption && <p className="small">{p.caption}</p>}
              <div className="meta">
                {p.shop && <span><Store size={14} /> {p.shop}</span>}
                {p.location && <span><MapPin size={14} /> {p.location}</span>}
                {p.price && <span><Tag size={14} /> {p.price}</span>}
                {p.contact && <span><Phone size={14} /> {p.contact}</span>}
              </div>
              <div className="row">
                <span className="muted small grow">{timeAgo(t, p.created_at)}</span>
                {!(auth.user && p.user_id === auth.user.id) && (auth.user || !isOnline) && (
                  reported[p.id]
                    ? <span className="muted small reported"><Flag size={13} /> {t('report.done')}</span>
                    : <button className="icon-btn" aria-label={t('report.button')} title={t('report.button')} onClick={() => setReporting({ id: p.id, reason: REPORT_REASONS[0] })}><Flag size={16} /></button>
                )}
                {auth.user && p.user_id && p.user_id !== auth.user.id && (
                  <button className="icon-btn" aria-label={t('block.button')} title={t('block.button')} onClick={() => block(p)}><UserX size={16} /></button>
                )}
                {((auth.user && p.user_id === auth.user.id) || auth.isAdmin || !isOnline) && (
                  <button className="icon-btn" aria-label={t('common.delete')} onClick={() => remove(p)}><Trash2 size={16} /></button>
                )}
              </div>
              {reporting?.id === p.id && (
                <div className="report-box">
                  <strong className="small">{t('report.title')}</strong>
                  <div className="report-reasons">
                    {REPORT_REASONS.map((r) => (
                      <label key={r} className="small">
                        <input type="radio" name={`reason-${p.id}`} checked={reporting.reason === r} onChange={() => setReporting((x) => ({ ...x, reason: r }))} />
                        {t(`report.reason.${r}`)}
                      </label>
                    ))}
                  </div>
                  <div className="row gap">
                    <button className="btn sm" disabled={reporting.busy} onClick={sendReport}>{reporting.busy ? <Loader2 size={15} className="spin" /> : <Flag size={15} />} {t('report.send')}</button>
                    <button className="btn ghost sm" onClick={() => setReporting(null)}>{t('report.cancel')}</button>
                  </div>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
