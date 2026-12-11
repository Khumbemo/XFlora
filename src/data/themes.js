import { catalogMonth } from '../lib/recommend.js';

// Each theme sets the accent colours and the hero wallpaper.
export const THEMES = {
  forest: {
    wallpaper: '/wallpapers/forest.webp',
    small: '/wallpapers/small/forest.webp',
    vars: { '--logo-tile': '#e2f0d3', '--lime': '#8cb43a', '--lime-dark': '#6f9426', '--lime-soft': '#eef5dd', '--ink': '#1d1f1a', '--bg': '#f4f5f0' },
  },
  spring: {
    wallpaper: '/wallpapers/spring.webp',
    small: '/wallpapers/small/spring.webp',
    vars: { '--logo-tile': '#fde4ea', '--lime': '#d9637e', '--lime-dark': '#b4465f', '--lime-soft': '#fbe8ed', '--ink': '#2a2226', '--bg': '#faf5f6' },
  },
  summer: {
    wallpaper: '/wallpapers/summer.webp',
    small: '/wallpapers/small/summer.webp',
    vars: { '--logo-tile': '#fff0c4', '--lime': '#e0a526', '--lime-dark': '#a97810', '--lime-soft': '#fdf3da', '--ink': '#22201a', '--bg': '#faf7ef' },
  },
  autumn: {
    wallpaper: '/wallpapers/autumn.webp',
    small: '/wallpapers/small/autumn.webp',
    vars: { '--logo-tile': '#fde0cc', '--lime': '#d06a2c', '--lime-dark': '#a24d18', '--lime-soft': '#fbeadf', '--ink': '#241b16', '--bg': '#f8f3ee' },
  },
  winter: {
    wallpaper: '/wallpapers/winter.webp',
    small: '/wallpapers/small/winter.webp',
    vars: { '--logo-tile': '#deedf9', '--lime': '#4f8fb8', '--lime-dark': '#336d93', '--lime-soft': '#e4f0f7', '--ink': '#1a2029', '--bg': '#f2f5f8' },
  },
};

// Tiles shown in Settings. 'auto' (follow the season) stays valid for old settings but has no tile.
export const THEME_IDS = ['custom', 'forest', 'spring', 'summer', 'autumn', 'winter'];

// Season for today's date, using northern-hemisphere catalog months.
export function currentSeason(hemisphere, date = new Date()) {
  const m = catalogMonth(date.getMonth() + 1, hemisphere);
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

export function resolveTheme(themeId, hemisphere, custom) {
  if (themeId === 'custom' && custom?.src) return { id: 'custom', wallpaper: custom.src, vars: custom.vars };
  const id = themeId === 'auto' || !THEMES[themeId] ? currentSeason(hemisphere) : themeId;
  return { id, ...THEMES[id] };
}

// Wallpaper photos from Unsplash (free Unsplash License).
export const CREDITS = {
  forest: { author: 'Ty Fiero', url: 'https://unsplash.com/photos/a-close-up-of-a-fern-leaf-in-a-forest-5NqRChFKYVc' },
  spring: { author: 'Maud Bocquillod', url: 'https://unsplash.com/photos/pathway-between-cherry-blossoms-rzBvZs6mQWk' },
  summer: { author: 'Kristaps Ungurs', url: 'https://unsplash.com/photos/sunflowers-in-field-under-low-sun-oZDypWhABlg' },
  autumn: { author: 'Johannes Plenio', url: 'https://unsplash.com/photos/forest-heat-by-sunbeam-RwHv7LgeC7s' },
  winter: { author: 'Kevin Mueller', url: 'https://unsplash.com/photos/snowy-forest-path-with-sun-shining-through-trees-GulQlC2BJVc' },
};
