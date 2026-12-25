// Gene set enrichment: over-representation (hypergeometric / one-sided Fisher exact test) and GSEA-style running
// enrichment score (Subramanian et al. 2005). Plain TypeScript, no DOM. Gene sets come from a pasted GMT file.
import { lgamma } from './distributions.ts';
import { bh, mulberry } from './differential-expression.ts';
import { parseTable, num } from './num.ts';

export type GeneSet = { name: string; desc: string; genes: string[] };
export const key = (g: string) => g.trim().toUpperCase();

/** GMT: one set per line, tab separated: name, description, then the genes. Falls back to spaces or commas if a line has no tabs. */
export function parseGmt(text: string): { sets: GeneSet[]; notes: string[] } {
  const sets: GeneSet[] = [], notes: string[] = [], seen = new Set<string>();
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim(); if (!line || line.startsWith('#')) continue;
    let f = raw.split('\t').map((s) => s.trim());
    if (f.length < 3) f = line.split(/[,;\s]+/);
    if (f.length < 3) { notes.push(`Skipped a line with fewer than three fields: "${line.slice(0, 40)}".`); continue; }
    const genes = [...new Set(f.slice(2).map(key).filter(Boolean))];
    let name = f[0]; if (seen.has(name)) { notes.push(`The set name "${name}" appears twice; the second one was renamed.`); let i = 2; while (seen.has(name + '_' + i)) i++; name = name + '_' + i; }
    seen.add(name); sets.push({ name, desc: f[1], genes });
  }
  return { sets, notes };
}

/** One gene per line (or separated by commas, spaces, semicolons). A header line "gene" is dropped. */
export function parseGeneList(text: string): string[] {
  const out: string[] = [], seen = new Set<string>();
  const rows = text.replace(/\r/g, '').split('\n');
  for (let r = 0; r < rows.length; r++) {
    const cells = rows[r].split(/[\t,;\s]+/).filter(Boolean);
    // a table: only the first column is a gene name when there are several numeric-looking columns
    const take = cells.length > 1 && cells.slice(1).every((c) => Number.isFinite(num(c))) ? [cells[0]] : cells;
    for (const c of take) { const k = key(c); if (k && !seen.has(k)) { seen.add(k); out.push(k); } }
  }
  if (out.length && /^(GENE|GENES|SYMBOL|GENE_SYMBOL|GENESYMBOL|ID|NAME)$/.test(out[0])) out.shift();
  return out;
}

export type Ranked = { genes: string[]; score: number[]; dup: number; skipped: number };
/** Two columns: gene, score. Header and notes above are skipped. A repeated gene keeps the score with the largest size. Sorted high to low. */
export function parseRanked(text: string): Ranked {
  const rows = parseTable(text), map = new Map<string, number>(); let dup = 0, skipped = 0;
  for (const r of rows) {
    if (r.length < 2) { skipped++; continue; }
    const s = num(r[r.length >= 2 ? 1 : 0]), g = key(r[0]);
    if (!g || !Number.isFinite(s)) { skipped++; continue; }
    if (map.has(g)) { dup++; if (Math.abs(s) > Math.abs(map.get(g)!)) map.set(g, s); } else map.set(g, s);
  }
  const genes = [...map.keys()].sort((a, b) => map.get(b)! - map.get(a)! || (a < b ? -1 : 1));
  return { genes, score: genes.map((g) => map.get(g)!), dup, skipped: Math.max(0, skipped - 1) };
}

// ---------- over-representation ----------
const lchoose = (n: number, k: number) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
/** P(X >= k) for X ~ hypergeometric: population N with K marked, n drawn. Same as the one-sided (greater) Fisher exact test. */
export function hyperSf(k: number, N: number, K: number, n: number): number {
  const lo = Math.max(k, 0, n + K - N), hi = Math.min(K, n);
  if (lo > hi) return 0; if (k <= Math.max(0, n + K - N)) return 1;
  const base = lchoose(N, n); let s = 0;
  for (let x = lo; x <= hi; x++) s += Math.exp(lchoose(K, x) + lchoose(N - K, n - x) - base);
  return Math.min(1, s);
}

