// Formula finder: molecular formulas that fit an accurate mass (and optionally an isotope pattern).
// Enumerates element counts inside a ppm window, filters with the "Seven Golden Rules" ideas of Kind and Fiehn (2007, BMC Bioinformatics 8:105):
// element limits, LEWIS and SENIOR rules, H/C, heteroatom ratios and heteroatom combinations; then scores each candidate by mass error and
// by how well its theoretical isotope pattern (src/lib/sci/chem.ts) matches the measured peaks. Plain TypeScript, no DOM.
import { ADDUCTS, BY_SYMBOL, ELECTRON, atomMass, adductFormula, clusterPattern, hill, isotopePattern, parseFormula, ppm, type Adduct, type Formula } from './chem.ts';

export const ELEMENT_ORDER = ['C', 'H', 'N', 'O', 'P', 'S', 'F', 'Cl', 'Br', 'I', 'Si', 'Na', 'K'] as const;
export type Sym = (typeof ELEMENT_ORDER)[number];
export const VALENCE: Record<Sym, number> = { C: 4, H: 1, N: 3, O: 2, P: 3, S: 2, F: 1, Cl: 1, Br: 1, I: 1, Si: 4, Na: 1, K: 1 };
export type Limits = Record<Sym, [number, number]>;
export const DEFAULT_LIMITS: Limits = { C: [0, 60], H: [0, 120], N: [0, 10], O: [0, 15], P: [0, 3], S: [0, 4], F: [0, 0], Cl: [0, 0], Br: [0, 0], I: [0, 0], Si: [0, 0], Na: [0, 0], K: [0, 0] };

export type Rules = { lewis: boolean; senior: boolean; hc: 'off' | 'common' | 'extended'; ratios: 'off' | 'common' | 'extended'; combos: boolean };
export const DEFAULT_RULES: Rules = { lewis: true, senior: true, hc: 'extended', ratios: 'common', combos: true };
// H/C and element/C ratio limits, "common" (about 99.7 % of known compounds) and "extended" (about 99.99 %), after Kind and Fiehn 2007, Table 3.
const HC: Record<string, [number, number]> = { common: [0.2, 3.1], extended: [0.1, 6] };
const RATIO: Record<string, Partial<Record<Sym, number>>> = {
  common: { F: 1.5, Cl: 0.8, Br: 0.8, N: 1.3, O: 1.2, P: 0.3, S: 0.8, Si: 0.5 },
  extended: { F: 6, Cl: 2, Br: 2, N: 4, O: 3, P: 2, S: 3, Si: 1 },
};

export type Cand = { counts: Record<Sym, number>; formula: string; ionFormula: string; neutralMass: number; ionMz: number; ppm: number; mDa: number; rdbe: number; hc: number; iso?: IsoMatch; score: number };
export type IsoMatch = { cosine: number; matched: number; expected: number; rows: { k: number; theoMz: number; theo: number; measMz: number | null; meas: number | null }[] };

/** The mass added to M by an adduct (everything except the multiple of M), in u, and the charge and multiplier. */
export function adductDelta(ad: Adduct): { delta: number; z: number; mult: number } {
  const mass = (t: string) => (t ? [...parseFormula(t).counts].reduce((s, [k, n]) => s + atomMass(k).exact * n, 0) : 0);
  return { delta: mass(ad.add) - mass(ad.remove) - ad.charge * ELECTRON, z: Math.abs(ad.charge) || 1, mult: ad.mult };
}

const MASS: Record<Sym, number> = Object.fromEntries(ELEMENT_ORDER.map((s) => [s, atomMass(s).exact])) as Record<Sym, number>;

export const rdbe = (c: Record<Sym, number>) => c.C + c.Si - (c.H + c.F + c.Cl + c.Br + c.I + c.Na + c.K) / 2 + (c.N + c.P) / 2 + 1;

