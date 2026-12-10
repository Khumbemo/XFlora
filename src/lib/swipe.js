// Swiping left or right anywhere on a page, and the phone's own back swipe, move between tabs.
import { useEffect, useRef } from 'react';
import { onBack, leaveApp } from './native.js';

// Places where a sideways drag already means something else.
function ownsSwipe(el, stop) {
  if (el.closest('input, textarea, select, .sheet-backdrop')) return true;
  for (let n = el; n && n !== stop; n = n.parentElement) {
    if (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
  }
  return false;
}

// step(1) opens the next tab, step(-1) the one before.
export function useSwipe(ref, step) {
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    const el = ref.current;
    let s = null;
    const settle = (from) => {
      el.style.transform = '';
      if (from) el.animate([{ transform: `translate3d(${from}px,0,0)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
    };
    const start = (e) => {
      if (e.touches.length !== 1) { if (s?.on) settle(s.dx); s = null; return; }
      const { clientX: x, clientY: y, target } = e.touches[0];
      s = ownsSwipe(target, el) ? null : { x, y, at: e.timeStamp, dx: 0, on: false };
    };
    const move = (e) => {
      if (!s) return;
      const dx = e.touches[0].clientX - s.x;
      const dy = e.touches[0].clientY - s.y;
      if (!s.on) {
        if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
        if (Math.abs(dx) < Math.abs(dy) * 1.3) { s = null; return; } // an ordinary up/down scroll
        s.on = true;
      }
      s.dx = dx;
      el.style.transform = `translate3d(${dx}px,0,0)`;
    };
    const end = (e) => {
      if (!s?.on) { s = null; return; }
      const { dx, at } = s;
      s = null;
      const fast = Math.abs(dx) / Math.max(1, e.timeStamp - at) > 0.4 && Math.abs(dx) > 30;
      if (e.type === 'touchend' && (fast || Math.abs(dx) > 80)) { el.style.transform = ''; latest.current(dx < 0 ? 1 : -1); } else settle(dx);
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: true });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, [ref]);
}

// handler('left' | 'right' | null): the screen edge the back swipe came from, or null for a back button.
// Return false to leave the app.
export function useBack(handler) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => onBack((edge) => {
    const sheet = document.querySelector('.sheet-backdrop');
    if (sheet) { sheet.click(); return; }
    if (latest.current(edge) === false) leaveApp();
  }), []);
}