export type OraRow = { name: string; desc: string; size: number; inSet: number; listSize: number; bgSize: number; overlap: string[]; expected: number; fold: number; p: number; fdr: number };
export type OraOptions = { minSize: number; maxSize: number };
export type OraResult = { rows: OraRow[]; N: number; n: number; listFound: number; listMissing: string[]; tested: number; dropped: number; notes: string[] };

/** background: genes that could have been in the list. If empty, every gene in the GMT file is used. */
export function ora(list: string[], background: string[], sets: GeneSet[], opt: OraOptions): OraResult {
  const notes: string[] = [];
  let bg = new Set(background.map(key));
  if (!bg.size) { for (const s of sets) for (const g of s.genes) bg.add(g); notes.push('No background was given, so every gene in the gene-set file is the background. A background of the genes that were measured is better.'); }
  const L = new Set(list.map(key)), missing: string[] = [];
  const inBg = [...L].filter((g) => bg.has(g));
  for (const g of L) if (!bg.has(g)) missing.push(g);
  const N = bg.size, n = inBg.length, rows: OraRow[] = []; let dropped = 0;
  if (n === 0) return { rows, N, n, listFound: 0, listMissing: missing, tested: 0, dropped, notes };
  const Lb = new Set(inBg);
  for (const s of sets) {
    const members = s.genes.filter((g) => bg.has(g)), K = members.length;
    if (K < opt.minSize || K > opt.maxSize) { dropped++; continue; }
    const overlap = members.filter((g) => Lb.has(g)), k = overlap.length;
    const expected = (n * K) / N;
    rows.push({ name: s.name, desc: s.desc, size: s.genes.length, inSet: K, listSize: n, bgSize: N, overlap, expected, fold: expected > 0 ? k / expected : NaN, p: hyperSf(k, N, K, n), fdr: NaN });
  }
  const q = bh(rows.map((r) => r.p)); rows.forEach((r, i) => (r.fdr = q[i]));
  rows.sort((a, b) => a.p - b.p || b.overlap.length - a.overlap.length);
  return { rows, N, n, listFound: n, listMissing: missing, tested: rows.length, dropped, notes };
}

// ---------- GSEA ----------
export type GseaOptions = { minSize: number; maxSize: number; weight: number; perms: number; seed: number };
export type SetPrep = { name: string; desc: string; size: number; pos: number[]; genes: string[] };

/** Sets cut down to the genes present in the ranked list (positions sorted). Sets outside min..max size are dropped. */
export function prepareSets(ranked: Ranked, sets: GeneSet[], opt: Pick<GseaOptions, 'minSize' | 'maxSize'>): { prep: SetPrep[]; dropped: number } {
  const at = new Map<string, number>(); ranked.genes.forEach((g, i) => at.set(g, i));
  const prep: SetPrep[] = []; let dropped = 0;
  for (const s of sets) {
    const pos = [...new Set(s.genes.filter((g) => at.has(g)).map((g) => at.get(g)!))].sort((a, b) => a - b);
    if (pos.length < opt.minSize || pos.length > opt.maxSize) { dropped++; continue; }
    prep.push({ name: s.name, desc: s.desc, size: s.genes.length, pos, genes: pos.map((i) => ranked.genes[i]) });
  }
  return { prep, dropped };
}

/** Weights |r|^p along the list, and the total of them (the hits' share is taken from these). */
export const weights = (score: number[], p: number) => score.map((r) => (p === 0 ? 1 : Math.abs(r) ** p));

/** Enrichment score from the sorted hit positions: the largest departure from zero of the running sum
 *  P_hit - P_miss. The sum only turns at hits, so it is enough to look just before and just after each hit. */
export function enrichmentScore(pos: ArrayLike<number>, w: ArrayLike<number>, N: number): { es: number; at: number } {
  const K = pos.length; let nr = 0; for (let j = 0; j < K; j++) nr += w[pos[j]];
  const nm = N - K; if (!(nr > 0) || nm <= 0) return { es: 0, at: 0 };
  let cum = 0, mx = 0, mn = 0, mxAt = 0, mnAt = 0;
  for (let j = 0; j < K; j++) {
    const p = pos[j], before = cum / nr - (p - j) / nm;
    if (before < mn) { mn = before; mnAt = p - 1; }
    cum += w[p];
    const after = cum / nr - (p + 1 - (j + 1)) / nm;
    if (after > mx) { mx = after; mxAt = p; }
  }
  return mx >= -mn ? { es: mx, at: mxAt } : { es: mn, at: Math.max(0, mnAt) };
}

