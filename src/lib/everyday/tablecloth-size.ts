// Pure maths for the tablecloth size tool (#T2239). No DOM. Work in inches; the page converts to cm.
// Shop sizes and drop lengths are common retail sizes and party-planning rules of thumb, not a standard:
// every one is editable on the page.
export const CM_PER_IN = 2.54;
export type Shape = 'rect' | 'square' | 'round' | 'oval';
export const DROPS = { casual: 8, formal: 12, floor: 0 } as const; // floor = table height (set on the page)
// Common shop sizes, inches (width x length; round = diameter)
export const STD: Record<'rect' | 'square' | 'round', number[][]> = {
  rect: [[52, 70], [60, 84], [60, 102], [60, 120], [60, 144], [70, 90], [70, 108], [70, 126], [70, 144], [90, 132], [90, 156]],
  square: [[52, 52], [60, 60], [70, 70], [85, 85], [90, 90]],
  round: [[60], [70], [90], [108], [120], [132]],
};

export type In = { shape: Shape; w: number; l: number; drop: number };
/** Cloth needed: table plus the drop on every side. Round uses w as the diameter. */
export function need(i: In) {
  if (i.shape === 'round') { const d = i.w + 2 * i.drop; return { w: d, l: d }; }
  if (i.shape === 'square') { const d = i.w + 2 * i.drop; return { w: d, l: d }; }
  const w = Math.min(i.w, i.l), l = Math.max(i.w, i.l);
  return { w: w + 2 * i.drop, l: l + 2 * i.drop };
}

/** Nearest shop size: the smallest that covers the cloth needed (oval tables use oblong cloths).
 *  Returns the drop it gives on the sides and the ends, or null if none is big enough. */
export function nearestStd(i: In) {
  const n = need(i);
  const list = i.shape === 'round' ? STD.round.map(([d]) => [d, d]) : i.shape === 'square' ? STD.square : STD.rect;
  const tw = i.shape === 'round' || i.shape === 'square' ? i.w : Math.min(i.w, i.l);
  const tl = i.shape === 'round' || i.shape === 'square' ? i.w : Math.max(i.w, i.l);
  const fits = list.filter(([w, l]) => w >= n.w - 0.01 && l >= n.l - 0.01).sort((a, b) => a[0] * a[1] - b[0] * b[1]);
  const pick = fits[0] ?? null;
  const under = list.filter(([w, l]) => w >= tw && l >= tl && !(w >= n.w - 0.01 && l >= n.l - 0.01)).sort((a, b) => b[0] * b[1] - a[0] * a[1])[0] ?? null;
  const drops = (s: number[] | null) => (s ? { side: (s[0] - tw) / 2, end: (s[1] - tl) / 2 } : null);
  return { need: n, pick, pickDrop: drops(pick), smaller: under, smallerDrop: drops(under) };
}

/** Table runner: table length plus an overhang at each end; about a third of the table width. */
export function runner(i: In, overhang: number) {
  const tl = i.shape === 'round' || i.shape === 'square' ? i.w : Math.max(i.w, i.l);
  const tw = i.shape === 'round' || i.shape === 'square' ? i.w : Math.min(i.w, i.l);
  return { l: tl + 2 * overhang, w: tw / 3 };
}

/** About how many people sit at the table: 24 in (61 cm) of edge each (rule of thumb). */
export function seats(i: In, per = 24) {
  if (i.shape === 'round') return Math.max(1, Math.round((Math.PI * i.w) / per));
  if (i.shape === 'square') return Math.max(1, 4 * Math.floor(i.w / per));
  const w = Math.min(i.w, i.l), l = Math.max(i.w, i.l);
  const sides = 2 * Math.floor(l / per), ends = w >= per ? 2 * Math.floor(w / per) : 0;
  return Math.max(1, sides + ends);
}

/** Fabric to sew it: panels side by side when the cloth is wider than the fabric (1 in for each seam),
 *  hem added all round. Returns length of fabric to buy (inches) and panel count. */
export function fabric(clothW: number, clothL: number, fabricW: number, hem = 1) {
  const cutW = clothW + 2 * hem, cutL = clothL + 2 * hem;
  if (fabricW >= cutW) return { panels: 1, length: cutL };
  const usable = fabricW - 1; // half an inch seam allowance on each joined edge
  if (usable <= 0) return { panels: Infinity, length: Infinity };
  const panels = Math.ceil((cutW - fabricW) / usable) + 1;
  return { panels, length: panels * cutL };
}

/** Napkins from fabric: square napkins with a hem, laid out across the fabric width. */
export function napkins(count: number, size: number, fabricW: number, hem = 1) {
  const cut = size + 2 * hem;
  const perRow = Math.floor(fabricW / cut);
  if (perRow < 1) return { perRow: 0, rows: Infinity, length: Infinity };
  const rows = Math.ceil(count / perRow);
  return { perRow, rows, length: rows * cut };
}
