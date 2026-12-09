import { shrinkImage } from './store.js';

// Turn a user's photo into a "Custom" theme: a compressed wallpaper plus
// accent colours picked from the photo's most vivid hue.
export async function makeCustomTheme(file) {
  const { dataUrl } = await shrinkImage(file, 1280, 0.72);
  const hue = await dominantHue(file);
  return { src: dataUrl, vars: paletteFromHue(hue) };
}

async function dominantHue(file) {
  const bmp = await createImageBitmap(file, { resizeWidth: 48, resizeHeight: 48, resizeQuality: 'medium' });
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const ctx = c.getContext('2d');
  ctx.drawImage(bmp, 0, 0, 48, 48);
  const px = ctx.getImageData(0, 0, 48, 48).data;
  const bins = Array.from({ length: 24 }, () => ({ w: 0, x: 0, y: 0 }));
  for (let i = 0; i < px.length; i += 4) {
    const [h, s, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
    const w = s * (1 - Math.abs(l - 0.5) * 2); // vivid, mid-light pixels count most
    if (w < 0.08) continue;
    const b = bins[Math.floor(h / 15) % 24];
    b.w += w; b.x += Math.cos((h * Math.PI) / 180) * w; b.y += Math.sin((h * Math.PI) / 180) * w;
  }
  const best = bins.reduce((a, b) => (b.w > a.w ? b : a));
  if (best.w < 1) return 340; // greyscale photo: fall back to XFlora pink
  return ((Math.atan2(best.y, best.x) * 180) / Math.PI + 360) % 360;
}

function paletteFromHue(h) {
  const hsl = (s, l) => `hsl(${Math.round(h)} ${s}% ${l}%)`;
  return {
    '--lime': hsl(62, 50),
    '--lime-dark': hsl(58, 36),
    '--lime-soft': hsl(70, 94),
    '--logo-tile': hsl(75, 91),
    '--ink': hsl(18, 12),
    '--bg': hsl(30, 97),
  };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}
