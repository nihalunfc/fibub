// Primer design: nearest-neighbour melting temperature (SantaLucia 1998 unified parameters, with the monovalent/Mg2+
// corrections of SantaLucia 1998 or Owczarzy 2008), and a search for primer pairs around a target region of a template.
// Single-primer checks (runs, hairpins, dimers, repeats elsewhere) reuse ./primer. No DOM.
import { rc, gcCount, runs, hairpin, dimer, sites, molWeight } from './primer.ts';

const R = 1.987; // cal / (K mol)
// SantaLucia (1998) PNAS 95:1460, unified nearest-neighbour table: [dH kcal/mol, dS cal/(K mol)] for 5'-XY-3' / 3'-X'Y'-5'.
const NN: Record<string, [number, number]> = {
  'AA/TT': [-7.9, -22.2], 'AT/TA': [-7.2, -20.4], 'TA/AT': [-7.2, -21.3], 'CA/GT': [-8.5, -22.7], 'GT/CA': [-8.4, -22.4],
  'CT/GA': [-7.8, -21.0], 'GA/CT': [-8.2, -22.2], 'CG/GC': [-10.6, -27.2], 'GC/CG': [-9.8, -24.4], 'GG/CC': [-8.0, -19.9],
};
const INIT_GC: [number, number] = [0.1, -2.8], INIT_AT: [number, number] = [2.3, 4.1], SYM: [number, number] = [0, -1.4];
const CB: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
function stack(a: string, b: string): [number, number] {
  const k = a + b + '/' + CB[a] + CB[b];
  if (NN[k]) return NN[k];
  const r = k.split('').reverse().join('');
  return NN[r];
}

export type TmOpts = {
  /** monovalent cations (Na+ + K+ + Tris/2), mM */ mono: number;
  /** Mg2+, mM */ mg: number;
  /** dNTPs, mM */ dntp: number;
  /** primer concentration, nM */ primer: number;
  /** template concentration, nM (small compared with the primer) */ template?: number;
  salt?: 'owczarzy2008' | 'santalucia1998';
};
export const DEFAULT_TM: TmOpts = { mono: 50, mg: 1.5, dntp: 0.2, primer: 250, template: 0, salt: 'owczarzy2008' };

/** Salt correction as in Biopython's MeltingTemp.salt_correction (methods 5 and 7), re-written here. */
function saltCorr(seq: string, o: TmOpts, method: 5 | 7) {
  const { mono: Mon0, mg: Mg, dntp } = o, n = seq.length, gc = gcCount(seq) / n;
  if (method === 5) {
    let Mon = Mon0;
    if (Mg > 0 && dntp < Mg) Mon += 120 * Math.sqrt(Mg - dntp);
    return 0.368 * (n - 1) * Math.log(Mon * 1e-3);
  }
  const mon = Mon0 * 1e-3;
  let mg = Mg * 1e-3;
  if (dntp > 0) {
    const d = dntp * 1e-3, ka = 3e4;
    mg = (-(ka * d - ka * mg + 1) + Math.sqrt((ka * d - ka * mg + 1) ** 2 + 4 * ka * mg)) / (2 * ka);
  }
  let a = 3.92, b = -0.911, c = 6.26, d = 1.42, e = -48.2, f = 52.5, g = 8.31;
  if (Mon0 > 0) {
    const ratio = Math.sqrt(mg) / mon;
    if (ratio < 0.22) return (4.29 * gc - 3.95) * 1e-5 * Math.log(mon) + 9.4e-6 * Math.log(mon) ** 2;
    if (ratio < 6) {
      a = 3.92 * (0.843 - 0.352 * Math.sqrt(mon) * Math.log(mon));
      d = 1.42 * (1.279 - 4.03e-3 * Math.log(mon) - 8.03e-3 * Math.log(mon) ** 2);
      g = 8.31 * (0.486 - 0.258 * Math.log(mon) + 5.25e-3 * Math.log(mon) ** 3);
    }
  }
  const lm = Math.log(mg);
  return (a + b * lm + gc * (c + d * lm) + (1 / (2 * (n - 1))) * (e + f * lm + g * lm * lm)) * 1e-5;
}

