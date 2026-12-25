// Probability paradoxes, no DOM: exact answers and one-trial simulators. Each simulator returns [hits, counted] pairs, one per series,
// so a running estimate hits/counted converges to the exact answer. Checked in tests/eqviz2/probability-paradoxes.mjs.
import { rng } from './distributions.ts';
export { rng };
export type U = () => number;
export type Pair = [number, number];

// ---------- Monty Hall with n doors ----------
/** One car, you pick a door, the host opens k other doors. A host who knows only opens goats; one who does not opens k random doors, and rounds where he shows the car are void. */
export function montyExact(n: number, k: number, knows: boolean) {
  if (n < 3 || k < 1 || k > n - 2) return null;
  if (knows) return { stay: 1 / n, switch: (n - 1) / n / (n - 1 - k), voidP: 0 };
  return { stay: 1 / (n - k), switch: 1 / (n - k), voidP: 1 - (n - k) / n };
}
export function montyTrial(n: number, k: number, knows: boolean, u: U): { void: boolean; stay: boolean; switch: boolean } {
  const car = Math.floor(u() * n), pick = Math.floor(u() * n), others: number[] = [];
  for (let d = 0; d < n; d++) if (d !== pick) others.push(d);
  let opened: number[];
  if (knows) { const goats = others.filter((d) => d !== car); for (let i = goats.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [goats[i], goats[j]] = [goats[j], goats[i]]; } opened = goats.slice(0, k); }
  else { for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; } opened = others.slice(0, k); if (opened.includes(car)) return { void: true, stay: false, switch: false }; }
  const left = others.filter((d) => !opened.includes(d)), sw = left[Math.floor(u() * left.length)];
  return { void: false, stay: pick === car, switch: sw === car };
}

// ---------- Birthday ----------
export function birthdayExact(n: number, days = 365): number { if (n > days) return 1; let q = 1; for (let i = 0; i < n; i++) q *= (days - i) / days; return 1 - q; }
export const sharedWithYou = (n: number, days = 365) => 1 - Math.pow((days - 1) / days, n);
export function peopleForHalf(days = 365, shared = false): number { for (let n = 1; n <= 5 * days; n++) if ((shared ? sharedWithYou(n, days) : birthdayExact(n, days)) >= 0.5) return n; return 0; }
export function birthdayTrial(n: number, days: number, u: U): { pair: boolean; you: boolean } {
  const seen = new Uint8Array(days); let pair = false, you = false; const mine = Math.floor(u() * days);
  for (let i = 0; i < n; i++) { const b = Math.floor(u() * days); if (seen[b]) pair = true; seen[b] = 1; if (i > 0 && b === mine) you = true; }
  // person 0 is "you" for the shared-with-you count: the others are people 1..n-1
  return { pair, you };
}

// ---------- Boy or girl ----------
export type BG = 'older' | 'atleast' | 'tuesday';
export const boyGirlExact: Record<BG, number> = { older: 1 / 2, atleast: 1 / 3, tuesday: 13 / 27 };
/** Two children, each a boy or girl with chance 1/2 and born on a day of the week 1/7 each. Returns [both boys, family fits the clue]. */
export function boyGirlTrial(c: BG, u: U): Pair {
  const s = [0, 1].map(() => ({ boy: u() < 0.5, day: Math.floor(u() * 7) }));
  const fits = c === 'older' ? s[0].boy : c === 'atleast' ? s[0].boy || s[1].boy : s.some((k) => k.boy && k.day === 2);
  return fits ? [s[0].boy && s[1].boy ? 1 : 0, 1] : [0, 0];
}

// ---------- Bertrand's box ----------
export const boxExact = 2 / 3;
/** Three boxes (two gold, one silver and one gold, two silver). A random coin from a random box is gold; is the other coin gold too? */
export function boxTrial(u: U): Pair {
  const box = Math.floor(u() * 3), a = u() < 0.5 ? 0 : 1, coins = box === 0 ? [1, 1] : box === 1 ? [1, 0] : [0, 0];
  return coins[a] === 1 ? [coins[1 - a], 1] : [0, 0];
}

// ---------- Bertrand's chord ----------
export type Method = 'ends' | 'radius' | 'middle';
export const chordExact: Record<Method, number> = { ends: 1 / 3, radius: 1 / 2, middle: 1 / 4 };
export type Chord = { x1: number; y1: number; x2: number; y2: number; long: boolean };
/** A chord of the unit circle drawn by the chosen recipe; long = longer than sqrt(3), the side of the inscribed triangle. */
export function chord(m: Method, u: U): Chord {
  let x1: number, y1: number, x2: number, y2: number;
  if (m === 'ends') { const a = 2 * Math.PI * u(), b = 2 * Math.PI * u(); x1 = Math.cos(a); y1 = Math.sin(a); x2 = Math.cos(b); y2 = Math.sin(b); }
  else {
    let d: number, t: number;
    if (m === 'radius') { d = u(); t = 2 * Math.PI * u(); }
    else { d = Math.sqrt(u()); t = 2 * Math.PI * u(); } // midpoint uniform in the disc
    const h = Math.sqrt(1 - d * d), cx = d * Math.cos(t), cy = d * Math.sin(t), tx = -Math.sin(t), ty = Math.cos(t);
    x1 = cx + h * tx; y1 = cy + h * ty; x2 = cx - h * tx; y2 = cy - h * ty;
  }
  return { x1, y1, x2, y2, long: Math.hypot(x2 - x1, y2 - y1) > Math.sqrt(3) };
}