/** The full running sum, one value per gene in the list (for the plot). */
export function runningSum(pos: number[], w: number[], N: number): number[] {
  const K = pos.length, hit = new Uint8Array(N); let nr = 0; for (const p of pos) { hit[p] = 1; nr += w[p]; }
  const nm = N - K, out = new Array<number>(N); let ph = 0, pm = 0;
  for (let i = 0; i < N; i++) { if (hit[i]) ph += w[i] / nr; else pm += 1 / nm; out[i] = ph - pm; }
  return out;
}

export type GseaRow = { name: string; desc: string; size: number; inList: number; es: number; nes: number; p: number; fdr: number; at: number; leading: string[]; pos: number[]; nullEs: Float64Array };

/** Permutation ES for one set: `perms` random gene sets of the same size drawn from the ranked list. Reproducible from the seed. */
export function permuteSet(K: number, w: ArrayLike<number>, N: number, perms: number, rand: () => number): Float64Array {
  const out = new Float64Array(perms), idx = new Uint32Array(N), pos = new Uint32Array(K);
  for (let i = 0; i < N; i++) idx[i] = i;
  for (let t = 0; t < perms; t++) {
    for (let j = 0; j < K; j++) { const r = j + Math.floor(rand() * (N - j)), a = idx[j]; idx[j] = idx[r]; idx[r] = a; pos[j] = idx[j]; }
    out[t] = enrichmentScore(pos.sort(), w, N).es; // sorts the typed array numerically in place
  }
  return out;
}

/** One set scored: observed ES, the null from permutations, normalised and p. FDR is added by finishGsea. */
export function scoreSet(s: SetPrep, w: number[], ranked: Ranked, perms: number, seed: number, index: number): GseaRow {
  const N = ranked.genes.length, { es, at } = enrichmentScore(s.pos, w, N);
  const rand = mulberry((seed * 2654435761 + index * 40503 + s.pos.length * 97) >>> 0);
  const nullEs = permuteSet(s.pos.length, w, N, perms, rand);
  let sp = 0, np = 0, sn = 0, nn = 0, ge = 0, tot = 0;
  for (const v of nullEs) { if (v >= 0) { sp += v; np++; } else { sn += v; nn++; } if (es >= 0 ? v >= es : v <= es) ge++; if ((es >= 0) === (v >= 0)) tot++; }
  const mean = es >= 0 ? (np ? sp / np : NaN) : nn ? sn / nn : NaN;
  const nes = Number.isFinite(mean) && mean !== 0 ? es / Math.abs(mean) : NaN;
  const p = (ge + 1) / (tot + 1);   // the observed score counts as one of the permutations, so p is never 0
  const leadPos = es >= 0 ? s.pos.filter((i) => i <= at) : s.pos.filter((i) => i > at);
  return { name: s.name, desc: s.desc, size: s.size, inList: s.pos.length, es, nes, p, fdr: NaN, at, leading: leadPos.map((i) => ranked.genes[i]), pos: s.pos, nullEs };
}

/** FDR q-values as in the GSEA paper: for a set with NES x, the share of null NES (all sets, same sign) at least as extreme as x,
 *  divided by the share of observed NES at least as extreme. Capped at 1 and made monotone along the ranking. */