/** Sum of the nearest-neighbour and initiation terms for a perfect duplex: [dH kcal/mol, dS cal/(K mol)]. */
export function nnSums(seq: string, selfComp = false): [number, number] {
  let h = 0, s = 0;
  for (const e of [seq[0], seq[seq.length - 1]]) { const t = e === 'G' || e === 'C' ? INIT_GC : INIT_AT; h += t[0]; s += t[1]; }
  for (let i = 0; i + 1 < seq.length; i++) { const t = stack(seq[i], seq[i + 1]); h += t[0]; s += t[1]; }
  if (selfComp) { h += SYM[0]; s += SYM[1]; }
  return [h, s];
}
export const isSelfComp = (s: string) => s === rc(s);

/** Melting temperature in °C of a perfectly matched primer/template duplex (A, C, G, T only; length 2 or more). */
export function nnTm(seq: string, o: TmOpts = DEFAULT_TM) {
  if (seq.length < 2) return NaN;
  const self = isSelfComp(seq);
  let [h, s] = nnSums(seq, self);
  const method = o.salt === 'santalucia1998' ? 5 : 7;
  const corr = saltCorr(seq, o, method);
  const k = self ? o.primer * 1e-9 : (o.primer - (o.template ?? 0) / 2) * 1e-9;
  if (method === 5) s += corr;
  let tm = (1000 * h) / (s + R * Math.log(k)) - 273.15;
  if (method === 7) tm = 1 / (1 / (tm + 273.15) + corr) - 273.15;
  return tm;
}

/** Free energy of a stem of Watson-Crick pairs at 37 °C (kcal/mol, negative = stable), nearest-neighbour stacks plus initiation. */
export function stemDG(stem: string) {
  if (stem.length < 2) return 0;
  const [h, s] = nnSums(stem);
  return h - 310.15 * s / 1000;
}

export type Limits = {
  minLen: number; optLen: number; maxLen: number;
  minTm: number; optTm: number; maxTm: number;
  minGC: number; maxGC: number;
  maxRun: number; maxPairTmDiff: number;
  minSize: number; maxSize: number;
};
export const DEFAULTS: Limits = { minLen: 18, optLen: 22, maxLen: 27, minTm: 57, optTm: 60, maxTm: 63, minGC: 40, maxGC: 60, maxRun: 4, maxPairTmDiff: 3, minSize: 100, maxSize: 500 };
/** Short amplicons for SYBR/TaqMan style qPCR. */
export const QPCR: Limits = { minLen: 18, optLen: 21, maxLen: 25, minTm: 58, optTm: 60, maxTm: 62, minGC: 40, maxGC: 60, maxRun: 3, maxPairTmDiff: 2, minSize: 70, maxSize: 150 };

export type Primer = {
  seq: string; strand: 'F' | 'R';
  /** 0-based start of the binding site on the top strand, and its end (exclusive) */ start: number; end: number;
  len: number; tm: number; gc: number; clamp: number; run: number; hairpinStem: number; hairpinDG: number; selfLen: number; self3: number; selfDG: number;
  repeats: number; penalty: number; flags: string[];
};