// ---------- Simpson ----------
export type Cell = { s: number; n: number };
export type Simpson = { rate: (c: Cell) => number; groups: { a: Cell; b: Cell }[]; total: { a: Cell; b: Cell }; winSub: ('A' | 'B' | 'tie')[]; winAll: 'A' | 'B' | 'tie'; reversed: boolean };
const rt = (c: Cell) => (c.n > 0 ? c.s / c.n : NaN);
const win = (a: number, b: number): 'A' | 'B' | 'tie' => (Math.abs(a - b) < 1e-12 ? 'tie' : a > b ? 'A' : 'B');
export function simpson(groups: { a: Cell; b: Cell }[]): Simpson | { error: string } {
  for (const g of groups) for (const c of [g.a, g.b]) { if (![c.s, c.n].every(Number.isFinite) || c.s < 0 || c.n <= 0 || c.s > c.n || !Number.isInteger(c.s) || !Number.isInteger(c.n)) return { error: 'Each box needs whole numbers with 0 ≤ successes ≤ total and total of at least 1.' }; }
  const sum = (k: 'a' | 'b'): Cell => ({ s: groups.reduce((p, g) => p + g[k].s, 0), n: groups.reduce((p, g) => p + g[k].n, 0) });
  const total = { a: sum('a'), b: sum('b') }, winSub = groups.map((g) => win(rt(g.a), rt(g.b))), winAll = win(rt(total.a), rt(total.b));
  const reversed = winSub.every((w) => w !== 'tie' && w === winSub[0]) && winAll !== 'tie' && winAll !== winSub[0];
  return { rate: rt, groups, total, winSub, winAll, reversed };
}

// ---------- Base rate ----------
export function baseRate(prev: number, sens: number, fpr: number) {
  const tp = prev * sens, fp = (1 - prev) * fpr, pos = tp + fp;
  return { ppv: pos > 0 ? tp / pos : NaN, tp, fp, fn: prev * (1 - sens), tn: (1 - prev) * (1 - fpr), pos, npv: 1 - pos > 0 ? ((1 - prev) * (1 - fpr)) / (1 - pos) : NaN };
}
/** One person: positive test? then are they truly ill? Returns [ill, positive]. */
export function baseTrial(prev: number, sens: number, fpr: number, u: U): Pair { const ill = u() < prev, pos = u() < (ill ? sens : fpr); return pos ? [ill ? 1 : 0, 1] : [0, 0]; }

// ---------- St Petersburg ----------
/** Flip until the first head on flip k, win 2^k dollars (k = 1, 2, ...). With a bankroll of 2^L dollars the payout is capped, and the expected value is L + 1. */
export const stPeteCappedEV = (L: number) => L + 1;
export function stPeteTrial(L: number, u: U): number { let k = 1; while (u() < 0.5 && k < 1000) k++; return k >= 1000 ? Infinity : Math.min(2 ** k, L > 0 ? 2 ** L : Infinity); }

// ---------- Gambler's fallacy ----------
/** P(no run of k or more identical flips in n fair flips); sym = either side, else heads only. */
export function noRun(n: number, k: number, sym = false): number {
  if (k <= 1) return n === 0 ? 1 : 0;
  if (n === 0) return 1; let st = new Float64Array(k).fill(0); // st[r] = probability the current run has length r
  st[1] = 1; if (!sym) { st = new Float64Array(k); st[0] = 0.5; st[1] = 0.5; } // heads-only: state 0 = last flip tails
  for (let i = 1; i < n; i++) {
    const nx = new Float64Array(k);
    if (sym) { for (let r = 1; r < k; r++) { if (r + 1 < k) nx[r + 1] += st[r] * 0.5; nx[1] += st[r] * 0.5; } }
    else { for (let r = 0; r < k; r++) { nx[0] += st[r] * 0.5; if (r + 1 < k) nx[r + 1] += st[r] * 0.5; } }
    st = nx;
  }
  return st.reduce((p, q) => p + q, 0);
}
export const runProb = (n: number, k: number, sym = false) => 1 - noRun(n, k, sym);
/** A stateful fair-coin streamer: each call flips once and reports, for every k = 0..K, the pair [next is heads, preceded by k heads in a row]. */
export function gamblerStream(K: number, u: U): { step: () => Pair[]; flips: number[] } {
  let run = 0; const flips: number[] = [];
  return { flips, step: () => { const h = u() < 0.5 ? 1 : 0; const out: Pair[] = Array.from({ length: K + 1 }, (_, k) => (run >= k ? [h, 1] : [0, 0]) as Pair); run = h ? run + 1 : 0; if (flips.length < 4000) flips.push(h); return out; } };
}