export function finishGsea(rows: GseaRow[]): GseaRow[] {
  const nullPos: number[] = [], nullNeg: number[] = [];
  for (const r of rows) {
    let sp = 0, np = 0, sn = 0, nn = 0;
    for (const v of r.nullEs) { if (v >= 0) { sp += v; np++; } else { sn += v; nn++; } }
    const mp = np ? sp / np : NaN, mn = nn ? sn / nn : NaN;
    for (const v of r.nullEs) { if (v >= 0 && mp > 0) nullPos.push(v / mp); else if (v < 0 && mn < 0) nullNeg.push(v / Math.abs(mn)); }
  }
  nullPos.sort((a, b) => a - b); nullNeg.sort((a, b) => b - a);
  const obsPos = rows.filter((r) => r.nes > 0).map((r) => r.nes).sort((a, b) => a - b), obsNeg = rows.filter((r) => r.nes < 0).map((r) => r.nes).sort((a, b) => b - a);
  const geCount = (sorted: number[], x: number, pos: boolean) => { // how many are >= x (pos) or <= x (neg)
    let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (pos ? sorted[m] >= x : sorted[m] <= x) hi = m; else lo = m + 1; } return sorted.length - lo; };
  for (const r of rows) {
    if (!Number.isFinite(r.nes)) { r.fdr = NaN; continue; }
    const pos = r.nes > 0, nul = pos ? nullPos : nullNeg, obs = pos ? obsPos : obsNeg;
    const a = nul.length ? geCount(nul, r.nes, pos) / nul.length : 0, b = obs.length ? geCount(obs, r.nes, pos) / obs.length : 1;
    r.fdr = b > 0 ? Math.min(1, a / b) : 1;
  }
  const order = rows.filter((r) => Number.isFinite(r.nes)).sort((a, b) => Math.abs(a.nes) - Math.abs(b.nes)); // least extreme first
  for (const sign of [1, -1]) { let m = 1; for (const r of order.filter((x) => Math.sign(x.nes) === sign)) { m = Math.min(m, r.fdr); r.fdr = m; } }
  return rows.sort((a, b) => (Number.isFinite(a.fdr) ? a.fdr : 2) - (Number.isFinite(b.fdr) ? b.fdr : 2) || Math.abs(b.nes) - Math.abs(a.nes));
}

/** Everything at once (the page calls scoreSet itself, a set at a time, so the screen stays alive). */
export function gsea(ranked: Ranked, sets: GeneSet[], opt: GseaOptions): { rows: GseaRow[]; dropped: number } {
  const { prep, dropped } = prepareSets(ranked, sets, opt), w = weights(ranked.score, opt.weight);
  return { rows: finishGsea(prep.map((s, i) => scoreSet(s, w, ranked, opt.perms, opt.seed, i))), dropped };
}

// ---------- the built-in example (made-up genes, so no biology is implied) ----------
export function exampleGse(seed = 20261208): { gmt: string; ranked: string; list: string; background: string } {
  const u = mulberry(seed), nrm = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  const N = 1500, genes = Array.from({ length: N }, (_, i) => 'GENE' + String(i + 1).padStart(4, '0'));
  const perm = genes.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const sets: { name: string; desc: string; g: number[] }[] = [];
  let at = 0; const take = (k: number) => { const out = perm.slice(at, at + k); at += k; return out; };
  const up = take(60), down = take(45), mixed = take(50);
  const shift = new Map<number, number>();
  up.forEach((g) => shift.set(g, 1.15)); down.forEach((g) => shift.set(g, -1.1)); mixed.forEach((g, i) => shift.set(g, i % 2 ? 0.9 : -0.9));
  const sub = (src: number[], k: number) => src.slice(0, k);
  sets.push({ name: 'UP_PATHWAY_A', desc: 'made-up, mostly raised', g: [...sub(up, 38), ...take(7)] });
  sets.push({ name: 'UP_PATHWAY_B', desc: 'made-up, partly raised', g: [...sub(up.slice(25), 18), ...take(22)] });
  sets.push({ name: 'DOWN_PATHWAY_C', desc: 'made-up, mostly lowered', g: [...sub(down, 30), ...take(6)] });
  sets.push({ name: 'MIXED_PATHWAY_D', desc: 'made-up, raised and lowered', g: mixed.slice(0, 40) });
  for (let k = 0; k < 8; k++) sets.push({ name: 'RANDOM_SET_' + String.fromCharCode(69 + k), desc: 'made-up, nothing special', g: take(25 + Math.floor(u() * 60)) });
  const score = genes.map((_, i) => nrm() + (shift.get(i) ?? 0));
  const order = genes.map((_, i) => i).sort((a, b) => score[b] - score[a]);
  const gmt = sets.map((s) => [s.name, s.desc, ...s.g.map((i) => genes[i])].join('\t')).join('\n');
  const ranked = 'gene\tscore\n' + order.map((i) => `${genes[i]}\t${score[i].toFixed(3)}`).join('\n');
  const list = order.slice(0, 120).map((i) => genes[i]).join('\n');
  return { gmt, ranked, list, background: genes.join('\n') };
}
