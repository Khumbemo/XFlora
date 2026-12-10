import React from 'react';
import { Capacitor } from '@capacitor/core';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { loadLang } from './i18n/index.jsx';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/playfair-display';
import '@fontsource-variable/playfair-display/wght-italic.css';
import './styles.css';

// Load the saved language before the first paint, so the app never flashes English.
let lang = 'en';
try { lang = JSON.parse(localStorage.getItem('xflora:settings'))?.lang || 'en'; } catch { /* first run */ }
const langReady = loadLang(lang).catch(() => {});

// Browser: offline cache via the service worker. Store apps: style the phone status bar instead.
if (Capacitor.isNativePlatform()) {
  document.documentElement.classList.add('native');
  import('@capacitor/status-bar').then(({ StatusBar, Style }) => StatusBar.setStyle({ style: Style.Dark })).catch(() => {});
} else {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true })).catch(() => {});
}

// Not a top-level await: older Android WebViews cannot run one.
langReady.then(() => createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
));