/** LEWIS (integer, non-negative RDBE for a neutral even-electron molecule) and SENIOR (valence sums) rules. */
export function lewisSenior(c: Record<Sym, number>): { lewis: boolean; senior: boolean } {
  const r = rdbe(c);
  const lewis = r >= 0 && Number.isInteger(r);
  let sum = 0, n = 0, maxV = 0;
  for (const s of ELEMENT_ORDER) { if (c[s]) { sum += c[s] * VALENCE[s]; n += c[s]; maxV = Math.max(maxV, VALENCE[s]); } }
  const senior = n > 0 && sum % 2 === 0 && sum >= 2 * maxV && sum >= 2 * (n - 1);
  return { lewis, senior };
}

export function passesRules(c: Record<Sym, number>, r: Rules): { ok: boolean; why: string } {
  const ls = lewisSenior(c);
  if (r.lewis && !ls.lewis) return { ok: false, why: 'LEWIS: RDBE must be a whole number of at least 0' };
  if (r.senior && !ls.senior) return { ok: false, why: 'SENIOR: the valences cannot all be satisfied' };
  if (c.C > 0) {
    if (r.hc !== 'off') { const [lo, hi] = HC[r.hc]; const x = c.H / c.C; if (x < lo || x > hi) return { ok: false, why: `H/C ${x.toFixed(2)} is outside ${lo} to ${hi}` }; }
    if (r.ratios !== 'off') for (const s of ELEMENT_ORDER) { const lim = RATIO[r.ratios][s]; if (lim !== undefined && c[s] / c.C > lim) return { ok: false, why: `${s}/C ${(c[s] / c.C).toFixed(2)} is above ${lim}` }; }
  }
  if (r.combos) {
    const { N, O, P, S } = c;
    if (N > 1 && O > 1 && P > 1 && S > 1 && (N >= 10 || O >= 20 || P >= 4 || S >= 3)) return { ok: false, why: 'N, O, P and S together are not found in such numbers' };
    if (N > 3 && O > 3 && P > 3 && (N >= 11 || O >= 22 || P >= 6)) return { ok: false, why: 'N, O and P together are not found in such numbers' };
    if (O > 1 && P > 1 && S > 1 && (O >= 14 || P >= 3 || S >= 3)) return { ok: false, why: 'O, P and S together are not found in such numbers' };
    if (N > 1 && P > 1 && S > 1 && (N >= 4 || P >= 3 || S >= 3)) return { ok: false, why: 'N, P and S together are not found in such numbers' };
  }
  return { ok: true, why: '' };
}

export type FindOptions = { mz: number; adduct: string; ppm: number; limits: Limits; rules: Rules; maxResults?: number; budget?: number };
export type FindResult = { cands: { counts: Record<Sym, number>; neutralMass: number }[]; target: number; tolDa: number; truncated: boolean; visited: number; rejected: number; adduct: Adduct };

