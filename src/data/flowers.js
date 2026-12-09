// Cut-flower catalog. Months are 1-12 for the NORTHERN hemisphere.
// The app shifts them by 6 months when the user picks the southern hemisphere.
// sow: months to sow/plant (seed, plug, bulb, tuber or corm)
// bloom: months the crop is normally harvestable
// daysToBloom: rough days from sowing/planting to first cut
// vaseLife: typical vase life in days
// next: good follow-on crops for the same bed after this one finishes

export const FLOWERS = [
  {
    id: 'sunflower', name: 'Sunflower', latin: 'Helianthus annuus', type: 'Annual',
    sow: [4, 5, 6, 7], bloom: [7, 8, 9, 10], daysToBloom: 60, sun: 'Full sun',
    vaseLife: 8, colors: ['yellow', 'orange', 'bronze'], demand: 'high',
    tip: 'Sow pollenless single-stem types every 10–14 days for a steady supply.',
    next: ['sweetpea', 'tulip', 'ranunculus'],
  },
  {
    id: 'zinnia', name: 'Zinnia', latin: 'Zinnia elegans', type: 'Annual',
    sow: [4, 5, 6], bloom: [7, 8, 9, 10], daysToBloom: 75, sun: 'Full sun',
    vaseLife: 8, colors: ['pink', 'orange', 'red', 'white', 'lime'], demand: 'high',
    tip: 'Cut-and-come-again: harvest when the stem is stiff below the bloom (wiggle test).',
    next: ['tulip', 'anemone', 'snapdragon'],
  },
  {
    id: 'cosmos', name: 'Cosmos', latin: 'Cosmos bipinnatus', type: 'Annual',
    sow: [4, 5, 6], bloom: [7, 8, 9, 10], daysToBloom: 70, sun: 'Full sun',
    vaseLife: 5, colors: ['white', 'pink', 'magenta'], demand: 'medium',
    tip: 'Cut when petals are just opening; airy filler for wedding work.',
    next: ['tulip', 'sweetpea'],
  },
  {
    id: 'dahlia', name: 'Dahlia', latin: 'Dahlia pinnata', type: 'Tuber',
    sow: [4, 5], bloom: [7, 8, 9, 10], daysToBloom: 90, sun: 'Full sun',
    vaseLife: 5, colors: ['blush', 'burgundy', 'peach', 'white'], demand: 'high',
    tip: 'Pinch at 30 cm for more stems. Lift tubers after first frost in cold areas.',
    next: ['tulip', 'anemone', 'ranunculus'],
  },
  {
    id: 'snapdragon', name: 'Snapdragon', latin: 'Antirrhinum majus', type: 'Annual',
    sow: [2, 3, 8, 9], bloom: [5, 6, 7, 10], daysToBloom: 100, sun: 'Full sun',
    vaseLife: 8, colors: ['white', 'pink', 'apricot', 'burgundy'], demand: 'high',
    tip: 'Cool-season crop. Harvest when the bottom third of florets are open.',
    next: ['zinnia', 'celosia'],
  },
  {
    id: 'sweetpea', name: 'Sweet pea', latin: 'Lathyrus odoratus', type: 'Annual',
    sow: [1, 2, 3, 10, 11], bloom: [5, 6, 7], daysToBloom: 110, sun: 'Full sun',
    vaseLife: 4, colors: ['lavender', 'pink', 'white', 'burgundy'], demand: 'high',
    tip: 'Needs netting. Pick every 2 days or plants stop flowering.',
    next: ['zinnia', 'sunflower', 'celosia'],
  },
  {
    id: 'ranunculus', name: 'Ranunculus', latin: 'Ranunculus asiaticus', type: 'Corm',
    sow: [2, 3, 10, 11], bloom: [4, 5, 6], daysToBloom: 90, sun: 'Full sun',
    vaseLife: 10, colors: ['white', 'peach', 'pink', 'red'], demand: 'high',
    tip: 'Soak and pre-sprout corms. Harvest at marshmallow stage.',
    next: ['zinnia', 'dahlia', 'sunflower'],
  },
  {
    id: 'anemone', name: 'Anemone', latin: 'Anemone coronaria', type: 'Corm',
    sow: [2, 3, 10, 11], bloom: [3, 4, 5], daysToBloom: 90, sun: 'Full sun',
    vaseLife: 8, colors: ['white', 'red', 'blue', 'purple'], demand: 'high',
    tip: 'Pick when petals lift 2–3 cm above the green collar.',
    next: ['zinnia', 'cosmos', 'dahlia'],
  },
  {
    id: 'tulip', name: 'Tulip', latin: 'Tulipa gesneriana', type: 'Bulb',
    sow: [10, 11, 12], bloom: [3, 4, 5], daysToBloom: 150, sun: 'Full sun',
    vaseLife: 7, colors: ['red', 'white', 'pink', 'purple', 'yellow'], demand: 'high',
    tip: 'Plant bulbs shoulder-to-shoulder in crates. Harvest in goblet stage with the bulb.',
    next: ['zinnia', 'sunflower', 'celosia'],
  },
  {
    id: 'daffodil', name: 'Daffodil', latin: 'Narcissus pseudonarcissus', type: 'Bulb',
    sow: [9, 10, 11], bloom: [2, 3, 4], daysToBloom: 150, sun: 'Sun / part shade',
    vaseLife: 6, colors: ['yellow', 'white', 'orange'], demand: 'medium',
    tip: 'Condition alone overnight: the sap shortens the vase life of other stems.',
    next: ['cosmos', 'zinnia'],
  },
  {
    id: 'peony', name: 'Peony', latin: 'Paeonia lactiflora', type: 'Perennial',
    sow: [9, 10], bloom: [5, 6], daysToBloom: 730, sun: 'Full sun',
    vaseLife: 7, colors: ['blush', 'white', 'coral', 'magenta'], demand: 'very high',
    tip: 'Takes 2–3 years to establish. Cut at marshmallow-soft bud and cold-store.',
    next: [],
  },
  {
    id: 'lisianthus', name: 'Lisianthus', latin: 'Eustoma grandiflorum', type: 'Annual',
    sow: [1, 2, 3], bloom: [7, 8, 9], daysToBloom: 150, sun: 'Full sun',
    vaseLife: 14, colors: ['white', 'lavender', 'champagne', 'green'], demand: 'very high',
    tip: 'Very slow from seed: buy plugs if you start late.',
    next: ['tulip', 'anemone'],
  },
  {
    id: 'celosia', name: 'Celosia', latin: 'Celosia argentea', type: 'Annual',
    sow: [4, 5, 6], bloom: [7, 8, 9, 10], daysToBloom: 80, sun: 'Full sun',
    vaseLife: 14, colors: ['red', 'orange', 'pink', 'yellow'], demand: 'medium',
    tip: 'Dries beautifully: a second income stream for dried arrangements.',
    next: ['tulip', 'sweetpea'],
  },
  {
    id: 'stock', name: 'Stock', latin: 'Matthiola incana', type: 'Annual',
    sow: [1, 2, 8, 9], bloom: [4, 5, 6, 11], daysToBloom: 90, sun: 'Full sun',
    vaseLife: 7, colors: ['white', 'apricot', 'lavender', 'pink'], demand: 'medium',
    tip: 'Strong clove scent. Pull the whole plant at harvest – it does not rebloom.',
    next: ['zinnia', 'celosia'],
  },
  {
    id: 'chrysanthemum', name: 'Chrysanthemum', latin: 'Chrysanthemum morifolium', type: 'Perennial',
    sow: [4, 5], bloom: [9, 10, 11], daysToBloom: 120, sun: 'Full sun',
    vaseLife: 14, colors: ['bronze', 'white', 'pink', 'yellow'], demand: 'high',
    tip: 'Short-day bloomer. Disbud for big single stems.',
    next: ['tulip', 'ranunculus'],
  },
  {
    id: 'gladiolus', name: 'Gladiolus', latin: 'Gladiolus × hortulanus', type: 'Corm',
    sow: [4, 5, 6], bloom: [7, 8, 9], daysToBloom: 80, sun: 'Full sun',
    vaseLife: 10, colors: ['white', 'red', 'peach', 'green'], demand: 'medium',
    tip: 'Plant every 2 weeks for succession. Cut when 1–3 florets show colour.',
    next: ['tulip', 'daffodil'],
  },
  {
    id: 'lavender', name: 'Lavender', latin: 'Lavandula angustifolia', type: 'Perennial',
    sow: [4, 5, 9], bloom: [6, 7, 8], daysToBloom: 365, sun: 'Full sun',
    vaseLife: 10, colors: ['purple', 'white'], demand: 'medium',
    tip: 'Sharp drainage. Harvest when a third of the flowers on a spike are open.',
    next: [],
  },
  {
    id: 'marigold', name: 'Marigold', latin: 'Tagetes erecta', type: 'Annual',
    sow: [4, 5, 6], bloom: [7, 8, 9, 10], daysToBloom: 60, sun: 'Full sun',
    vaseLife: 7, colors: ['orange', 'yellow'], demand: 'high',
    tip: 'Big demand for garlands and festivals. Repels some soil nematodes.',
    next: ['sweetpea', 'stock'],
  },
  {
    id: 'aster', name: 'China aster', latin: 'Callistephus chinensis', type: 'Annual',
    sow: [3, 4, 5], bloom: [7, 8, 9], daysToBloom: 110, sun: 'Full sun',
    vaseLife: 10, colors: ['purple', 'pink', 'white'], demand: 'medium',
    tip: 'Do not grow in the same bed two years running (aster wilt).',
    next: ['tulip', 'anemone'],
  },
  {
    id: 'rose', name: 'Garden rose', latin: 'Rosa × hybrida', type: 'Shrub',
    sow: [1, 2, 3, 11, 12], bloom: [5, 6, 7, 8, 9], daysToBloom: 365, sun: 'Full sun',
    vaseLife: 7, colors: ['blush', 'apricot', 'white', 'red'], demand: 'very high',
    tip: 'Plant bare-root while dormant. Cut in the cool of the morning.',
    next: [],
  },
];

export const byId = Object.fromEntries(FLOWERS.map((f) => [f.id, f]));
