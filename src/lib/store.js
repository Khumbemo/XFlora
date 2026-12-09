import { useEffect, useState } from 'react';

// State that persists in localStorage under "xflora:<key>".
export function useStored(key, initial) {
  const storageKey = `xflora:${key}`;
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch (e) {
      console.warn('XFlora: could not save', key, e);
    }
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
