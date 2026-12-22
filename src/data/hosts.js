// Which flowers each disease or pest commonly attacks (the main ones, not every host).
// Used to list a flower's common problems on its card, and a problem's flowers on its card.
import { byId } from './flowers.js';
import { THREATS } from './threats.js';

export const HOSTS = {
  // Diseases
  botrytis: ['peony', 'rose', 'ranunculus', 'lisianthus', 'gerbera', 'tulip', 'anemone', 'snapdragon', 'cyclamen', 'dahlia'],
  powdery: ['zinnia', 'dahlia', 'rose', 'phlox', 'sweetpea', 'calendula', 'delphinium', 'hydrangea', 'gerbera', 'echinacea'],
  downy: ['snapdragon', 'stock', 'sunflower', 'rose', 'impatiens', 'scabiosa', 'cosmos'],
  rust: ['snapdragon', 'rose', 'chrysanthemum', 'hollyhock', 'carnation', 'geranium', 'sunflower', 'iris'],
  fusarium: ['aster', 'carnation', 'gladiolus', 'lisianthus', 'stock', 'freesia', 'daffodil', 'tulip', 'cyclamen'],
  rootrot: ['dahlia', 'ranunculus', 'tulip', 'lisianthus', 'gerbera', 'calla', 'anthurium', 'phalaenopsis', 'lavender'],
  tswv: ['dahlia', 'chrysanthemum', 'lisianthus', 'zinnia', 'gerbera', 'ranunculus', 'calla'],
  blackspot: ['rose'],
  anthracnose: ['sweetpea', 'hydrangea', 'anthurium', 'cymbidium', 'dendrobium', 'peony', 'cyclamen'],
  bacterialspot: ['zinnia', 'geranium', 'begonia', 'hydrangea', 'delphinium', 'anthurium', 'iris'],
  softrot: ['iris', 'calla', 'hyacinth', 'daffodil', 'tulip', 'gladiolus', 'dahlia', 'phalaenopsis', 'amaryllis'],
  crowngall: ['rose', 'chrysanthemum', 'dahlia', 'gypsophila', 'lilac', 'viburnum'],
  verticillium: ['aster', 'dahlia', 'snapdragon', 'chrysanthemum', 'rudbeckia', 'lilac', 'magnolia', 'peony'],
  dampingoff: ['snapdragon', 'stock', 'zinnia', 'lisianthus', 'petunia', 'sweetpea', 'pansy', 'impatiens'],
  sclerotinia: ['lisianthus', 'stock', 'sunflower', 'dahlia', 'snapdragon', 'delphinium', 'zinnia', 'aster'],
  southernblight: ['zinnia', 'calla', 'iris', 'phlox', 'chrysanthemum', 'tuberose', 'dahlia'],
  asteryellows: ['aster', 'echinacea', 'zinnia', 'cosmos', 'calendula', 'gladiolus', 'rudbeckia', 'marigold'],
  insv: ['impatiens', 'begonia', 'cyclamen', 'ranunculus', 'lisianthus', 'gerbera', 'chrysanthemum', 'dahlia'],
  mosaic: ['lily', 'delphinium', 'petunia', 'zinnia', 'dahlia', 'gladiolus', 'tulip'],
  tulipbreak: ['tulip', 'lily'],
  rosette: ['rose'],
  alternaria: ['zinnia', 'carnation', 'stock', 'marigold', 'calendula', 'sunflower'],
  septoria: ['chrysanthemum', 'aster', 'phlox', 'rudbeckia', 'gerbera'],
  whiterust: ['chrysanthemum'],
  sootymould: ['gardenia', 'camellia', 'hibiscus', 'plumeria', 'rose', 'oleander', 'bougainvillea'],
  rhizoctonia: ['stock', 'carnation', 'lisianthus', 'gypsophila', 'snapdragon', 'zinnia', 'poinsettia'],
  clematiswilt: ['clematis'],
  tulipfire: ['tulip'],
  fireblight: ['rose', 'spiraea', 'magnolia'],
  blackrootrot: ['pansy', 'petunia', 'primrose', 'begonia', 'cyclamen', 'geranium', 'calendula'],
  azaleagall: ['azalea', 'rhododendron', 'camellia'],
  camelliablight: ['camellia'],
  // Pests
  aphids: ['rose', 'sweetpea', 'ranunculus', 'lisianthus', 'chrysanthemum', 'dahlia', 'zinnia', 'snapdragon', 'stock', 'tulip'],
  thrips: ['gladiolus', 'rose', 'carnation', 'chrysanthemum', 'gerbera', 'dahlia', 'lisianthus', 'phalaenopsis', 'dendrobium'],
  earwigs: ['dahlia', 'zinnia', 'chrysanthemum', 'clematis', 'marigold', 'sunflower'],
  spidermites: ['rose', 'carnation', 'gerbera', 'dahlia', 'hydrangea', 'marigold', 'impatiens', 'fuchsia'],
  whitefly: ['gerbera', 'poinsettia', 'hibiscus', 'fuchsia', 'salvia', 'chrysanthemum', 'begonia'],
  mealybugs: ['phalaenopsis', 'cymbidium', 'dendrobium', 'hibiscus', 'plumeria', 'echeveria', 'jadeplant', 'gardenia', 'anthurium'],
  scale: ['camellia', 'gardenia', 'cymbidium', 'phalaenopsis', 'jasmine', 'plumeria', 'aloe', 'hydrangea'],
  slugs: ['dahlia', 'zinnia', 'lily', 'delphinium', 'lupin', 'marigold', 'sweetpea', 'primrose'],
  cutworms: ['zinnia', 'sunflower', 'cosmos', 'marigold', 'snapdragon', 'stock', 'aster'],
  budworm: ['carnation', 'rose', 'chrysanthemum', 'gerbera', 'marigold', 'geranium', 'petunia'],
  japbeetle: ['rose', 'dahlia', 'zinnia', 'hollyhock', 'hibiscus', 'sunflower'],
  leafminers: ['chrysanthemum', 'gerbera', 'aster', 'gypsophila', 'carnation'],
  fungusgnats: ['lisianthus', 'cyclamen', 'phalaenopsis', 'geranium', 'poinsettia', 'begonia'],
  vineweevil: ['cyclamen', 'primrose', 'begonia', 'echeveria', 'fuchsia', 'rhododendron', 'azalea'],
  nematodes: ['gerbera', 'carnation', 'gladiolus', 'rose', 'chrysanthemum', 'tuberose', 'dahlia', 'zinnia'],
  leafhoppers: ['aster', 'rose', 'zinnia', 'calendula', 'dahlia', 'echinacea', 'cosmos'],
  plantbugs: ['dahlia', 'aster', 'chrysanthemum', 'zinnia', 'cosmos', 'sunflower'],
  sawfly: ['rose'],
  lilybeetle: ['lily'],
  cucumberbeetle: ['zinnia', 'dahlia', 'rose', 'sunflower', 'cosmos', 'aster'],
  grasshoppers: ['zinnia', 'sunflower', 'cosmos', 'marigold', 'aster', 'gladiolus'],
  cyclamenmite: ['cyclamen', 'begonia', 'delphinium', 'gerbera', 'fuchsia', 'impatiens'],
  bulbfly: ['daffodil', 'amaryllis', 'hyacinth', 'tulip'],
  termites: ['rose', 'gladiolus', 'chrysanthemum', 'marigold', 'tuberose'],
  ants: ['peony', 'rose', 'hibiscus', 'gardenia'],
  deer: ['tulip', 'rose', 'lily', 'hydrangea', 'dahlia', 'phlox', 'sunflower'],
  rabbits: ['tulip', 'pansy', 'lily', 'zinnia', 'sweetpea', 'cosmos', 'aster'],
  voles: ['tulip', 'lily', 'crocus', 'hyacinth', 'dahlia', 'iris'],
};

// Flower id → threat ids that attack it (built once from HOSTS). Unknown ids are skipped.
export const PROBLEMS = {};
for (const [tid, ids] of Object.entries(HOSTS)) {
  for (const fid of ids) if (byId[fid]) (PROBLEMS[fid] ||= []).push(tid);
}

export const hostsOf = (threatId) => (HOSTS[threatId] || []).map((id) => byId[id]).filter(Boolean);
export const problemsOf = (flowerId) => (PROBLEMS[flowerId] || []).map((id) => THREATS.find((t) => t.id === id)).filter(Boolean);
