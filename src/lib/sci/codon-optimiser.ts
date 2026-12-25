// Codon optimiser: translate, back-translate and re-code a coding sequence for a host using a codon usage table (most frequent codon,
// harmonised to the source gene's relative usage, or sampled in proportion to usage), with the codon adaptation index (Sharp and Li 1987),
// GC and GC3, a CAI profile along the gene, removal of unwanted restriction sites and homopolymer runs by silent changes, and a check of
// the 5' end for hairpins. No DOM.
import { CODONS, HOSTS, TABLE_ORDER, type Host } from './codon-optimiser-tables.ts';
import { rc, hairpin } from './primer.ts';
import { stemDG } from './primer-design.ts';

export { CODONS, HOSTS };
export type { Host };
const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
export const CODE: Record<string, string> = Object.fromEntries(CODONS.map((c, i) => [c, AA[i]]));
export const SYN: Record<string, string[]> = {};
for (const c of CODONS) (SYN[CODE[c]] ??= []).push(c);
export type Freq = Record<string, number>;

export const hostFreq = (h: Host): Freq => Object.fromEntries(TABLE_ORDER.map((c, i) => [c, h.perThousand[i]]));
/** Reads a codon usage table: pairs of a codon (DNA or RNA letters) followed by a frequency, in any layout (Kazusa, GenScript, plain lists). */
export function parseUsage(text: string): { freq: Freq; found: number } {
  const freq: Freq = {};
  const re = /\b([ACGTUacgtu]{3})\b[^0-9A-Za-z.\-]{0,12}?(?:[A-Za-z*]{1,3}\s+)?(\d+(?:\.\d+)?)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) { const c = m[1].toUpperCase().replace(/U/g, 'T'); if (!(c in freq)) freq[c] = Number(m[2]); }
  return { freq, found: Object.keys(freq).length };
}
/** Relative adaptiveness w of each codon: its frequency over that of the most frequent synonymous codon (zero counts are taken as 0.5, after Sharp and Li). */
export function weights(freq: Freq): Record<string, number> {
  const w: Record<string, number> = {};
  for (const aa of Object.keys(SYN)) {
    const f = SYN[aa].map((c) => (freq[c] ?? 0) || 0.5), mx = Math.max(...f);
    SYN[aa].forEach((c, i) => (w[c] = f[i] / mx));
  }
  return w;
}
/** Fraction of its amino acid's usage that each codon takes. */
export function fractions(freq: Freq): Record<string, number> {
  const p: Record<string, number> = {};
  for (const aa of Object.keys(SYN)) { const f = SYN[aa].map((c) => freq[c] ?? 0), s = f.reduce((a, b) => a + b, 0) || 1; SYN[aa].forEach((c, i) => (p[c] = f[i] / s)); }
  return p;
}

export const clean = (s: string) => s.toUpperCase().replace(/U/g, 'T').replace(/[^ACGT]/g, '');
export function translate(dna: string) { let p = ''; for (let i = 0; i + 3 <= dna.length; i += 3) p += CODE[dna.slice(i, i + 3)] ?? 'X'; return p; }
export function gcStats(dna: string) {
  let gc = 0, g3 = 0, n3 = 0;
  for (let i = 0; i < dna.length; i++) if (dna[i] === 'G' || dna[i] === 'C') { gc++; if (i % 3 === 2) g3++; }
  for (let i = 2; i < dna.length; i += 3) n3++;
  return { gc: dna.length ? (100 * gc) / dna.length : 0, gc3: n3 ? (100 * g3) / n3 : 0 };
}
const EXCL = new Set(['ATG', 'TGG', 'TAA', 'TAG', 'TGA']);
/** Codon adaptation index: the geometric mean of w over the codons, leaving out Met, Trp and stop codons (Sharp and Li 1987). */
export function cai(dna: string, w: Record<string, number>) {
  let s = 0, n = 0;
  for (let i = 0; i + 3 <= dna.length; i += 3) { const c = dna.slice(i, i + 3); if (EXCL.has(c) || !(c in w)) continue; s += Math.log(w[c]); n++; }
  return n ? Math.exp(s / n) : NaN;
}
/** CAI over a sliding window of `win` codons (geometric mean); one value per codon, centred, edges use the codons available. */
export function profile(dna: string, w: Record<string, number>, win = 10) {
  const lw: (number | null)[] = []; for (let i = 0; i + 3 <= dna.length; i += 3) { const c = dna.slice(i, i + 3); lw.push(EXCL.has(c) || !(c in w) ? null : Math.log(w[c])); }
  const out: number[] = [], h = Math.floor(win / 2);
  for (let i = 0; i < lw.length; i++) { let s = 0, n = 0; for (let j = Math.max(0, i - h); j <= Math.min(lw.length - 1, i + h); j++) if (lw[j] !== null) { s += lw[j]!; n++; } out.push(n ? Math.exp(s / n) : 1); }
  return out;
}

