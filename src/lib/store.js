import { useEffect, useRef, useState } from 'react';

// Writes wait a moment so fast typing does not save on every letter. They are written at once
// when the app is hidden or closed, so nothing is lost.
const pending = new Map();
const NOT_LOADED = {};
let timer;
function flush() {
  clearTimeout(timer);
  timer = undefined;
  for (const [k, v] of pending) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
      console.warn('XFlora: could not save', k, e);
    }
  }
  pending.clear();
}
window.addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

// State that persists in localStorage under "xflora:<key>".
export function useStored(key, initial) {
  const storageKey = `xflora:${key}`;
  const loaded = useRef(NOT_LOADED);
  const [value, setValue] = useState(() => {
    if (pending.has(storageKey)) return pending.get(storageKey);
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return initial;
      loaded.current = JSON.parse(raw);
      return loaded.current;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    // Nothing to write when the value is exactly what was read from storage.
    if (value === loaded.current) return;
    loaded.current = NOT_LOADED;
    pending.set(storageKey, value);
    timer ??= setTimeout(flush, 300);
  }, [storageKey, value]);
  return [value, setValue];
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// Shrink a photo File to a JPEG Blob and a data URL no wider/taller than maxSize px.
export async function shrinkImage(file, maxSize = 1024, quality = 0.82) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
  return { blob, dataUrl: canvas.toDataURL('image/jpeg', quality) };
}
