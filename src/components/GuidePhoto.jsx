import { useState } from 'react';
import { PHOTOS } from '../data/photos.js';
import { useT } from '../i18n/index.jsx';

// A Guide picture. The photographer and licence show when `credit` is set (card open).
export default function GuidePhoto({ id, name, credit = false }) {
  const t = useT();
  const [bad, setBad] = useState(false);
  const p = PHOTOS[id];
  if (!p || bad) return null;
  return (
    <figure className="guide-photo">
      <img src={`/guide/${id}.webp`} alt={name} width="720" height="480" loading="lazy" decoding="async" onError={() => setBad(true)} />
      {credit && (
        <figcaption className="muted">
          <a href={p.page} target="_blank" rel="noreferrer">{t('photo.by', { name: p.by })}</a>
          {' · '}
          {p.licUrl ? <a href={p.licUrl} target="_blank" rel="noreferrer">{p.lic}</a> : p.lic}
        </figcaption>
      )}
    </figure>
  );
}
