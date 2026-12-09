// Common weeds, diseases and pests in cut-flower beds.
// latin is used to flag a PlantNet identification as a harmful weed.

export const THREATS = [
  // --- Weeds ---
  {
    id: 'bindweed', kind: 'weed', name: 'Field bindweed', latin: 'Convolvulus arvensis',
    signs: 'Twining vines with arrow-shaped leaves and white/pink trumpet flowers.',
    harm: 'Strangles stems and bends flower stalks; deep roots regrow from fragments.',
    control: 'Pull repeatedly before it flowers, mulch heavily, never rototill it in.',
    severity: 'high',
  },
  {
    id: 'couchgrass', kind: 'weed', name: 'Couch grass', latin: 'Elymus repens',
    signs: 'Grass spreading by white underground rhizomes.',
    harm: 'Competes for water and nitrogen; rhizomes pierce bulbs and tubers.',
    control: 'Fork out every rhizome; smother with landscape fabric for one season.',
    severity: 'high',
  },
  {
    id: 'nutsedge', kind: 'weed', name: 'Nutsedge', latin: 'Cyperus rotundus',
    signs: 'Glossy grass-like leaves with triangular stems; small tubers at roots.',
    harm: 'Very fast spread; pushes through plastic mulch.',
    control: 'Dig out the tuber chains; improve drainage; avoid moving infested soil.',
    severity: 'high',
  },
  {
    id: 'bermuda', kind: 'weed', name: 'Bermuda grass', latin: 'Cynodon dactylon',
    signs: 'Low creeping grass rooting at every node.',
    harm: 'Forms dense mats that choke young seedlings.',
    control: 'Solarise beds in summer; edge beds; hand-pull runners.',
    severity: 'medium',
  },
  {
    id: 'parthenium', kind: 'weed', name: 'Parthenium (congress grass)', latin: 'Parthenium hysterophorus',
    signs: 'Upright plant with deeply lobed leaves and tiny white button flowers.',
    harm: 'Allelopathic – suppresses crops; causes skin allergies in people handling it.',
    control: 'Wear gloves. Uproot before seeding and burn or bag; never compost.',
    severity: 'high',
  },
  {
    id: 'lantana', kind: 'weed', name: 'Lantana', latin: 'Lantana camara',
    signs: 'Thorny shrub with clusters of multicoloured small flowers.',
    harm: 'Invasive thickets; toxic to livestock.',
    control: 'Cut and dig out the crown; follow up on regrowth.',
    severity: 'medium',
  },
  {
    id: 'pigweed', kind: 'weed', name: 'Pigweed / amaranth', latin: 'Amaranthus retroflexus',
    signs: 'Fast upright plant with red-tinged taproot and dense green seed heads.',
    harm: 'One plant sheds ~100,000 seeds; hosts aphids.',
    control: 'Hoe while tiny; never let it seed.',
    severity: 'medium',
  },
  {
    id: 'crabgrass', kind: 'weed', name: 'Crabgrass', latin: 'Digitaria sanguinalis',
    signs: 'Spreading grass with finger-like seed heads.',
    harm: 'Smothers low annuals in summer.',
    control: 'Mulch; pre-emergent corn gluten in spring; hand-pull.',
    severity: 'low',
  },
  {
    id: 'thistle', kind: 'weed', name: 'Creeping thistle', latin: 'Cirsium arvense',
    signs: 'Spiny leaves, purple puffball flowers, spreads by roots.',
    harm: 'Painful to harvest around; spreads rapidly.',
    control: 'Cut repeatedly at bud stage to exhaust roots.',
    severity: 'medium',
  },
  // --- Diseases ---
  {
    id: 'botrytis', kind: 'disease', name: 'Grey mould (Botrytis)', latin: 'Botrytis cinerea',
    signs: 'Brown spots on petals, then fuzzy grey mould; buds rot before opening.',
    harm: 'Ruins blooms in the field and in the cooler. Hits peony, rose, ranunculus, lisianthus.',
    control: 'Space for airflow, water at the base, remove spent flowers, keep coolers clean.',
    severity: 'high',
  },
  {
    id: 'powdery', kind: 'disease', name: 'Powdery mildew', latin: 'Erysiphales',
    signs: 'White powder on leaves, usually late season.',
    harm: 'Weakens plants and makes foliage unsellable. Zinnia, dahlia, rose, phlox.',
    control: 'Resistant varieties, airflow, potassium bicarbonate or milk spray (1:9).',
    severity: 'medium',
  },
  {
    id: 'downy', kind: 'disease', name: 'Downy mildew', latin: 'Peronosporaceae',
    signs: 'Yellow patches on top of leaves, grey-purple fuzz underneath.',
    harm: 'Can wipe out snapdragon, stock and sunflower crops in cool wet weather.',
    control: 'Avoid overhead watering, rotate beds, remove infected plants.',
    severity: 'high',
  },
  {
    id: 'rust', kind: 'disease', name: 'Rust', latin: 'Pucciniales',
    signs: 'Orange/brown pustules under leaves.',
    harm: 'Snapdragon, rose, chrysanthemum and hollyhock stems become unsellable.',
    control: 'Remove infected leaves, rotate, sulphur spray as preventive.',
    severity: 'medium',
  },
  {
    id: 'fusarium', kind: 'disease', name: 'Fusarium wilt', latin: 'Fusarium oxysporum',
    signs: 'One side of plant wilts and yellows; brown streaks inside the stem.',
    harm: 'Soil-borne; persists for years. Aster, carnation, gladiolus, lisianthus.',
    control: 'Strict rotation, resistant varieties, solarise soil, remove plants with roots.',
    severity: 'high',
  },
  {
    id: 'rootrot', kind: 'disease', name: 'Root & crown rot', latin: 'Pythium / Phytophthora',
    signs: 'Plants collapse; roots brown and mushy; tubers or bulbs soft.',
    harm: 'Kills dahlia tubers, ranunculus corms, tulip bulbs.',
    control: 'Improve drainage, raised beds, do not overwater pre-sprouted corms.',
    severity: 'high',
  },
  {
    id: 'tswv', kind: 'disease', name: 'Tomato spotted wilt virus', latin: 'Orthotospovirus',
    signs: 'Ring spots, bronze or streaked leaves, stunted plants.',
    harm: 'Spread by thrips; no cure. Dahlia, chrysanthemum, lisianthus.',
    control: 'Remove infected plants, control thrips, keep weeds down.',
    severity: 'high',
  },
  // --- Pests ---
  {
    id: 'aphids', kind: 'pest', name: 'Aphids', latin: 'Aphidoidea',
    signs: 'Clusters of small soft insects on tips and buds; sticky leaves.',
    harm: 'Distort buds and spread viruses.',
    control: 'Blast off with water, encourage ladybirds, insecticidal soap.',
    severity: 'medium',
  },
  {
    id: 'thrips', kind: 'pest', name: 'Thrips', latin: 'Thysanoptera',
    signs: 'Silvery streaks and brown edges on petals.',
    harm: 'Marks petals (unsellable) and spreads TSWV.',
    control: 'Blue sticky traps, remove weeds, predatory mites.',
    severity: 'high',
  },
  {
    id: 'earwigs', kind: 'pest', name: 'Earwigs', latin: 'Dermaptera',
    signs: 'Ragged holes in petals, especially dahlia and zinnia.',
    harm: 'Ruins bloom quality overnight.',
    control: 'Rolled newspaper traps; shake out each morning.',
    severity: 'low',
  },
];

const norm = (s) => (s || '').toLowerCase().replace(/[^a-z ]/g, '').trim();

// Returns the threat matching a scientific name (genus + species, or genus).
export function matchThreat(latinName) {
  const n = norm(latinName);
  if (!n) return null;
  const genus = n.split(' ')[0];
  return (
    THREATS.find((t) => norm(t.latin) === n) ||
    THREATS.find((t) => n.startsWith(norm(t.latin))) ||
    THREATS.find((t) => t.kind === 'weed' && norm(t.latin).split(' ')[0] === genus) ||
    null
  );
}
