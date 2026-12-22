// Soil: the types, what each flower needs, and how well a flower suits the user's soil.
// Text (names, how to tell, traits, fixes, deficiencies) lives in the translation files under
// soil.* keys so it shows in every language.

export const SOILS = ['loam', 'sandy', 'clay', 'silt', 'peat', 'chalk', 'laterite', 'black', 'saline'];

// pH choices: the value used for matching, and the range it stands for.
export const PH = [
  { id: 'vacid', v: 5.0 },     // below 5.5
  { id: 'acid', v: 6.0 },      // 5.5 to 6.5
  { id: 'neutral', v: 7.0 },   // 6.5 to 7.5
  { id: 'alkaline', v: 8.0 },  // 7.5 to 8.5
  { id: 'valkaline', v: 8.8 }, // above 8.5
];
const phValue = Object.fromEntries(PH.map((p) => [p.id, p.v]));

// Deficiencies and other soil problems, in the order shown.
export const PROBLEMS = ['nitrogen', 'phosphorus', 'potassium', 'calcium', 'magnesium', 'sulphur', 'iron',
  'manganese', 'zinc', 'boron', 'lowph', 'highph', 'salt', 'waterlog', 'compact'];

// Soil needs by group. good/poor: soil types; others in between grow with some work.
// pot: grown in a special potting mix, so garden soil type matters little.
const NEEDS = {
  rich: { ph: [6.0, 7.0], good: ['loam', 'silt', 'black'], poor: ['saline'] },
  acid: { ph: [4.5, 6.0], good: ['peat', 'loam', 'laterite'], poor: ['chalk', 'black', 'saline'] },
  lime: { ph: [6.5, 8.0], good: ['loam', 'chalk', 'silt'], poor: ['peat', 'laterite', 'saline'] },
  drain: { ph: [6.0, 8.0], good: ['sandy', 'loam', 'chalk', 'laterite'], poor: ['clay', 'black', 'peat'] },
  bulb: { ph: [6.0, 7.0], good: ['sandy', 'loam'], poor: ['clay', 'black', 'peat', 'saline'] },
  moist: { ph: [5.5, 7.0], good: ['clay', 'silt', 'loam', 'peat'], poor: ['sandy', 'chalk', 'saline'] },
  tropical: { ph: [5.5, 6.8], good: ['loam', 'laterite', 'silt'], poor: ['chalk', 'saline'] },
  cactus: { ph: [6.0, 7.5], good: ['sandy', 'laterite', 'chalk'], poor: ['clay', 'black', 'peat', 'silt'] },
  aquatic: { ph: [6.0, 7.5], good: ['clay', 'silt'], poor: ['sandy', 'chalk'] },
  pot: { ph: [5.5, 6.5], pot: true },
};

const GROUP = {
  acid: ['rhododendron', 'azalea', 'camellia', 'gardenia', 'pieris', 'protea', 'leucadendron', 'lilyofthevalley',
    'ixora', 'magnolia', 'lupin', 'hydrangea'],
  lime: ['gypsophila', 'scabiosa', 'carnation', 'sweetwilliam', 'lilac', 'clematis', 'stock', 'delphinium', 'larkspur',
    'mockorange', 'buddleja', 'weigela', 'viburnum', 'forsythia', 'spiraea', 'hebe', 'hellebore', 'hollyhock',
    'wisteria', 'honeysuckle'],
  drain: ['lavender', 'eryngium', 'gaillardia', 'gomphrena', 'statice', 'strawflower', 'yarrow', 'bottlebrush',
    'waxflower', 'oleander', 'bougainvillea', 'plumeria', 'salvia', 'echinacea', 'rudbeckia', 'cosmos', 'nigella',
    'cornflower', 'craspedia', 'orlaya', 'icelandpoppy', 'eucalyptus', 'celosia', 'agapanthus', 'solidago',
    'starjasmine', 'geranium'],
  bulb: ['tulip', 'daffodil', 'hyacinth', 'muscari', 'crocus', 'snowdrop', 'bluebell', 'allium', 'iris', 'gladiolus',
    'freesia', 'ornithogalum', 'nerine', 'lily', 'anemone', 'ranunculus', 'liatris', 'crocosmia', 'amaryllis',
    'tuberose'],
  moist: ['astilbe', 'calla', 'heliconia', 'gingerlily', 'primrose', 'impatiens', 'fuchsia', 'begonia', 'veronica',
    'phlox'],
  tropical: ['strelitzia', 'jasmine', 'hibiscus', 'champa', 'parijat', 'crossandra', 'rangooncreeper', 'thunbergia',
    'mandevilla', 'passionflower', 'stephanotis', 'bouvardia'],
  cactus: ['echeveria', 'kalanchoe', 'jadeplant', 'aloe', 'sedum', 'sempervivum', 'haworthia', 'adenium',
    'crownofthorns', 'portulaca', 'mammillaria', 'opuntia', 'echinopsis'],
  aquatic: ['lotus'],
  pot: ['phalaenopsis', 'cymbidium', 'dendrobium', 'oncidium', 'vanda', 'cattleya', 'paphiopedilum', 'anthurium',
    'christmascactus', 'eastercactus', 'epiphyllum'],
};

// Flowers that cope with salty soil (coasts, salty irrigation water).
const SALT_OK = new Set(['statice', 'eryngium', 'oleander', 'bougainvillea', 'gaillardia', 'portulaca', 'agapanthus',
  'plumeria', 'aloe', 'crownofthorns', 'bottlebrush', 'hibiscus', 'adenium', 'opuntia', 'sedum', 'marigold',
  'yarrow']);

const groupOf = {};
for (const [g, ids] of Object.entries(GROUP)) for (const id of ids) groupOf[id] = g;

// { group, ph: [min, max], good, poor, pot, saltOk } for a flower.
export function soilNeeds(id) {
  const group = groupOf[id] || 'rich';
  return { group, ...NEEDS[group], saltOk: SALT_OK.has(id) };
}

// How well a flower suits a soil: 'good', 'work' (grows with improvement), 'poor' or 'pot'.
// soil and ph may be empty (not known); they then count as suitable.
export function soilMatch(id, soil, ph) {
  const n = soilNeeds(id);
  if (n.pot) return 'pot';
  let s = 2;
  if (soil === 'saline') s = n.saltOk ? 2 : 0;
  else if (soil) s = n.good.includes(soil) ? 2 : n.poor.includes(soil) ? 0 : 1;
  let p = 2;
  const v = phValue[ph];
  if (v != null) {
    const off = v < n.ph[0] ? n.ph[0] - v : v > n.ph[1] ? v - n.ph[1] : 0;
    p = off <= 0.3 ? 2 : off <= 1.0 ? 1 : 0;
  }
  return ['poor', 'work', 'good'][Math.min(s, p)];
}