/** Every element-count combination inside the mass window (neutral molecule), before ranking. Rules are applied here. */
export function findFormulas(o: FindOptions): FindResult {
  const ad = ADDUCTS.find((a) => a.id === o.adduct) ?? ADDUCTS[1];
  const { delta, z, mult } = adductDelta(ad);
  const ionMass = o.mz * z, target = (ionMass - delta) / mult;
  const tolDa = (o.ppm * 1e-6 * ionMass) / mult;
  const lo = target - tolDa, hi = target + tolDa;
  const budget = o.budget ?? 3e7, maxResults = o.maxResults ?? 5000;
  const out: FindResult['cands'] = []; let visited = 0, rejected = 0, truncated = false;
  if (!(target > 0)) return { cands: [], target, tolDa, truncated: false, visited: 0, rejected: 0, adduct: ad };
  const others = (['Br', 'I', 'Cl', 'K', 'Na', 'Si', 'S', 'P', 'F', 'N', 'O'] as Sym[]).filter((s) => o.limits[s][1] > 0);
  const [cLo, cHi] = o.limits.C, [hLo, hHi] = o.limits.H;
  const mC = MASS.C, mH = MASS.H;
  const cur = Object.fromEntries(ELEMENT_ORDER.map((s) => [s, 0])) as Record<Sym, number>;
  const rest = (i: number) => { let m = 0; for (let j = i; j < others.length; j++) m += o.limits[others[j]][1] * MASS[others[j]]; return m; };
  const maxRest = others.map((_, i) => rest(i));
  const minOthers = (i: number) => { let m = 0; for (let j = i; j < others.length; j++) m += o.limits[others[j]][0] * MASS[others[j]]; return m; };
  const minRest = others.map((_, i) => minOthers(i));
  const finish = (m: number) => {
    // C from its limits, H solved from the mass window
    const cMax = Math.min(cHi, Math.floor((hi - m) / mC + 1e-9));
    for (let c = Math.max(cLo, 0); c <= cMax; c++) {
      if (++visited > budget) { truncated = true; return; }
      const base = m + c * mC;
      const hMin = Math.max(hLo, Math.ceil((lo - base) / mH - 1e-9)), hMax = Math.min(hHi, Math.floor((hi - base) / mH + 1e-9));
      for (let h = hMin; h <= hMax; h++) {
        cur.C = c; cur.H = h;
        const mass = base + h * mH;
        if (mass < lo || mass > hi) continue;
        if (c + h + others.reduce((s, k) => s + cur[k], 0) === 0) continue;
        const rr = passesRules(cur, o.rules);
        if (!rr.ok) { rejected++; continue; }
        if (out.length >= maxResults) { truncated = true; return; }
        out.push({ counts: { ...cur }, neutralMass: mass });
      }
    }
  };
  const go = (i: number, m: number) => {
    if (truncated) return;
    if (i === others.length) { finish(m); return; }
    const s = others[i], [a, b] = o.limits[s], ms = MASS[s];
    for (let n = a; n <= b; n++) {
      const mm = m + n * ms;
      if (mm + minRest[i + 1] > hi) break;
      if (mm + maxRest[i + 1] + cHi * mC + hHi * mH < lo) continue;
      cur[s] = n; go(i + 1, mm);
      if (truncated) break;
    }
    cur[s] = 0;
  };
  // reset forced-zero elements
  go(0, 0);
  return { cands: out, target, tolDa, truncated, visited, rejected, adduct: ad };
}

export const toFormula = (c: Record<Sym, number>): Formula => ({ counts: new Map(ELEMENT_ORDER.filter((s) => c[s] > 0).map((s) => [s, c[s]] as [string, number])), charge: 0 });

/** Theoretical unit-mass isotope pattern of the ion for a candidate: [mz, abundance %] from M upwards, M = lowest-mass peak. */
export function ionPattern(c: Record<Sym, number>, ad: Adduct) {
  const ion = adductFormula(toFormula(c), ad);
  const z = Math.abs(ion.charge) || 1;
  const peaks = clusterPattern(isotopePattern(ion, { prune: 1e-5, merge: 2e-5 }), z);
  return { ion, z, peaks };
}

