// Planting times for warm climates.
//
// The catalog's sow and bloom months (flowers.js) are for a temperate climate with cold
// winters. In a subtropical climate (mild, frost-free or nearly frost-free winters, hot
// summers, e.g. the North Indian plains) or a tropical one (warm all year, e.g. South India
// and the coasts), many flowers are grown in different months: cool-season flowers become a
// winter crop, heat-loving ones are sown before the hot season and again with the monsoon,
// and plants that need a cold winter only do well in cool hill areas.
//
// Months below are calendar months for the NORTHERN hemisphere, like the catalog; the
// southern-hemisphere shift still applies on top of them.

import { FLOWERS } from './flowers.js';

export const CLIMATES = ['temperate', 'subtropical', 'tropical'];

// Which group each flower belongs to. Flowers not listed keep their catalog months.
const GROUP = {
  cool: ['snapdragon', 'sweetpea', 'ranunculus', 'anemone', 'lisianthus', 'stock', 'aster', 'ammi', 'nigella',
    'larkspur', 'cornflower', 'scabiosa', 'strawflower', 'statice', 'calendula', 'sweetwilliam', 'carnation',
    'freesia', 'gladiolus', 'dahlia', 'kale', 'gypsophila', 'bellsofireland', 'feverfew', 'orlaya', 'foxglove',
    'icelandpoppy', 'trachelium', 'pansy', 'petunia', 'calla', 'hollyhock', 'lupin', 'primrose', 'campanula',
    'delphinium', 'phlox', 'craspedia', 'eryngium', 'veronica', 'iris', 'lily', 'allium', 'ornithogalum',
    'nerine', 'yarrow', 'solidago', 'geranium'],
  warm: ['sunflower', 'zinnia', 'cosmos', 'celosia', 'marigold', 'gomphrena', 'amaranth', 'rudbeckia', 'ageratum',
    'salvia', 'morningglory', 'thunbergia', 'portulaca', 'impatiens', 'tuberose', 'gaillardia', 'echinacea',
    'liatris', 'crocosmia'],
  mum: ['chrysanthemum'],
  rose: ['rose'],
  springBulb: ['tulip', 'daffodil', 'hyacinth', 'muscari', 'crocus', 'snowdrop', 'bluebell'],
  hills: ['peony', 'lilac', 'rhododendron', 'azalea', 'camellia', 'magnolia', 'viburnum', 'mockorange', 'forsythia',
    'spiraea', 'weigela', 'daphne', 'pieris', 'wisteria', 'clematis', 'honeysuckle', 'fuchsia', 'hebe', 'hydrangea',
    'lavender', 'protea', 'leucadendron', 'waxflower', 'astilbe', 'hellebore', 'lilyofthevalley', 'agapanthus',
    'alstroemeria', 'buddleja', 'begonia', 'cyclamen'],
};

// { sow, bloom } per group and climate; `days` caps days-to-first-cut (warm weather is faster
// and there is no winter rest); `hills: true` means "best only in cool hill areas"
// (kept out of sowing suggestions); `note` is a translation key shown on the flower's card.
const MONTHS = {
  subtropical: {
    cool: { sow: [9, 10, 11], bloom: [12, 1, 2, 3], days: 130 },
    warm: { sow: [2, 3, 6, 7], bloom: [4, 5, 8, 9, 10, 11], days: 100 },
    mum: { sow: [6, 7], bloom: [10, 11, 12, 1], days: 120 },
    rose: { sow: [10, 11, 12, 1], bloom: [11, 12, 1, 2, 3, 4], days: 90 },
    springBulb: { sow: [11, 12], bloom: [1, 2, 3], days: 70, note: 'climate.noteChill' },
    hills: { hills: true, note: 'climate.noteHills' },
  },
  tropical: {
    cool: { sow: [10, 11], bloom: [12, 1, 2], days: 110, note: 'climate.noteCool' },
    warm: { sow: [1, 2, 6, 7, 9, 10], bloom: [3, 4, 8, 9, 11, 12], days: 90 },
    mum: { sow: [6, 7], bloom: [10, 11, 12, 1], days: 120 },
    rose: { sow: [6, 7, 9, 10], bloom: [10, 11, 12, 1, 2, 3], days: 90 },
    springBulb: { hills: true, note: 'climate.noteHills' },
    hills: { hills: true, note: 'climate.noteHills' },
  },
};

const groupOf = {};
for (const [g, ids] of Object.entries(GROUP)) for (const id of ids) groupOf[id] = g;

let current = 'temperate:false';

// In a warm-latitude hill area (highland, see regions.js) the cool-climate shrubs and bulbs
// grow well instead of being left out: shrubs keep their usual spring-and-summer months, and
// spring bulbs follow the mild-winter months (pre-chilled bulbs).
const HIGHLAND = {
  hills: () => ({}),
  springBulb: () => MONTHS.subtropical.springBulb,
};

// Set every flower's sow and bloom months for the climate. Cheap and safe to call on every render.
export function applyClimate(climate, highland = false) {
  const c = MONTHS[climate] ? climate : 'temperate';
  const hl = c !== 'temperate' && !!highland;
  const key = `${c}:${hl}`;
  if (key === current) return;
  current = key;
  for (const f of FLOWERS) {
    if (!f.base) f.base = { sow: f.sow, bloom: f.bloom, daysToBloom: f.daysToBloom };
    const g = groupOf[f.id];
    const rule = hl && HIGHLAND[g] ? HIGHLAND[g](c) : MONTHS[c]?.[g];
    f.sow = rule?.sow || f.base.sow;
    f.bloom = rule?.bloom || f.base.bloom;
    f.daysToBloom = rule?.days ? Math.min(rule.days, f.base.daysToBloom) : f.base.daysToBloom;
    f.hills = !!rule?.hills;
    f.climateNote = rule?.note || null;
  }
}

export const currentClimate = () => current.split(':')[0];
