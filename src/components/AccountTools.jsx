import { useEffect, useState } from 'react';
import { ScrollText, ChevronRight, UserX, Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { listBlocks, unblockUser, isOnline } from '../lib/gallery.js';
import { useStored } from '../lib/store.js';
import { useT } from '../i18n/index.jsx';
import { TermsSheet } from './Terms.jsx';

// Settings ▸ Account extras: community rules, blocked florists and account deletion.
export default function AccountTools() {
  const t = useT();
  const auth = useAuth();
  const [showRules, setShowRules] = useState(false);
  const [blocked, setBlocked] = useState([]);
  const [names] = useStored('gallery-blocked-names', {});
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const online = Boolean(auth.user);

  useEffect(() => {
    if (!online && isOnline) return;
    listBlocks().then(setBlocked).catch(() => setBlocked([]));
  }, [online]);

  async function unblock(id) {
    try { await unblockUser(id); setBlocked((b) => b.filter((x) => x !== id)); } catch (e) { setError(e.message || String(e)); }
  }

  async function remove() {
    setBusy(true); setError('');
    try { await auth.deleteAccount(); } catch (e) {
      setError(e.message === 'last-admin' ? t('account.lastAdmin') : (e.message || String(e)));
      setBusy(false);
    }
  }

  const word = t('account.deleteWord');

  return (
    <>
      <div className="card">
        <button className="settings-link" onClick={() => setShowRules(true)}>
          <ScrollText size={18} /> <span className="grow">{t('terms.title')}</span> <ChevronRight size={18} />
        </button>
      </div>

      {(online || !isOnline) && (
        <div className="card">
          <h3><UserX size={18} /> {t('block.listTitle')}</h3>
          {blocked.length === 0
            ? <p className="muted small">{t('block.none')}</p>
            : blocked.map((id) => (
              <div key={id} className="blocked-row">
                <span className="grow small">{names[id] || t('block.unknown')}</span>
                <button className="btn ghost sm" onClick={() => unblock(id)}>{t('block.unblock')}</button>
              </div>
            ))}
        </div>
      )}

      {online && (
        <div className="card danger-zone">
          <h3><Trash2 size={18} /> {t('account.delete')}</h3>
          <p className="small">{t('account.deleteInfo')}</p>
          {!confirming ? (
            <button className="btn ghost sm" onClick={() => setConfirming(true)}>{t('account.delete')}</button>
          ) : (
            <div className="stack">
              <p className="small"><AlertTriangle size={15} /> {t('account.deleteConfirm', { word })}</p>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label={t('account.deleteConfirm', { word })} autoCapitalize="characters" />
              <div className="row gap">
                <button className="btn danger sm" disabled={busy || typed.trim().toUpperCase() !== word.toUpperCase()} onClick={remove}>
                  {busy ? <Loader2 size={15} className="spin" /> : <Trash2 size={15} />} {t('account.deleteForever')}
                </button>
                <button className="btn ghost sm" disabled={busy} onClick={() => { setConfirming(false); setTyped(''); }}>{t('report.cancel')}</button>
              </div>
            </div>
          )}
          {error && <div className="card error small">{error}</div>}
        </div>
      )}

      {showRules && <TermsSheet onClose={() => setShowRules(false)} />}
    </>
  );
}