/** Compare a measured peak list [mz, intensity] with a candidate's theoretical pattern. The cosine is taken over the isotope peaks M, M+1, M+2 ... */
export function matchIsotopes(theo: { mz: number; abundance: number }[], z: number, meas: [number, number][], tolMz: number): IsoMatch | null {
  if (!meas.length || !theo.length) return null;
  const rows: IsoMatch['rows'] = [];
  const mono = theo[0].mz;
  const K = Math.min(theo.length, Math.max(meas.length + 1, 4));
  let dot = 0, nt = 0, nm = 0, matched = 0, expected = 0;
  const maxT = Math.max(...theo.map((p) => p.abundance)), maxM = Math.max(...meas.map((p) => p[1]));
  // the measured peak that belongs to the monoisotopic mass is the one closest to it
  for (let k = 0; k < K; k++) {
    const t = theo[k]; if (!t) break;
    const tIn = t.abundance / maxT;
    if (k > 0 && t.abundance < 1 && !meas.some((m) => Math.abs(m[0] - t.mz) <= tolMz)) continue;
    let best: [number, number] | null = null;
    for (const m of meas) if (Math.abs(m[0] - t.mz) <= tolMz && (!best || Math.abs(m[0] - t.mz) < Math.abs(best[0] - t.mz))) best = m;
    const mIn = best ? best[1] / maxM : 0;
    rows.push({ k, theoMz: t.mz, theo: t.abundance, measMz: best ? best[0] : null, meas: best ? (100 * best[1]) / maxM : null });
    dot += tIn * mIn; nt += tIn * tIn; nm += mIn * mIn;
    if (tIn >= 0.02) { expected++; if (best) matched++; }
  }
  void mono; void z;
  const cosine = nt > 0 && nm > 0 ? dot / Math.sqrt(nt * nm) : 0;
  return { cosine, matched, expected, rows };
}

export type RankOptions = { mz: number; adduct: string; ppm: number; meas: [number, number][]; weightIso?: number };
/** Score and sort candidates. Mass score is a Gaussian in ppm (sigma = tolerance / 2.5); isotope score is the cosine. */
export function rank(found: FindResult, o: RankOptions): Cand[] {
  const ad = found.adduct, wIso = o.meas.length ? (o.weightIso ?? 0.6) : 0, sigma = o.ppm / 2.5 || 1;
  const out: Cand[] = [];
  for (const c of found.cands) {
    const { ion, z, peaks } = ionPattern(c.counts, ad);
    const ionMz = ad.id === 'M' ? c.neutralMass : (c.neutralMass * ad.mult + adductDelta(ad).delta) / z;
    const err = ppm(o.mz, ionMz);
    const massScore = Math.exp(-0.5 * (err / sigma) ** 2);
    let iso: IsoMatch | undefined, score = massScore;
    if (wIso) {
      // isotope peaks are matched at 3 times the ppm window of the main peak, but never tighter than 5 mDa
      const tolMz = Math.max(0.005, 3 * o.ppm * 1e-6 * o.mz);
      const mm = matchIsotopes(peaks, z, o.meas, tolMz) ?? undefined;
      if (mm) { iso = mm; score = (1 - wIso) * massScore + wIso * mm.cosine; }
    }
    out.push({ counts: c.counts, formula: hill(toFormula(c.counts)), ionFormula: hill(ion), neutralMass: c.neutralMass, ionMz, ppm: err, mDa: (o.mz - ionMz) * 1000, rdbe: rdbe(c.counts), hc: c.counts.C ? c.counts.H / c.counts.C : Infinity, iso, score: 100 * score });
  }
  out.sort((a, b) => b.score - a.score || Math.abs(a.ppm) - Math.abs(b.ppm));
  return out;
}

export const monoOf = (c: Record<Sym, number>) => ELEMENT_ORDER.reduce((s, k) => s + c[k] * MASS[k], 0);
export { BY_SYMBOL };

export const EXAMPLES: { id: string; name: string; mz: number; adduct: string; ppm: number; peaks: string; limits?: Partial<Limits> }[] = [
  { id: 'caffeine', name: 'Caffeine [M+H]+', mz: 195.0877, adduct: 'M+H', ppm: 5, peaks: '195.0877 100\n196.0909 9.1\n197.0935 0.9' },
  { id: 'glucose', name: 'Glucose [M+Na]+', mz: 203.0526, adduct: 'M+Na', ppm: 5, peaks: '203.0526 100\n204.0559 6.8\n205.0583 1.3' },
  { id: 'chloro', name: 'A chlorinated compound [M-H]-', mz: 288.9570, adduct: 'M-H', ppm: 5, peaks: '288.9570 100\n290.9541 31\n291.9577 3.0', limits: { Cl: [0, 4], Br: [0, 0], O: [0, 6], N: [0, 3] } },
];