export type Input = { name: string; kind: 'dna' | 'protein'; protein: string; dna: string; hadStop: boolean };
export function readInput(text: string, kind: 'auto' | 'dna' | 'protein' = 'auto'): Input {
  let name = 'sequence', body = text;
  const m = text.match(/^\s*>([^\n\r]*)/);
  if (m) { name = m[1].trim().split(/\s+/)[0] || name; body = text.replace(/^\s*>[^\n]*\n?/, ''); const nx = body.search(/\n\s*>/); if (nx >= 0) body = body.slice(0, nx); }
  const raw = body.replace(/[\s\d]/g, '').toUpperCase();
  if (!raw) throw new Error('Paste a protein or a coding DNA sequence.');
  const isDna = kind === 'dna' || (kind === 'auto' && /^[ACGTU]+$/.test(raw) && raw.length >= 9);
  if (isDna) {
    const d = raw.replace(/U/g, 'T'); if (/[^ACGT]/.test(d)) throw new Error(`The DNA has letters other than A, C, G, T (for example "${(d.match(/[^ACGT]/) ?? ['?'])[0]}"). Remove them or choose "protein".`);
    if (d.length % 3) throw new Error(`The DNA is ${d.length} bases long, which is not a multiple of 3 (${d.length % 3} extra). Check that it starts at the first codon and has no gaps.`);
    let dna = d, hadStop = false; if (/^(TAA|TAG|TGA)$/.test(dna.slice(-3))) { hadStop = true; dna = dna.slice(0, -3); }
    const prot = translate(dna), st = prot.indexOf('*'); if (st >= 0) throw new Error(`There is a stop codon at codon ${st + 1}, inside the sequence. Check the reading frame.`);
    if (dna.length < 3) throw new Error('The sequence is too short.');
    return { name, kind: 'dna', protein: prot, dna, hadStop };
  }
  let p = raw; let hadStop = false; if (p.endsWith('*')) { hadStop = true; p = p.slice(0, -1); }
  const bad = p.match(/[^ACDEFGHIKLMNPQRSTVWY]/); if (bad) throw new Error(bad[0] === '*' ? 'There is a * (stop) inside the protein. Remove it or split the sequence.' : `"${bad[0]}" is not one of the 20 amino acid letters. Remove it, or if this is DNA choose "DNA".`);
  if (!p.length) throw new Error('The protein is empty.');
  return { name, kind: 'protein', protein: p, dna: '', hadStop };
}

export type Mode = 'max' | 'harmonise' | 'sample';
export type Opts = { mode: Mode; freq: Freq; srcFreq?: Freq; srcDna?: string; seed?: number; avoid?: string[]; maxRun?: number; fixHairpin?: boolean; stop?: string };
function rng(seed: number) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export type Violation = { a: number; b: number; kind: 'site' | 'run'; label: string };
export function violations(dna: string, avoid: string[], maxRun: number): Violation[] {
  const out: Violation[] = [];
  for (const s of avoid) for (const [pat, tag] of [[s, ''], [rc(s), ' (reverse strand)']] as const) { if (tag && pat === s) continue; for (let i = dna.indexOf(pat); i >= 0; i = dna.indexOf(pat, i + 1)) out.push({ a: i, b: i + pat.length, kind: 'site', label: s + tag }); }
  if (maxRun > 0) for (let i = 0; i < dna.length; ) { let j = i; while (j < dna.length && dna[j] === dna[i]) j++; if (j - i > maxRun) out.push({ a: i, b: j, kind: 'run', label: `${dna[i]}×${j - i}` }); i = j; }
  return out;
}
export function hairpin5(dna: string) {
  const s = dna.slice(0, 60), h = hairpin(s, 3);
  return { stem: h.stem, dg: h.stem >= 3 ? stemDG(s.slice(h.i, h.i + h.stem)) : 0 };
}