function single(tpl: string, start: number, len: number, strand: 'F' | 'R', L: Limits, tmo: TmOpts): Primer | null {
  const site = tpl.slice(start, start + len);
  const seq = strand === 'F' ? site : rc(site);
  const gcp = (100 * gcCount(seq)) / len;
  if (gcp < L.minGC || gcp > L.maxGC) return null;
  const tm = nnTm(seq, tmo);
  if (!(tm >= L.minTm && tm <= L.maxTm)) return null;
  const run = runs(seq).run.len;
  if (run > L.maxRun) return null;
  const cl = gcCount(seq.slice(-5));
  if (cl > 3) return null; // a clamp of 4 or 5 G/C in the last 5 bases mis-primes
  const hp = hairpin(seq, 3), hpDG = hp.stem >= 3 ? stemDG(seq.slice(hp.i, hp.i + hp.stem)) : 0;
  const sd = dimer(seq, seq);
  const sdG = sd.longest >= 3 ? stemDG(seq.slice(sd.at.ai, sd.at.ai + sd.longest)) : 0;
  if (sd.threePrime >= 5 || hp.stem >= 6 && hpDG < -3) return null;
  let pen = Math.abs(tm - L.optTm) + 0.2 * Math.abs(len - L.optLen) + 0.1 * Math.abs(gcp - 50);
  const flags: string[] = [];
  if (cl === 0) { pen += 2; flags.push('no G/C in last 5 bases'); }
  if (sd.longest > 4) { pen += (sd.longest - 4) * 0.8; flags.push(`self-dimer ${sd.longest} bp`); }
  if (sd.threePrime >= 3) { pen += (sd.threePrime - 2) * 1.5; flags.push(`3′ self-dimer ${sd.threePrime} bp`); }
  if (hp.stem >= 4) { pen += (hp.stem - 3) * 0.7; flags.push(`hairpin ${hp.stem} bp`); }
  if (run === L.maxRun) pen += 0.5;
  if (/[GC]$/.test(seq) === false) pen += 0.5;
  return { seq, strand, start, end: start + len, len, tm, gc: gcp, clamp: cl, run, hairpinStem: hp.stem, hairpinDG: hpDG, selfLen: sd.longest, self3: sd.threePrime, selfDG: sdG, repeats: 0, penalty: pen, flags };
}

/** Other places (up to one mismatch, 3′ end exact) where the primer would also bind. */
export function otherSites(tpl: string, p: Primer) {
  const all = sites(tpl, p.seq, 1, 4);
  return all.filter((s) => !(s.pos === p.start && s.strand === (p.strand === 'F' ? '+' : '−')));
}

export type Pair = {
  f: Primer; r: Primer; size: number; tmDiff: number; heteroLen: number; hetero3: number; heteroDG: number; penalty: number; flags: string[]; amplicon: string;
};
export type SearchResult = { pairs: Pair[]; nF: number; nR: number; tested: { f: number; r: number }; note: string };

export type Target = { start: number; end: number }; // 0-based, end exclusive

