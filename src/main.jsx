import React from 'react';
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
await loadLang(lang).catch(() => {});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
