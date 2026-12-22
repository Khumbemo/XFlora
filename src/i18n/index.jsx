import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { en } from './en.js';
import { setDateLocale } from '../lib/recommend.js';
import { loadGuideText, applyGuideText } from './guideText.js';

export const LANGS = [
  { id: 'en', label: 'English', locale: 'en-GB' },
  { id: 'hi', label: 'हिन्दी', locale: 'hi-IN' },
  { id: 'zh', label: '中文 (普通话)', locale: 'zh-CN' },
  { id: 'ja', label: '日本語', locale: 'ja-JP' },
  { id: 'ko', label: '한국어', locale: 'ko-KR' },
  { id: 'fr', label: 'Français', locale: 'fr-FR' },
  { id: 'de', label: 'Deutsch', locale: 'de-DE' },
  { id: 'it', label: 'Italiano', locale: 'it-IT' },
  { id: 'es', label: 'Español', locale: 'es-ES' },
  { id: 'pt', label: 'Português', locale: 'pt-BR' },
];

// English ships with the app; every other language is its own file, downloaded only when picked.
const LOADERS = import.meta.glob('./lang/*.js', { import: 'default' });
const cache = { en };
export async function loadLang(lang) {
  if (cache[lang]) return cache[lang];
  const load = LOADERS[`./lang/${lang}.js`];
  cache[lang] = load ? await load() : en;
  return cache[lang];
}

function makeT(dict) {
  return (key, vars) => {
    let s = dict[key] ?? en[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
    return s;
  };
}

const I18nContext = createContext({ t: makeT(en), lang: 'en' });

export function I18nProvider({ lang, children }) {
  const info = LANGS.find((l) => l.id === lang) || LANGS[0];
  // The app's words and the guide's text arrive together, so a screen never mixes languages.
  const [loaded, setLoaded] = useState(() => ({ dict: cache[info.id] || en, guide: null, lang: info.id === 'en' ? 'en' : null }));
  useEffect(() => {
    let live = true;
    Promise.all([loadLang(info.id), loadGuideText(info.id).catch(() => null)])
      .then(([dict, guide]) => { if (live) setLoaded({ dict, guide, lang: info.id }); })
      .catch(() => live && setLoaded({ dict: en, guide: null, lang: 'en' }));
    return () => { live = false; };
  }, [info.id]);
  const { dict, guide } = loaded;
  const value = useMemo(() => {
    applyGuideText(guide);
    setDateLocale(info.locale);
    document.documentElement.lang = info.id;
    return { t: makeT(dict), lang: loaded.lang || 'en' };
  }, [dict, guide, info, loaded.lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useT = () => useContext(I18nContext).t;
// The language whose words are on screen now (changes once its files have loaded).
export const useLang = () => useContext(I18nContext).lang;
