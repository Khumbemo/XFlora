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

const FINISHED = 3300; // ms until the last part (the tagline) has fully appeared
const HOLD = 1200; // ms the finished picture stays on screen

function rand(min, max) { return min + Math.random() * (max - min); }

// It waits until the photos are loaded and the screen is really visible, always plays to
// the end, and loads the app behind it (onReady) only once nothing is moving any more.
export default function Splash({ onReady, onDone }) {
  const t = useT();
  const [playing, setPlaying] = useState(false);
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
    let live = true;
    let frame;
    const photos = SEASONS.map(({ id }) => {
      const img = new Image();
      img.src = `/wallpapers/small/${id}.webp`;
      return img.decode().catch(() => {});
    });
    Promise.race([Promise.all(photos), new Promise((r) => setTimeout(r, 2500))]).then(() => {
      if (live) frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => setPlaying(true)); });
    });
    return () => { live = false; cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    const end = reduced ? 300 : FINISHED;
    const hold = reduced ? 2000 : HOLD;
    const ids = [
      setTimeout(onReady, end + 100),
      setTimeout(() => setLeaving(true), end + hold),
      setTimeout(onDone, end + hold + 650),
    ];
    return () => ids.forEach(clearTimeout);
  }, [playing, reduced, onReady, onDone]);

  return (
    <div className={`splash ${leaving ? 'leaving' : ''} ${reduced ? 'reduced' : ''} ${playing ? '' : 'waiting'}`} role="presentation">
      <div className="splash-particles" aria-hidden="true">
        {particles.map((p) => <span key={p.key} className={`sp ${p.kind} from-${p.corner}`} style={p.style} />)}
      </div>

      <div className="splash-flower" aria-hidden="true">
        {SEASONS.map((s) => (
          <div key={s.id} className={`splash-petal ${s.corner}`} style={{ backgroundImage: `url(/wallpapers/small/${s.id}.webp)` }} />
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
