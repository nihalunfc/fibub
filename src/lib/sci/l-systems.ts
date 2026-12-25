// Lindenmayer systems with a turtle (#T1809). Pure maths, no DOM.
// Rules are context-free: one symbol becomes a string; several rules for the same symbol are chosen at random by weight.

export type Alt = { w: number; to: string };
export type Rules = Map<string, Alt[]>;
export const CAP = 400000;

/** Parse lines like "F -> F+F--F+F" or, for random rules, "F -> 0.3 : F[+F]F" on several lines. Returns rules or an error message. */
export function parseRules(text: string): { rules: Rules; error: string } {
  const rules: Rules = new Map();
  const lines = text.split(/\n|;/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  for (const line of lines) {
    const m = line.match(/^(\S)\s*(?:->|→|=)\s*(.*)$/);
    if (!m) return { rules, error: `Cannot read the rule "${line}". Write it like F -> F+F--F+F, one rule per line.` };
    let rhs = m[2].replace(/\s+/g, ''), w = NaN;
    const wm = rhs.match(/^([0-9]*\.?[0-9]+):(.*)$/);
    if (wm) { w = Number(wm[1]); rhs = wm[2]; }
    if (/[=>]|->/.test(rhs)) return { rules, error: `The rule "${line}" has a second arrow. Put one rule on each line.` };
    const list = rules.get(m[1]) ?? [];
    list.push({ w, to: rhs });
    rules.set(m[1], list);
  }
  for (const list of rules.values()) {
    const known = list.filter((a) => Number.isFinite(a.w)).reduce((s, a) => s + a.w, 0), blank = list.filter((a) => !Number.isFinite(a.w));
    const share = blank.length ? Math.max(0, 1 - known) / blank.length || 1 / list.length : 0;
    for (const a of blank) a.w = list.length === blank.length ? 1 : share;
    const tot = list.reduce((s, a) => s + a.w, 0);
    if (!(tot > 0)) return { rules, error: 'A random rule needs weights above zero.' };
    for (const a of list) a.w /= tot;
  }
  return { rules, error: '' };
}

export const isStochastic = (r: Rules) => [...r.values()].some((l) => l.length > 1);

/** Expected string length after 0..n steps, computed from symbol counts (no string built). Infinity when it overflows. */
export function predictLengths(axiom: string, rules: Rules, n: number): number[] {
  let counts = new Map<string, number>();
  for (const c of axiom) counts.set(c, (counts.get(c) ?? 0) + 1);
  const out = [axiom.length];
  for (let i = 0; i < n; i++) {
    const next = new Map<string, number>();
    for (const [c, k] of counts) {
      const alts = rules.get(c);
      if (!alts) { next.set(c, (next.get(c) ?? 0) + k); continue; }
      for (const a of alts) for (const d of a.to) next.set(d, (next.get(d) ?? 0) + k * a.w);
    }
    counts = next;
    let t = 0; for (const k of counts.values()) t += k;
    out.push(t);
  }
  return out;
}

/** Largest number of steps whose expected length stays within the cap (at most n). */
export function allowedSteps(axiom: string, rules: Rules, n: number, cap = CAP): number {
  const L = predictLengths(axiom, rules, n);
  let k = 0; while (k < n && L[k + 1] <= cap) k++;
  return k;
}

export function rng(seed: number) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Rewrite the axiom n times. Stops (capped = true) if the string would pass the cap. */
export function expand(axiom: string, rules: Rules, n: number, seed = 1, cap = CAP): { s: string; steps: number; capped: boolean } {
  const rand = rng(seed);
  let s = axiom, steps = 0;
  for (let i = 0; i < n; i++) {
    const parts: string[] = []; let len = 0;
    for (const c of s) {
      const alts = rules.get(c);
      let to = c;
      if (alts) { if (alts.length === 1) to = alts[0].to; else { let r = rand(), k = 0; while (k < alts.length - 1 && r >= alts[k].w) { r -= alts[k].w; k++; } to = alts[k].to; } }
      len += to.length; if (len > cap) return { s, steps, capped: true };
      parts.push(to);
    }
    s = parts.join(''); steps++;
  }
  return { s, steps, capped: false };
}

export type Drawing = { x: Float32Array; y: Float32Array; d: Uint8Array; n: number; moves: number };

/** Turtle graphics. draw: symbols that move and draw; skip: symbols that move without drawing. + turns left, - right, | turn around, [ ] push and pop. */
export function interpret(s: string, angleDeg: number, startDeg = 0, draw = 'FG', skip = 'f'): Drawing {
  let cnt = 0; for (const c of s) if (draw.includes(c)) cnt++;
  const X = new Float32Array(cnt * 2), Y = new Float32Array(cnt * 2), D = new Uint8Array(cnt);
  const ang = (angleDeg * Math.PI) / 180;
  let x = 0, y = 0, h = (startDeg * Math.PI) / 180, k = 0, depth = 0, moves = 0;
  const st: number[] = [];
  for (const c of s) {
    if (draw.includes(c)) { const nx = x + Math.cos(h), ny = y + Math.sin(h); X[2 * k] = x; Y[2 * k] = y; X[2 * k + 1] = nx; Y[2 * k + 1] = ny; D[k] = Math.min(255, depth); k++; x = nx; y = ny; }
    else if (skip.includes(c)) { x += Math.cos(h); y += Math.sin(h); moves++; }
    else if (c === '+') h += ang;
    else if (c === '-') h -= ang;
    else if (c === '|') h += Math.PI;
    else if (c === '[') { st.push(x, y, h); depth++; }
    else if (c === ']') { if (st.length >= 3) { h = st.pop()!; y = st.pop()!; x = st.pop()!; depth = Math.max(0, depth - 1); } }
  }
  return { x: X, y: Y, d: D, n: cnt, moves };
}

export function bounds(dr: Drawing) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < dr.n * 2; i++) { if (dr.x[i] < x0) x0 = dr.x[i]; if (dr.x[i] > x1) x1 = dr.x[i]; if (dr.y[i] < y0) y0 = dr.y[i]; if (dr.y[i] > y1) y1 = dr.y[i]; }
  if (!Number.isFinite(x0)) return { x0: 0, x1: 1, y0: 0, y1: 1 };
  return { x0, x1, y0, y1 };
}

