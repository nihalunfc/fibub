// Quilt size, backing, binding and batting. All lengths in one unit (the page offers inches or centimetres).
export interface QuiltIn {
  cols: number; rows: number; bw: number; bh: number;   // blocks across and down, finished block size
  sash: number;                                          // finished sashing width between blocks (0 = none)
  b1: number; b2: number;                                // finished widths of an inner and an outer border (0 = none)
  over: number;                                          // backing and batting extra on EACH side of the top
  fabW: number;                                          // usable width of the backing and binding fabric
  seam: number;                                          // seam allowance for joining backing panels
  bindW: number;                                         // cut width of a binding strip
  bindExtra: number;                                     // extra length for corners and joins
}
export const DEFAULT_IN: QuiltIn = { cols: 4, rows: 5, bw: 12, bh: 12, sash: 0, b1: 0, b2: 0, over: 4, fabW: 40, seam: 0.5, bindW: 2.5, bindExtra: 12 };
const ceil = (v: number) => Math.ceil(v - 1e-9);

export function quilt(i: QuiltIn) {
  const bad = (msg: string) => ({ ok: false as const, msg });
  for (const [v, n] of [[i.cols, 'blocks across'], [i.rows, 'blocks down']] as const) if (!(v >= 1) || v > 100 || Math.floor(v) !== v) return bad(`Type a whole number of ${n} from 1 to 100.`);
  if (!(i.bw > 0) || !(i.bh > 0)) return bad('Type a block size more than 0.');
  if ([i.sash, i.b1, i.b2, i.over, i.seam, i.bindExtra].some((v) => !(v >= 0))) return bad('Sashing, borders and extras cannot be negative.');
  if (!(i.fabW > 0) || !(i.bindW > 0)) return bad('Type the fabric width and the binding strip width (more than 0).');
  if (i.seam * 2 >= i.fabW) return bad('The seam allowance is too big for this fabric width.');
  const bd = i.b1 + i.b2;
  const topW = i.cols * i.bw + (i.cols - 1) * i.sash + 2 * bd;
  const topH = i.rows * i.bh + (i.rows - 1) * i.sash + 2 * bd;
  const backW = topW + 2 * i.over, backH = topH + 2 * i.over;
  // Backing: panels sewn side by side, in one of two directions; keep the one that needs less fabric.
  const panels = (need: number) => { let n = 1; while (n * i.fabW - (n - 1) * 2 * i.seam < need - 1e-9) n++; return n; };
  const nUp = panels(backW), nAcross = panels(backH);
  const lenUp = nUp * backH, lenAcross = nAcross * backW;   // seams run down the quilt / across the quilt
  const across = lenAcross < lenUp;
  const back = across ? { panels: nAcross, length: lenAcross, seams: nAcross - 1, dir: 'across' as const, panelCut: backW }
    : { panels: nUp, length: lenUp, seams: nUp - 1, dir: 'down' as const, panelCut: backH };
  // Binding: all round the top plus extra, cut into strips as long as the usable width.
  const perimeter = 2 * (topW + topH);
  const bindLen = perimeter + i.bindExtra;
  const strips = ceil(bindLen / i.fabW);
  const bindFabric = strips * i.bindW;
  return { ok: true as const, msg: '', topW, topH, backW, backH, back, perimeter, bindLen, strips, bindFabric, battW: backW, battH: backH, area: topW * topH };
}
// Typical packaged batting sizes in inches (brands differ, so treat as a guide): smallest one that covers the batting in either direction.
export const BATTING_IN: [string, number, number][] = [['Crib', 45, 60], ['Throw', 60, 60], ['Twin', 72, 90], ['Full', 81, 96], ['Queen', 90, 108], ['King', 120, 120]];
export function battingPack(w: number, h: number) {
  return BATTING_IN.filter(([, a, b]) => (a >= w && b >= h) || (a >= h && b >= w)).sort((x, y) => x[1] * x[2] - y[1] * y[2])[0] || null;
}
