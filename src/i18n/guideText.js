// Guide text (flower names, tips, care notes, meanings, weeds, pests and diseases) in the
// user's language. English is in the data files; every other language is its own file in
// ./guide/, downloaded only when that language is picked.
//
// Each file exports { flowers: { id: [name, tip, stage, condition, careTip, meaning] },
//                     threats: { id: [name, signs, harm, control] } }.
// A missing entry or an empty string keeps the English text.

import { FLOWERS, FLOWERS_AZ } from '../data/flowers.js';
import { CARE } from '../data/care.js';
import { MEANINGS } from '../data/meanings.js';
import { THREATS } from '../data/threats.js';

const LOADERS = import.meta.glob('./guide/*.js', { import: 'default' });
const cache = {};

export async function loadGuideText(lang) {
  if (lang === 'en') return null;
  if (lang in cache) return cache[lang];
  const load = LOADERS[`./guide/${lang}.js`];
  cache[lang] = load ? await load() : null;
  return cache[lang];
}

// The English text, saved the first time a translation is applied.
const english = { flowers: {}, care: {}, meanings: { ...MEANINGS }, threats: {} };
let saved = false;
function saveEnglish() {
  if (saved) return;
  saved = true;
  for (const f of FLOWERS) english.flowers[f.id] = { name: f.name, tip: f.tip };
  for (const [id, c] of Object.entries(CARE)) english.care[id] = { stage: c.stage, condition: c.condition, tip: c.tip };
  for (const t of THREATS) english.threats[t.id] = { name: t.name, signs: t.signs, harm: t.harm, control: t.control };
}

let current = null;

// Put the language's guide text into the shared data (null = English).
export function applyGuideText(text) {
  if (text === current) return;
  current = text;
  saveEnglish();
  const pick = (tr, en) => (tr && tr.trim() ? tr : en);
  for (const f of FLOWERS) {
    const tr = text?.flowers?.[f.id] || [];
    const en = english.flowers[f.id];
    f.name = pick(tr[0], en.name);
    f.tip = pick(tr[1], en.tip);
    f.nameEn = en.name;
    const c = CARE[f.id];
    if (c) {
      const ce = english.care[f.id];
      c.stage = pick(tr[2], ce.stage);
      c.condition = pick(tr[3], ce.condition);
      c.tip = pick(tr[4], ce.tip);
    }
    if (english.meanings[f.id]) MEANINGS[f.id] = pick(tr[5], english.meanings[f.id]);
  }
  for (const t of THREATS) {
    const tr = text?.threats?.[t.id] || [];
    const en = english.threats[t.id];
    t.name = pick(tr[0], en.name);
    t.signs = pick(tr[1], en.signs);
    t.harm = pick(tr[2], en.harm);
    t.control = pick(tr[3], en.control);
    t.nameEn = en.name;
  }
  // Keep A–Z lists in order for the new names.
  FLOWERS_AZ.sort((a, b) => a.name.localeCompare(b.name));
}
