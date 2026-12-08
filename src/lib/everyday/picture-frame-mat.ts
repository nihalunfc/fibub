// Mat borders and window for a print in a frame. Any one unit (all numbers in the same unit). Plain TypeScript, no DOM.

export type MatOpts = { frameW: number; frameH: number; printW: number; printH: number; overlap: number; weighted: boolean; extraPct: number };
export type MatResult = { ok: boolean; error?: string; openW: number; openH: number; side: number; top: number; bottom: number; offsetLeft: number; offsetTop: number; hidden: number; steps: string[] };

export function mat(o: MatOpts): MatResult {
  const bad = (error: string): MatResult => ({ ok: false, error, openW: 0, openH: 0, side: 0, top: 0, bottom: 0, offsetLeft: 0, offsetTop: 0, hidden: 0, steps: [] });
  for (const v of [o.frameW, o.frameH, o.printW, o.printH]) if (!Number.isFinite(v) || v <= 0) return bad('Type the frame and print sizes as numbers more than 0.');
  if (!Number.isFinite(o.overlap) || o.overlap < 0) return bad('Overlap must be 0 or more (0.25 in or 6 mm is usual).');
  if (!Number.isFinite(o.extraPct) || o.extraPct < 0) return bad('Extra bottom weight must be 0 or more.');
  const openW = o.printW - 2 * o.overlap, openH = o.printH - 2 * o.overlap;
  if (openW <= 0 || openH <= 0) return bad('The overlap is bigger than the print allows: lower it.');
  if (openW >= o.frameW || openH >= o.frameH) return bad('The print window is not smaller than the frame: use a bigger frame or a smaller print.');
  const side = (o.frameW - openW) / 2;
  const vert = o.frameH - openH;
  const p = o.weighted ? o.extraPct / 100 : 0;
  const top = vert / (2 + p), bottom = top * (1 + p);
  const f = (v: number) => +v.toFixed(3);
  return { ok: true, openW, openH, side, top, bottom, offsetLeft: side, offsetTop: top, hidden: o.overlap,
    steps: [
      `Window width = print width - 2 × overlap = ${f(o.printW)} - 2 × ${f(o.overlap)} = ${f(openW)}`,
      `Window height = ${f(o.printH)} - 2 × ${f(o.overlap)} = ${f(openH)}`,
      `Side border = (frame width - window width) ÷ 2 = (${f(o.frameW)} - ${f(openW)}) ÷ 2 = ${f(side)}`,
      `Top + bottom = frame height - window height = ${f(o.frameH)} - ${f(openH)} = ${f(vert)}`,
      o.weighted ? `Bottom is ${f(o.extraPct)}% more than top: top = ${f(vert)} ÷ (2 + ${f(p)}) = ${f(top)}, bottom = ${f(bottom)}` : `Even: top = bottom = ${f(vert)} ÷ 2 = ${f(top)}`,
    ] };
}

export const FRAMES_IN = [[5, 7], [8, 10], [8.5, 11], [11, 14], [12, 16], [16, 20], [18, 24], [20, 24], [24, 36]];
