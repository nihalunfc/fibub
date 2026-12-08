// Pure maths for the yarn calculator (#T2230). No DOM.
// Model: yarn length = fabric area x yarn per square inch. Yarn per square inch grows in step with the
// stitch gauge (more, smaller stitches use more yarn per area), so it is K x stitches per 4 in.
// Gauge mid-points are from the Craft Yarn Council Standard Yarn Weight System; K, the crochet factor,
// the spare share, the sizes and the yards per 100 g are fibub's round estimates (all editable).
export const IN_TO_CM = 2.54;
export const YD_TO_M = 0.9144;
export const K_YD_PER_IN2_PER_GAUGE = 0.05; // estimate: worsted (18 sts / 4 in) gives 0.9 yd per square inch
export const CROCHET_FACTOR = 1.3; // estimate: crochet uses about 30% more yarn than knitting for the same area
export const SPARE = 0.1; // 10% extra for swatch, seams, weaving in

export const WEIGHTS = {
  lace: { name: '0 Lace', gauge: 36, ydPer100g: 800 },
  superfine: { name: '1 Super fine (sock, fingering)', gauge: 30, ydPer100g: 400 },
  fine: { name: '2 Fine (sport, baby)', gauge: 24, ydPer100g: 330 },
  light: { name: '3 Light (DK, light worsted)', gauge: 22, ydPer100g: 250 },
  medium: { name: '4 Medium (worsted, aran)', gauge: 18, ydPer100g: 200 },
  bulky: { name: '5 Bulky (chunky)', gauge: 13, ydPer100g: 140 },
  superbulky: { name: '6 Super bulky', gauge: 9, ydPer100g: 90 },
  jumbo: { name: '7 Jumbo', gauge: 6, ydPer100g: 40 },
} as const;
export type WeightId = keyof typeof WEIGHTS;

type Dim = { k: string; label: string };
type Project = { name: string; dims: Dim[]; sizes: Record<string, number[]>; def: string; area: (v: number[]) => number; note: string };
// all sizes in inches
export const PROJECTS: Record<string, Project> = {
  scarf: {
    name: 'Scarf', dims: [{ k: 'w', label: 'Width' }, { k: 'l', label: 'Length' }],
    sizes: { 'Child (5 x 48 in)': [5, 48], 'Adult (7 x 60 in)': [7, 60], 'Long (8 x 72 in)': [8, 72] }, def: 'Adult (7 x 60 in)',
    area: ([w, l]) => w * l, note: 'width x length',
  },
  cowl: {
    name: 'Cowl', dims: [{ k: 'c', label: 'Around' }, { k: 'h', label: 'Height' }],
    sizes: { 'Short (24 x 8 in)': [24, 8], 'Long loop (56 x 10 in)': [56, 10] }, def: 'Short (24 x 8 in)',
    area: ([c, h]) => c * h, note: 'around x height',
  },
  hat: {
    name: 'Hat', dims: [{ k: 'c', label: 'Around the head' }, { k: 'h', label: 'Height' }],
    sizes: { 'Baby (14 x 6 in)': [14, 6], 'Child (18 x 7.5 in)': [18, 7.5], 'Adult (21 x 8.5 in)': [21, 8.5], 'Adult large (23 x 9.5 in)': [23, 9.5] }, def: 'Adult (21 x 8.5 in)',
    area: ([c, h]) => c * h, note: 'around x height',
  },
  socks: {
    name: 'Socks (pair)', dims: [{ k: 'c', label: 'Around the foot' }, { k: 'f', label: 'Foot length' }, { k: 'g', label: 'Leg length' }],
    sizes: { 'Child (6 in around)': [6, 6, 5], 'Adult small (7.5 in)': [7.5, 9, 6], 'Adult medium (8 in)': [8, 9.5, 7], 'Adult large (9 in)': [9, 10.5, 7.5] }, def: 'Adult medium (8 in)',
    area: ([c, f, g]) => 2 * c * (f + g), note: '2 socks x around x (foot + leg)',
  },
  sweater: {
    name: 'Sweater (long sleeves)', dims: [{ k: 'ch', label: 'Chest around' }, { k: 'bl', label: 'Body length' }, { k: 'ua', label: 'Upper arm around' }, { k: 'wr', label: 'Wrist around' }, { k: 'sl', label: 'Sleeve length' }],
    sizes: { 'Child (28 in chest)': [28, 16, 10, 6.5, 13], 'Adult S (36 in)': [36, 24, 12, 7.5, 18], 'Adult M (40 in)': [40, 25, 13, 8, 19], 'Adult L (44 in)': [44, 26, 14, 8.5, 19.5], 'Adult XL (48 in)': [48, 27, 15, 9, 20], 'Adult 2XL (52 in)': [52, 28, 16, 9.5, 20.5] }, def: 'Adult M (40 in)',
    area: ([ch, bl, ua, wr, sl]) => ch * bl + 2 * ((ua + wr) / 2) * sl, note: 'chest x body length + 2 sleeves x average sleeve width around x sleeve length',
  },
  blanket: {
    name: 'Blanket', dims: [{ k: 'w', label: 'Width' }, { k: 'l', label: 'Length' }],
    sizes: { 'Baby (30 x 36 in)': [30, 36], 'Throw (50 x 60 in)': [50, 60], 'Twin (66 x 90 in)': [66, 90], 'Queen (90 x 100 in)': [90, 100] }, def: 'Throw (50 x 60 in)',
    area: ([w, l]) => w * l, note: 'width x length',
  },
  custom: {
    name: 'Anything flat (width x length)', dims: [{ k: 'w', label: 'Width' }, { k: 'l', label: 'Length' }],
    sizes: { 'Square (12 x 12 in)': [12, 12] }, def: 'Square (12 x 12 in)', area: ([w, l]) => w * l, note: 'width x length',
  },
};
export type ProjectId = keyof typeof PROJECTS;

export type In = {
  project: ProjectId; dimsIn: number[]; // sizes in inches
  weight: WeightId; ydPerIn2?: number; // override yarn per square inch (knitting)
  craft: 'knit' | 'crochet'; crochetFactor?: number; spare?: number;
  skeinYd: number; skeinG?: number; // one skein's length (yards) and weight (grams, optional)
};
export const ydPerIn2For = (w: WeightId) => Math.round(K_YD_PER_IN2_PER_GAUGE * WEIGHTS[w].gauge * 1000) / 1000;
export type Out = { areaIn2: number; perIn2: number; baseYd: number; totalYd: number; totalM: number; skeins: number; skeinsExact: number; grams: number | null };
export function calc(i: In): Out {
  const areaIn2 = PROJECTS[i.project].area(i.dimsIn);
  const knit = i.ydPerIn2 ?? ydPerIn2For(i.weight);
  const perIn2 = knit * (i.craft === 'crochet' ? (i.crochetFactor ?? CROCHET_FACTOR) : 1);
  const baseYd = areaIn2 * perIn2;
  const totalYd = baseYd * (1 + (i.spare ?? SPARE));
  const skeinsExact = i.skeinYd > 0 ? totalYd / i.skeinYd : 0;
  const skeins = Math.ceil(skeinsExact - 1e-9);
  const grams = i.skeinG && i.skeinYd > 0 ? (totalYd / i.skeinYd) * i.skeinG : null;
  return { areaIn2, perIn2, baseYd, totalYd, totalM: totalYd * YD_TO_M, skeins, skeinsExact, grams };
}
