import { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, LogIn, UserPlus, UserRound, ShieldCheck, Loader2, ArrowLeft, Languages } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { isOnline } from '../lib/supabase.js';
import Logo from './Logo.jsx';
import { TermsSheet } from './Terms.jsx';
import { LANGS, useT } from '../i18n/index.jsx';

function errorText(t, err) {
  const m = (err?.message || '').toLowerCase();
  if (m === 'offline') return t('auth.err.offline');
  if (m === 'not-admin') return t('admin.err.notAdmin');
  if (m.includes('invalid login')) return t('auth.err.invalid');
  if (m.includes('already registered') || m.includes('already been registered')) return t('auth.err.exists');
  if (m.includes('email not confirmed')) return t('auth.err.confirm');
  if (m.includes('password')) return t('auth.err.weak');
  return err?.message || String(err);
}

function Field({ icon: Icon, children }) {
  return <label className="auth-field"><Icon size={18} />{children}</label>;
}

function PasswordInput({ value, onChange, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <Field icon={Lock}>
      <input type={show ? 'text' : 'password'} required minLength={8} value={value} placeholder={placeholder}
        autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </Field>
  );
}

// Shown after opening a password-reset email link: choose a new password.
export function NewPasswordScreen() {
  const t = useT();
  const auth = useAuth();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try { await auth.updatePassword(password); } catch (err) { setError(errorText(t, err)); } finally { setBusy(false); }
  }
  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-brand"><Logo size={64} /><h1>XFlora</h1><p>{t('auth.newPasswordTitle')}</p></div>
        <form className="auth-form" onSubmit={submit}>
          <PasswordInput value={password} onChange={setPassword} placeholder={t('auth.password')} autoComplete="new-password" />
          <p className="muted small">{t('auth.passwordHint')}</p>
          {error && <div className="card error small">{error}</div>}
          <button className="btn big wide" disabled={busy}>{busy ? <Loader2 size={18} className="spin" /> : <Lock size={18} />} {t('auth.savePassword')}</button>
        </form>
      </div>
    </div>
  );
}

// Sign up / log in / guest. mode "admin" shows the separate admin log-in.
export default function AuthScreen({ lang, setLang, admin = false, onAdminMode, onExitAdmin }) {
  const t = useT();
  const auth = useAuth();
  const [tab, setTab] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [agree, setAgree] = useState(false);
  const [showRules, setShowRules] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(''); setInfo('');
    try {
      if (admin) await auth.signInAdmin({ email, password });
      else if (tab === 'login') await auth.signIn({ email, password });
      else {
        const r = await auth.signUp({ name: name.trim(), email, password });
        if (r.needsConfirm) { setInfo(t('auth.checkEmail')); setTab('login'); }
      }
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    setError(''); setInfo('');
    if (!email) { setError(t('auth.err.needEmail')); return; }
    try { await auth.resetPassword(email); setInfo(t('auth.resetSent')); } catch (err) { setError(errorText(t, err)); }
  }

  const signup = !admin && tab === 'signup';

  return (
    <div className={`auth ${admin ? 'admin' : ''}`}>
      <div className="auth-lang">
        <Languages size={16} />
        <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
          {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
      </div>

      <div className="auth-card">
        <div className="auth-brand">
          <Logo size={64} />
          <h1>XFlora</h1>
          <p>{admin ? t('admin.sub') : t('auth.tagline')}</p>
        </div>

        {admin ? (
          <div className="auth-admin-badge"><ShieldCheck size={18} /> {t('admin.title')}</div>
        ) : (
          <div className="seg">
            <button className={tab === 'login' ? 'on' : ''} onClick={() => { setTab('login'); setError(''); }}>{t('auth.login')}</button>
            <button className={tab === 'signup' ? 'on' : ''} onClick={() => { setTab('signup'); setError(''); }}>{t('auth.signup')}</button>
          </div>
        )}

        {!isOnline && <div className="card warn small">{t('auth.offline')}</div>}

        <form className="auth-form" onSubmit={submit}>
          {signup && (
            <Field icon={User}>
              <input required maxLength={60} value={name} placeholder={t('auth.name')} autoComplete="name" onChange={(e) => setName(e.target.value)} />
            </Field>
          )}
          <Field icon={Mail}>
            <input type="email" required value={email} placeholder={t('auth.email')} autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <PasswordInput value={password} onChange={setPassword} placeholder={t('auth.password')}
            autoComplete={signup ? 'new-password' : 'current-password'} />
          {signup && <p className="muted small">{t('auth.passwordHint')}</p>}
          {signup && (
            <label className="terms-check small">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required />
              <span>{t('terms.agreePrefix')} <button type="button" className="link" onClick={() => setShowRules(true)}>{t('terms.title')}</button></span>
            </label>
          )}

          {error && <div className="card error small">{error}</div>}
          {info && <div className="card ok small">{info}</div>}

          <button className="btn big wide" disabled={busy || !isOnline || (signup && !agree)}>
            {busy ? <Loader2 size={18} className="spin" />
              : admin ? <ShieldCheck size={18} />
                : signup ? <UserPlus size={18} /> : <LogIn size={18} />}
            {admin ? t('admin.login') : signup ? t('auth.createAccount') : t('auth.login')}
          </button>
          {!signup && <button type="button" className="link small center" onClick={forgot}>{t('auth.forgot')}</button>}
        </form>

        {admin ? (
          <button className="btn ghost wide" onClick={onExitAdmin}><ArrowLeft size={18} /> {t('admin.back')}</button>
        ) : (
          <>
            <div className="auth-or"><span>{t('auth.or')}</span></div>
            <button className="btn ghost wide" onClick={auth.continueAsGuest}><UserRound size={18} /> {t('auth.guest')}</button>
            <p className="muted small center">{t('auth.guestHint')}</p>
          </>
        )}
      </div>

      {showRules && (
        <TermsSheet onClose={() => setShowRules(false)}>
          <button type="button" className="btn wide" onClick={() => { setAgree(true); setShowRules(false); }}>{t('terms.agree')}</button>
        </TermsSheet>
      )}

      {!admin && (
        <button className="auth-admin-link" onClick={onAdminMode}><ShieldCheck size={14} /> {t('admin.link')}</button>
      )}
    </div>
  );
}
