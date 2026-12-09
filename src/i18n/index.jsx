import { createContext, useContext, useMemo } from 'react';
import { en } from './en.js';
import { OTHER } from './translations.js';
import { AUTH_STRINGS } from './translations-auth.js';
import { HELP_STRINGS } from './translations-help.js';
import { CUSTOM_STRINGS } from './translations-custom.js';
import { TOOLS_STRINGS } from './translations-tools.js';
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

const DICTS = { en };
for (const [lang, dict] of Object.entries(OTHER)) DICTS[lang] = { ...dict, ...AUTH_STRINGS[lang], ...HELP_STRINGS[lang], ...CUSTOM_STRINGS[lang], ...TOOLS_STRINGS[lang] };

function makeT(lang) {
  const dict = DICTS[lang] || en;
  return (key, vars) => {
    let s = dict[key] ?? en[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
    return s;
  };
}

const I18nContext = createContext({ t: makeT('en'), lang: 'en' });

export function I18nProvider({ lang, children }) {
  const value = useMemo(() => {
    const info = LANGS.find((l) => l.id === lang) || LANGS[0];
    setDateLocale(info.locale);
    document.documentElement.lang = info.id;
    return { t: makeT(info.id), lang: info.id };
  }, [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useT = () => useContext(I18nContext).t;
