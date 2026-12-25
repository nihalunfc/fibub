// Fabric length for a project: pieces laid across the fabric width (simple shelf packing), pattern repeat, shrinkage.
// All lengths are in one unit (the page uses centimetres); nothing here touches the page.
export interface Piece { w: number; l: number; qty: number } // w across the fabric, l along it
export interface FabricOpts {
  width: number;          // fabric width as sold (selvage to selvage)
  seam: number;           // seam allowance added on every edge of every piece
  repeat: number;         // pattern repeat along the length; 0 = plain fabric
  shrink: number;         // % the fabric shrinks in the wash (both ways); 0 = none or already washed
  extra: number;          // % spare for mistakes
  turn: boolean;          // pieces may be turned 90 degrees (plain fabric with no direction only)
}
export interface Placed { w: number; l: number }
export interface FabricResult {
  ok: boolean; msg: string;
  usableWidth: number; rows: Placed[][]; rowHeights: number[];
  laidLength: number;      // length used on the washed fabric, after repeat
  buyLength: number;       // length to buy before shrinkage and spare, rounded up to the repeat
  total: number;           // final length to buy (cm), shrinkage and spare included, rounded up to the repeat
  area: number;            // area of the pieces themselves
  waste: number;           // % of the bought fabric not used by pieces
}
export const CM_PER_YD = 91.44;
export const CM_PER_IN = 2.54;
const ceilTo = (v: number, step: number) => (step > 0 ? Math.ceil(v / step - 1e-9) * step : v);
export const metresRounded = (cm: number) => Math.ceil(cm / 10 - 1e-9) / 10;       // up to 0.1 m
export const yardsRounded = (cm: number) => Math.ceil((cm / CM_PER_YD) * 8 - 1e-9) / 8; // up to 1/8 yd
export const eighths = (yd: number) => {
  const w = Math.floor(yd + 1e-9), e = Math.round((yd - w) * 8);
  const fr = ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'][e % 8];
  const whole = e === 8 ? w + 1 : w;
  return [whole ? String(whole) : '', fr].filter(Boolean).join(' ') || '0';
};

// First-fit decreasing "shelf" packing: rows are as tall as their tallest piece. Not always the tightest cut layout.
function shelve(pieces: Placed[], usable: number, repeat: number) {
  const sorted = [...pieces].sort((a, b) => b.l - a.l);
  const rows: { items: Placed[]; used: number; h: number }[] = [];
  for (const p of sorted) {
    const r = rows.find((x) => x.used + p.w <= usable + 1e-9);
    if (r) { r.items.push(p); r.used += p.w; } else rows.push({ items: [p], used: p.w, h: p.l });
  }
  const heights = rows.map((r) => ceilTo(r.h, repeat)); // with a repeat each row starts on a repeat so motifs line up
  return { rows: rows.map((r) => r.items), heights, length: heights.reduce((a, b) => a + b, 0) };
}

export function fabricLength(pieces: Piece[], o: FabricOpts): FabricResult {
  const bad = (msg: string): FabricResult => ({ ok: false, msg, usableWidth: 0, rows: [], rowHeights: [], laidLength: 0, buyLength: 0, total: 0, area: 0, waste: 0 });
  if (!(o.width > 0)) return bad('Type the fabric width (a number more than 0).');
  const sh = Math.min(Math.max(o.shrink || 0, 0), 30) / 100;
  const usable = o.width * (1 - sh);
  const list: Placed[] = [];
  let area = 0;
  for (const p of pieces) {
    if (!(p.w > 0) || !(p.l > 0)) continue;
    const q = Math.floor(p.qty);
    if (!(q >= 1)) continue;
    if (q > 500) return bad('That is a lot of pieces. Keep each line to 500 or fewer.');
    const sa = Math.max(o.seam || 0, 0) * 2;
    for (let i = 0; i < q; i++) list.push({ w: p.w + sa, l: p.l + sa });
    area += q * p.w * p.l;
  }
  if (!list.length) return bad('Add at least one piece with a width, a length and how many you need.');
  const turn = o.turn && !(o.repeat > 0);
  // Without turning, every piece lies as typed. With turning, try a few simple layouts and keep the shortest.
  const tries: Placed[][] = [list];
  if (turn) {
    tries.push(list.map((p) => (p.w >= p.l ? p : { w: p.l, l: p.w })));  // long side across the fabric
    tries.push(list.map((p) => (p.w <= p.l ? p : { w: p.l, l: p.w })));  // long side along the fabric
    tries.push(list.map((p) => (p.w > usable && p.l <= usable ? { w: p.l, l: p.w } : p)));
  }
  let best: ReturnType<typeof shelve> | null = null;
  for (const t of tries) {
    if (t.some((p) => p.w > usable + 1e-9)) continue;
    const s = shelve(t, usable, o.repeat || 0);
    if (!best || s.length < best.length) best = s;
  }
  if (!best) {
    const widest = Math.max(...list.map((p) => Math.min(p.w, turn ? p.l : Infinity)));
    return bad(`The widest piece (${+widest.toFixed(1)} with seams) is wider than the usable fabric (${+usable.toFixed(1)}${sh ? ' after shrinkage' : ''}).${turn ? '' : ' Tick "pieces may be turned" if the fabric has no direction.'}`);
  }
  const laid = best.length;
  const buy = laid / (1 - sh);                                   // washed fabric is shorter, so buy more
  const withExtra = buy * (1 + Math.max(o.extra || 0, 0) / 100);
  const total = ceilTo(withExtra, o.repeat || 0);
  const waste = Math.max(0, (1 - area / (total * o.width)) * 100);
  return { ok: true, msg: '', usableWidth: usable, rows: best.rows, rowHeights: best.heights, laidLength: laid, buyLength: buy, total, area, waste };
}
