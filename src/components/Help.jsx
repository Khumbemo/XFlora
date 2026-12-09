import { useState } from 'react';
import {
  Rocket, CalendarDays, Sprout, ScanLine, ShieldAlert, Images, NotebookPen, Palette, UserRound, HardDrive,
  MessageCircleQuestion, Search, ChevronDown, ArrowRight, ArrowLeft,
} from 'lucide-react';
import { useT } from '../i18n/index.jsx';

// Help guide: one topic per tool. Each topic's steps live in one translated
// string, one step per line. `go` is the screen the "Open" button jumps to.
const TOPICS = [
  { id: 'start', Icon: Rocket, go: 'settings' },
  { id: 'calendar', Icon: CalendarDays, go: 'today' },
  { id: 'plan', Icon: Sprout, go: 'plan' },
  { id: 'identify', Icon: ScanLine, go: 'identify' },
  { id: 'threats', Icon: ShieldAlert, go: 'threats' },
  { id: 'gallery', Icon: Images, go: 'gallery' },
  { id: 'notes', Icon: NotebookPen, go: 'notes' },
  { id: 'appearance', Icon: Palette, go: 'settings' },
  { id: 'account', Icon: UserRound, go: 'settings' },
  { id: 'data', Icon: HardDrive, go: 'settings' },
  { id: 'faq', Icon: MessageCircleQuestion },
];

export default function Help({ goTo }) {
  const t = useT();
  const [open, setOpen] = useState('start');
  const [q, setQ] = useState('');
  const ql = q.trim().toLowerCase();

  const topics = TOPICS.map((tp) => ({
    ...tp,
    title: t(`help.${tp.id}.title`),
    steps: t(`help.${tp.id}.steps`).split('\n').filter(Boolean),
  })).filter((tp) => !ql || `${tp.title} ${tp.steps.join(' ')}`.toLowerCase().includes(ql));

  return (
    <div className="stack">
      <div className="hero-band slim">
        <div className="eyebrow">{t('help.eyebrow')}</div>
        <h1>{t('help.title')}</h1>
        <p>{t('help.sub')}</p>
      </div>

      <div className="row gap">
        <button className="btn ghost" onClick={() => goTo('settings')} aria-label={t('common.settings')}><ArrowLeft size={18} /></button>
        <div className="search grow"><Search size={18} /><input value={q} placeholder={t('help.search')} onChange={(e) => setQ(e.target.value)} /></div>
      </div>

      <div className="help-list">
        {topics.map(({ id, Icon, go, title, steps }) => {
          const isOpen = open === id || Boolean(ql);
          return (
            <div key={id} className={`card help-topic ${isOpen ? 'open' : ''}`}>
              <button className="help-head" onClick={() => setOpen(open === id ? '' : id)} aria-expanded={isOpen}>
                <span className="help-icon"><Icon size={19} /></span>
                <strong className="grow">{title}</strong>
                <ChevronDown size={18} className="chev" />
              </button>
              {isOpen && (
                <div className="help-body">
                  {id === 'faq' ? (
                    <dl className="faq">
                      {steps.map((line) => {
                        const cut = line.search(/[?？]/) + 1;
                        return (
                          <div key={line}>
                            <dt>{line.slice(0, cut)}</dt>
                            <dd>{line.slice(cut).trim()}</dd>
                          </div>
                        );
                      })}
                    </dl>
                  ) : (
                    <ol className="help-steps">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
                  )}
                  {go && (
                    <button className="btn ghost sm" onClick={() => goTo(go, go === 'threats' ? 'threats' : null)}>
                      {t('help.open', { name: t(go === 'today' ? 'nav.calendar' : go === 'threats' ? 'nav.weeds' : go === 'settings' ? 'common.settings' : `nav.${go}`) })} <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {topics.length === 0 && <div className="empty-state"><Search size={32} /><p>{t('help.noMatch')}</p></div>}
      </div>
    </div>
  );
}
