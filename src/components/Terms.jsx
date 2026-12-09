import { useEffect } from 'react';
import { ScrollText, X } from 'lucide-react';
import { useT } from '../i18n/index.jsx';

const RULES = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'];

// The community rules every florist accepts before sharing in the gallery.
export function CommunityRules() {
  const t = useT();
  return (
    <div className="terms">
      <p className="small">{t('terms.intro')}</p>
      <ol className="small">{RULES.map((r) => <li key={r}>{t(`terms.${r}`)}</li>)}</ol>
      <p className="muted small">{t('terms.enforce')}</p>
    </div>
  );
}

// Full-screen sheet with the rules; closes on the X, the backdrop or Escape.
export function TermsSheet({ onClose, children }) {
  const t = useT();
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t('terms.title')} onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <h3 className="grow"><ScrollText size={18} /> {t('terms.title')}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('gallery.close')}><X size={18} /></button>
        </div>
        <CommunityRules />
        {children}
      </div>
    </div>
  );
}
