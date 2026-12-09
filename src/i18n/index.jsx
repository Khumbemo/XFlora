import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { en } from './en.js';
import { setDateLocale } from '../lib/recommend.js';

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
  const [dict, setDict] = useState(() => cache[info.id] || en);
  useEffect(() => {
    let live = true;
    loadLang(info.id).then((d) => { if (live) setDict(d); }).catch(() => live && setDict(en));
    return () => { live = false; };
  }, [info.id]);
  const value = useMemo(() => {
    setDateLocale(info.locale);
    document.documentElement.lang = info.id;
    return { t: makeT(dict), lang: info.id };
  }, [dict, info]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useT = () => useContext(I18nContext).t;
