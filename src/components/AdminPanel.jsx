import { useEffect, useState } from 'react';
import { ShieldCheck, LogOut, Images, Users, Heart, Trash2, RefreshCw, Loader2, Search, MapPin, Store, Flag, CheckCheck, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase.js';
import { listPosts, deletePost, listReports, dismissReports } from '../lib/gallery.js';
import { useAuth } from '../lib/auth.jsx';
import { fmtDate } from '../lib/recommend.js';
import { useBack } from '../lib/swipe.js';
import { useT } from '../i18n/index.jsx';

export default function AdminPanel({ onExit, onBack }) {
  const t = useT();
  const auth = useAuth();
  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true); setError('');
    try {
      const [p, u, r] = await Promise.all([
        listPosts(),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }).then(({ data, error: e }) => { if (e) throw e; return data; }),
        listReports(),
      ]);
      setPosts(p); setUsers(u); setReports(r);
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function remove(post) {
    if (!window.confirm(t('admin.confirmDelete', { name: post.flower }))) return;
    setBusyId(post.id);
    try { await deletePost(post); setPosts((p) => p.filter((x) => x.id !== post.id)); } catch (e) { setError(e.message); } finally { setBusyId(null); }
  }

  async function keep(post) {
    setBusyId(post.id);
    try { await dismissReports(post.id); setReports((r) => { const x = { ...r }; delete x[post.id]; return x; }); } catch (e) { setError(e.message); } finally { setBusyId(null); }
  }

  async function setRole(user, role) {
    if (user.id === auth.user?.id) return;
    if (!window.confirm(t(role === 'admin' ? 'admin.confirmPromote' : 'admin.confirmDemote', { name: user.display_name || user.id }))) return;
    setBusyId(user.id);
    const { error: e } = await supabase.rpc('set_role', { target: user.id, new_role: role });
    if (e) setError(e.message);
    else setUsers((u) => u.map((x) => (x.id === user.id ? { ...x, role } : x)));
    setBusyId(null);
  }

  useBack(() => { onBack(); return true; });
  async function signOut() { await auth.signOut(); onExit(); }

  const likes = posts.reduce((s, p) => s + (p.likes || 0), 0);
  const ql = q.toLowerCase();
  const reportCount = Object.values(reports).reduce((s, r) => s + r.count, 0);
  const shownPosts = posts.filter((p) => !q || `${p.flower} ${p.shop} ${p.location} ${p.caption}`.toLowerCase().includes(ql))
    .sort((a, b) => (reports[b.id]?.count || 0) - (reports[a.id]?.count || 0));
  const shownUsers = users.filter((u) => !q || `${u.display_name} ${u.shop} ${u.role}`.toLowerCase().includes(ql));

  return (
    <div className="app admin-app">
      <header className="topbar">
        <div className="brand"><ShieldCheck size={22} /><span>XFlora Admin</span></div>
        <div className="row gap-sm">
          <button className="btn ghost sm light" onClick={onBack}><ArrowLeft size={16} /> {t('admin.backToApp')}</button>
          <button className="btn ghost sm light" onClick={signOut}><LogOut size={16} /> {t('admin.signOut')}</button>
        </div>
      </header>
      <main className="content">
        <div className="stack">
          <div className="hero-band slim">
            <div className="eyebrow">{t('admin.title')}</div>
            <h1>{t('admin.welcome', { name: auth.displayName })}</h1>
            <p>{t('admin.panelSub')}</p>
          </div>

          <div className="stat-grid">
            <div className="card stat"><Images size={20} /><b>{posts.length}</b><span>{t('admin.posts')}</span></div>
            <div className="card stat"><Users size={20} /><b>{users.length}</b><span>{t('admin.users')}</span></div>
            <div className="card stat"><Heart size={20} /><b>{likes}</b><span>{t('admin.likes')}</span></div>
            <div className={`card stat ${reportCount ? 'alert' : ''}`}><Flag size={20} /><b>{reportCount}</b><span>{t('admin.reports')}</span></div>
          </div>

          <div className="seg">
            <button className={tab === 'posts' ? 'on' : ''} onClick={() => setTab('posts')}><Images size={17} /> {t('admin.posts')}</button>
            <button className={tab === 'users' ? 'on' : ''} onClick={() => setTab('users')}><Users size={17} /> {t('admin.users')}</button>
          </div>

          <div className="row gap">
            <div className="search grow"><Search size={18} /><input value={q} placeholder={t('admin.search')} onChange={(e) => setQ(e.target.value)} /></div>
            <button className="btn ghost" onClick={load} aria-label={t('gallery.refresh')}><RefreshCw size={18} className={loading ? 'spin' : ''} /></button>
          </div>

          {error && <div className="card error">{error}</div>}

          {tab === 'posts' && (
            <div className="gallery-grid">
              {shownPosts.map((p) => (
                <article key={p.id} className={`post ${reports[p.id] ? 'flagged' : ''}`}>
                  <img src={p.image_url} alt={p.flower} loading="lazy" />
                  <div className="post-body">
                    {reports[p.id] && (
                      <div className="flag-note small">
                        <Flag size={14} /> {t('admin.reportedTimes', { n: reports[p.id].count })}: {reports[p.id].reasons.map((r) => t(`report.reason.${r}`)).join(', ')}
                      </div>
                    )}
                    <strong>{p.flower}</strong>
                    {p.caption && <p className="small">{p.caption}</p>}
                    <div className="meta">
                      {p.shop && <span><Store size={14} /> {p.shop}</span>}
                      {p.location && <span><MapPin size={14} /> {p.location}</span>}
                      <span><Heart size={14} /> {p.likes || 0}</span>
                    </div>
                    <div className="muted small">{fmtDate(p.created_at)}</div>
                    {reports[p.id] && (
                      <button className="btn ghost sm" disabled={busyId === p.id} onClick={() => keep(p)}><CheckCheck size={16} /> {t('admin.keep')}</button>
                    )}
                    <button className="btn ghost sm danger-text" disabled={busyId === p.id} onClick={() => remove(p)}>
                      {busyId === p.id ? <Loader2 size={16} className="spin" /> : <Trash2 size={16} />} {t('common.delete')}
                    </button>
                  </div>
                </article>
              ))}
              {!loading && shownPosts.length === 0 && <div className="empty-state"><Images size={36} /><p>{t('admin.noPosts')}</p></div>}
            </div>
          )}

          {tab === 'users' && (
            <div className="list">
              {shownUsers.map((u) => (
                <div key={u.id} className="card row">
                  <div className="avatar">{(u.display_name || '?').slice(0, 1).toUpperCase()}</div>
                  <div className="grow">
                    <strong>{u.display_name || '—'}</strong> <span className={`badge ${u.role === 'admin' ? 'admin' : ''}`}>{t(`role.${u.role}`)}</span>
                    <div className="muted small">{u.shop && <>{u.shop} · </>}{t('admin.joined', { date: fmtDate(u.created_at) })}</div>
                  </div>
                  {u.id !== auth.user?.id && (
                    <button className="btn ghost sm" disabled={busyId === u.id} onClick={() => setRole(u, u.role === 'admin' ? 'florist' : 'admin')}>
                      {u.role === 'admin' ? t('admin.demote') : t('admin.promote')}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
