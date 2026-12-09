import { useEffect, useMemo, useState } from 'react';
import { useT } from '../i18n/index.jsx';

// Opening animation: the four season photos fly in from the corners as petals,
// meet in the middle to form the XFlora flower, then the app is revealed.
const SEASONS = [
  { id: 'spring', corner: 'tl', particle: 'blossom' },
  { id: 'summer', corner: 'tr', particle: 'sunpetal' },
  { id: 'autumn', corner: 'bl', particle: 'leaf' },
  { id: 'winter', corner: 'br', particle: 'snow' },
];

const DURATION = 3400; // ms until the app starts to show

function rand(min, max) { return min + Math.random() * (max - min); }

export default function Splash({ onDone }) {
  const t = useT();
  const [leaving, setLeaving] = useState(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Small petals, leaves and snowflakes drifting from each corner to the centre.
  const particles = useMemo(() => SEASONS.flatMap((s) =>
    [...Array(9)].map((_, i) => ({
      key: `${s.id}${i}`,
      kind: s.particle,
      corner: s.corner,
      style: {
        '--dx': `${rand(-14, 14)}vw`,
        '--dy': `${rand(-14, 14)}vh`,
        '--rot': `${rand(-540, 540)}deg`,
        '--size': `${rand(10, 22)}px`,
        animationDelay: `${rand(0, 1400)}ms`,
        animationDuration: `${rand(1500, 2300)}ms`,
      },
    }))), []);

  useEffect(() => {
    const total = reduced ? 600 : DURATION;
    const t1 = setTimeout(() => setLeaving(true), total);
    const t2 = setTimeout(onDone, total + 650);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone, reduced]);

  const skip = () => { setLeaving(true); setTimeout(onDone, 400); };

  return (
    <div className={`splash ${leaving ? 'leaving' : ''} ${reduced ? 'reduced' : ''}`} onClick={skip} role="presentation">
      <div className="splash-particles" aria-hidden="true">
        {particles.map((p) => <span key={p.key} className={`sp ${p.kind} from-${p.corner}`} style={p.style} />)}
      </div>

      <div className="splash-flower" aria-hidden="true">
        {SEASONS.map((s) => (
          <div key={s.id} className={`splash-petal ${s.corner}`} style={{ backgroundImage: `url(/wallpapers/${s.id}.jpg)` }} />
        ))}
        <div className="splash-core" />
      </div>

      <div className="splash-title">
        <h1>XFlora</h1>
        <p>{t('splash.tagline')}</p>
      </div>
    </div>
  );
}