/** Root-mean-square distance of the segment midpoints from their centre: grows by the scale factor s each step for self-similar curves. */
export function spread(dr: Drawing): number {
  if (!dr.n) return 0;
  let mx = 0, my = 0;
  for (let i = 0; i < dr.n; i++) { mx += dr.x[2 * i] + dr.x[2 * i + 1]; my += dr.y[2 * i] + dr.y[2 * i + 1]; }
  mx /= 2 * dr.n; my /= 2 * dr.n;
  let q = 0;
  for (let i = 0; i < dr.n; i++) { const a = (dr.x[2 * i] + dr.x[2 * i + 1]) / 2 - mx, b = (dr.y[2 * i] + dr.y[2 * i + 1]) / 2 - my; q += a * a + b * b; }
  return Math.sqrt(q / dr.n);
}

/** Similarity dimension log N / log s from the last two steps with the segment length held fixed. N = growth of the segment count, s = growth of the spread. */
export function dimensionEstimate(axiom: string, rules: Rules, n: number, angle: number, start: number, draw: string, skip: string): { D: number; N: number; s: number } | null {
  if (n < 2) return null;
  const a = expand(axiom, rules, n - 1, 1), b = expand(axiom, rules, n, 1);
  if (a.steps !== n - 1 || b.steps !== n) return null;
  const da = interpret(a.s, angle, start, draw, skip), db = interpret(b.s, angle, start, draw, skip);
  if (!da.n || !db.n) return null;
  const N = db.n / da.n, sa = spread(da), sb = spread(db);
  if (!(sa > 0) || !(sb > 0)) return null;
  const s = sb / sa;
  if (!(N > 1.0001) || !(s > 1.0001)) return null;
  return { D: Math.log(N) / Math.log(s), N, s };
}

export function svgOf(dr: Drawing, w = 1000, h = 1000, ink = '#000', bg = '#fff', pad = 20): string {
  const b = bounds(dr), sx = (w - 2 * pad) / Math.max(1e-9, b.x1 - b.x0), sy = (h - 2 * pad) / Math.max(1e-9, b.y1 - b.y0), sc = Math.min(sx, sy);
  const ox = (w - sc * (b.x1 - b.x0)) / 2 - sc * b.x0, oy = (h - sc * (b.y1 - b.y0)) / 2 + sc * b.y1;
  let p = '';
  for (let i = 0; i < dr.n; i++) p += `M${(ox + sc * dr.x[2 * i]).toFixed(1)} ${(oy - sc * dr.y[2 * i]).toFixed(1)}L${(ox + sc * dr.x[2 * i + 1]).toFixed(1)} ${(oy - sc * dr.y[2 * i + 1]).toFixed(1)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/><path d="${p}" fill="none" stroke="${ink}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`;
}