function setCodon(c: string[], i: number, v: string) { c[i] = v; }
export function optimise(protein: string, o: Opts) {
  const w = weights(o.freq), p = fractions(o.freq), n = protein.length, rand = rng(o.seed ?? 1);
  const codons: string[] = [];
  if (o.mode === 'harmonise') {
    if (!o.srcDna || !o.srcFreq) throw new Error('Harmonising needs the original DNA of the gene (paste DNA, not protein) and its source organism.');
    const ps = fractions(o.srcFreq);
    for (let i = 0; i < n; i++) {
      const src = o.srcDna.slice(3 * i, 3 * i + 3), target = ps[src] ?? 0.5;
      let best = '', bd = 9;
      for (const c of SYN[protein[i]]) { const d = Math.abs(p[c] - target); if (d < bd - 1e-12 || (Math.abs(d - bd) <= 1e-12 && p[c] > p[best])) { bd = d; best = c; } }
      codons.push(best);
    }
  } else for (let i = 0; i < n; i++) {
    const syn = SYN[protein[i]];
    if (o.mode === 'max') codons.push(syn.reduce((a, b) => (p[b] > p[a] || (p[b] === p[a] && w[b] > w[a]) ? b : a)));
    else { let r = rand(), pick = syn[syn.length - 1]; for (const c of syn) { if ((r -= p[c]) <= 0) { pick = c; break; } } codons.push(pick); }
  }
  const avoid = (o.avoid ?? []).filter(Boolean), maxRun = o.maxRun ?? 0;
  const dna = () => codons.join('');
  const count = () => violations(dna(), avoid, maxRun).reduce((a, v) => a + (v.kind === 'site' ? 10 : v.b - v.a - maxRun), 0);
  const unresolved: string[] = [];
  let removed = 0;
  if (avoid.length || maxRun > 0) {
    for (let guard = 0; guard < 400; guard++) {
      const vs = violations(dna(), avoid, maxRun); if (!vs.length) break;
      const v = vs.find((x) => !unresolved.includes(`${x.label}@${x.a}`)); if (!v) break;
      const idx: number[] = []; for (let k = Math.floor(v.a / 3); k <= Math.floor((v.b - 1) / 3); k++) if (k < n) idx.push(k);
      const base = count(); let best: { sets: [number, string][]; cnt: number; wt: number } | null = null;
      const tryOne = (sets: [number, string][]) => {
        const old = sets.map(([k]) => codons[k]); sets.forEach(([k, c]) => setCodon(codons, k, c));
        const cnt = count(), wt = sets.reduce((a, [, c]) => a + Math.log(w[c]), 0);
        sets.forEach(([k], j) => setCodon(codons, k, old[j]));
        if (cnt < base && (!best || cnt < best.cnt || (cnt === best.cnt && wt > best.wt))) best = { sets, cnt, wt };
      };
      for (const k of idx) for (const c of SYN[protein[k]]) if (c !== codons[k]) tryOne([[k, c]]);
      if (!best) for (let x = 0; x < idx.length; x++) for (let y = x + 1; y < idx.length; y++) for (const c1 of SYN[protein[idx[x]]]) for (const c2 of SYN[protein[idx[y]]]) if (c1 !== codons[idx[x]] || c2 !== codons[idx[y]]) tryOne([[idx[x], c1], [idx[y], c2]]);
      if (best) { (best as { sets: [number, string][] }).sets.forEach(([k, c]) => setCodon(codons, k, c)); removed++; } else unresolved.push(`${v.label}@${v.a}`);
    }
  }
  let hpFixed = false;
  if (o.fixHairpin) {
    for (let round = 0; round < 12; round++) {
      const cur = hairpin5(dna()); if (cur.stem < 6) break;
      const baseCnt = count(); let best: { k: number; c: string; stem: number; dg: number } | null = null;
      for (let k = 1; k < Math.min(n, 20); k++) for (const c of SYN[protein[k]]) {
        if (c === codons[k] || w[c] < 0.2) continue;
        const old = codons[k]; codons[k] = c; const h = hairpin5(dna()), cnt = count(); codons[k] = old;
        if (cnt > baseCnt) continue;
        if (h.stem < cur.stem || (h.stem === cur.stem && h.dg > cur.dg + 0.3)) if (!best || h.stem < best.stem || (h.stem === best.stem && h.dg > best.dg)) best = { k, c, ...h };
      }
      if (!best) break; codons[best.k] = best.c; hpFixed = true;
    }
  }
  let out = dna(); if (o.stop) out += o.stop;
  return { dna: out, removed, unresolved, hpFixed, changedFromMax: 0 };
}

export function describe(dna: string, freq: Freq, avoid: string[] = [], maxRun = 0) {
  const w = weights(freq), body = dna.length % 3 === 0 && /^(TAA|TAG|TGA)$/.test(dna.slice(-3)) ? dna.slice(0, -3) : dna, g = gcStats(body), pr = profile(body, w, 10);
  const codonsList: string[] = []; for (let i = 0; i + 3 <= body.length; i += 3) codonsList.push(body.slice(i, i + 3));
  const rare = codonsList.filter((c) => !EXCL.has(c) && w[c] < 0.2).length;
  const vs = violations(body, avoid, maxRun), hp = hairpin5(body);
  return { codons: codonsList.length, cai: cai(body, w), gc: g.gc, gc3: g.gc3, minWindow: pr.length ? Math.min(...pr) : NaN, profile: pr, rare, sites: vs.filter((v) => v.kind === 'site').length, runs: vs.filter((v) => v.kind === 'run').length, hp, violations: vs };
}
export function backTranslate(protein: string, freq: Freq) { return optimise(protein, { mode: 'max', freq }).dna; }