/** Look for primer pairs around a target. Forward primers lie left of the target, reverse primers right of it. */
export function search(tpl: string, target: Target, L: Limits, tmo: TmOpts, top = 10): SearchResult {
  const n = tpl.length;
  if (target.start < 0 || target.end > n || target.end <= target.start) throw new Error('The target must lie inside the template: check its start and end.');
  if (L.minLen > L.maxLen || L.minTm > L.maxTm) throw new Error('A minimum is larger than its maximum: check the length and Tm limits.');
  if (L.minSize > L.maxSize) throw new Error('The smallest product is larger than the largest.');
  if (target.end - target.start > L.maxSize - 2 * L.minLen) throw new Error(`The target is ${target.end - target.start} bp, too long for a product of at most ${L.maxSize} bp. Raise the largest product size or shorten the target.`);
  const fs: Primer[] = [], rs: Primer[] = [];
  const fLo = Math.max(0, target.end - L.maxSize), fHi = target.start - L.minLen;
  for (let st = fLo; st <= fHi; st++) for (let len = L.minLen; len <= L.maxLen; len++) {
    if (st + len > target.start) break;
    const p = single(tpl, st, len, 'F', L, tmo); if (p) fs.push(p);
  }
  const rHi = Math.min(n, target.start + L.maxSize);
  for (let en = target.end + L.minLen; en <= rHi; en++) for (let len = L.minLen; len <= L.maxLen; len++) {
    const st = en - len; if (st < target.end) break;
    const p = single(tpl, st, len, 'R', L, tmo); if (p) rs.push(p);
  }
  const nF = fs.length, nR = rs.length;
  if (!nF || !nR) return { pairs: [], nF, nR, tested: { f: 0, r: 0 }, note: !nF && !nR ? 'No primer on either side passes the limits. Relax the Tm or GC limits, or allow a larger product.' : `No ${nF ? 'reverse' : 'forward'} primer passes the limits on that side of the target. Relax the limits or allow a larger product.` };
  // best candidates per side, then check repeats elsewhere only for those
  const byPen = (a: Primer, b: Primer) => a.penalty - b.penalty;
  const pick = (ps: Primer[], k: number) => {
    // keep at most 3 per start/end position so the shortlist is varied
    const seen = new Map<number, number>(), out: Primer[] = [];
    for (const p of ps.sort(byPen)) { const key = p.strand === 'F' ? p.end : p.start, c = seen.get(key) ?? 0; if (c >= 2) continue; seen.set(key, c + 1); out.push(p); if (out.length >= k) break; }
    return out;
  };
  const sf = pick(fs, 60), sr = pick(rs, 60);
  for (const p of [...sf, ...sr]) {
    const o = otherSites(tpl, p); p.repeats = o.length;
    if (o.length) { p.penalty += 3 * o.length; p.flags.push(`${o.length} other binding site${o.length > 1 ? 's' : ''} in the template`); }
  }
  const pairs: Pair[] = [];
  const mid = (L.minSize + L.maxSize) / 2;
  for (const f of sf) for (const r of sr) {
    const size = r.end - f.start;
    if (size < L.minSize || size > L.maxSize) continue;
    const tmDiff = Math.abs(f.tm - r.tm);
    if (tmDiff > L.maxPairTmDiff) continue;
    const d = Math.max(dimer(f.seq, r.seq).longest, dimer(r.seq, f.seq).longest), d3 = Math.max(dimer(f.seq, r.seq).threePrime, dimer(r.seq, f.seq).threePrime);
    if (d3 >= 5) continue;
    const dd = dimer(f.seq, r.seq), hDG = dd.longest >= 3 ? stemDG(f.seq.slice(dd.at.ai, dd.at.ai + dd.longest)) : 0;
    let pen = f.penalty + r.penalty + 0.8 * tmDiff + 0.004 * Math.abs(size - mid);
    const flags: string[] = [];
    if (d > 4) { pen += (d - 4) * 0.8; flags.push(`primer-dimer ${d} bp`); }
    if (d3 >= 3) { pen += (d3 - 2) * 1.5; flags.push(`3′ primer-dimer ${d3} bp`); }
    pairs.push({ f, r, size, tmDiff, heteroLen: d, hetero3: d3, heteroDG: hDG, penalty: pen, flags: [...flags, ...f.flags.map((x) => 'F: ' + x), ...r.flags.map((x) => 'R: ' + x)], amplicon: tpl.slice(f.start, r.end) });
  }
  pairs.sort((a, b) => a.penalty - b.penalty);
  // avoid ten near-identical pairs: skip a pair that shares both primers' 3' ends with one already kept
  const out: Pair[] = [];
  for (const p of pairs) { if (out.some((q) => q.f.end === p.f.end && q.r.start === p.r.start)) continue; out.push(p); if (out.length >= top) break; }
  return { pairs: out, nF, nR, tested: { f: sf.length, r: sr.length }, note: out.length ? '' : 'Primers pass on both sides, but no pair fits the product size and Tm difference. Allow a larger product or a larger Tm difference.' };
}

/** Read FASTA or plain letters; returns the first record's upper-case A, C, G, T only, and how many other characters were dropped. */
export function readTemplate(text: string) {
  let name = 'template', body = text;
  const m = text.match(/^\s*>([^\n\r]*)/);
  if (m) { name = m[1].trim() || name; const rest = text.slice(text.indexOf('\n') + 1); const next = rest.search(/\n\s*>/); body = next >= 0 ? rest.slice(0, next) : rest; if (!text.includes('\n')) body = ''; }
  const up = body.toUpperCase().replace(/U/g, 'T').replace(/[\s\d]/g, '');
  const seq = up.replace(/[^ACGT]/g, '');
  return { name, seq, dropped: up.length - seq.length };
}
/** The target written in the sequence with brackets, e.g. ACGT[TTTT]ACGT; returns the plain sequence and the 0-based range. */
export function bracketTarget(text: string) {
  const i = text.indexOf('['), j = text.indexOf(']');
  if (i < 0 || j < i) return null;
  const clean = (s: string) => s.toUpperCase().replace(/[^ACGT]/g, '');
  const a = clean(text.slice(0, i)), b = clean(text.slice(i + 1, j)), c = clean(text.slice(j + 1));
  return { seq: a + b + c, start: a.length, end: a.length + b.length };
}
export { molWeight, rc, gcCount };
