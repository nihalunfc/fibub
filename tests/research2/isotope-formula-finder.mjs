// Formula finder against independent python references (tests/research2/isotope-formula-finder.ref.json, written by a scratch script):
// 1. brute-force enumeration over all element counts (numpy-free itertools, own LEWIS/SENIOR/H/C code) for 7 mass/limit sets;
// 2. isotope clusters by convolution with a separately typed abundance table.
import { readFileSync } from 'node:fs';
import * as F from '../../src/lib/sci/isotope-formula-finder.ts';
import * as C from '../../src/lib/sci/chem.ts';
const REF = JSON.parse(readFileSync(new URL('./isotope-formula-finder.ref.json', import.meta.url), 'utf8'));
let fails = 0; const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const key = (c) => F.ELEMENT_ORDER.filter((s) => c[s]).sort((a, b) => ['C', 'H', 'N', 'O', 'P', 'S', 'Cl', 'Br'].indexOf(a) - ['C', 'H', 'N', 'O', 'P', 'S', 'Cl', 'Br'].indexOf(b)).map((s) => s + c[s]).join('');
REF.cases.forEach((c, i) => {
  const limits = { ...Object.fromEntries(F.ELEMENT_ORDER.map((s) => [s, [0, 0]])) };
  for (const [k, v] of Object.entries(c.lim)) limits[k] = v;
  const rules = c.rules ? { lewis: true, senior: true, hc: 'extended', ratios: 'off', combos: false } : { lewis: false, senior: false, hc: 'off', ratios: 'off', combos: false };
  const r = F.findFormulas({ mz: c.mz, adduct: c.adduct, ppm: c.ppm, limits, rules });
  const mine = r.cands.map((x) => key(x.counts)).sort();
  check(JSON.stringify(mine) === JSON.stringify(c.expect), `case ${i + 1}: m/z ${c.mz} ${c.adduct}, ${c.ppm} ppm, rules ${c.rules ? 'on' : 'off'}: ${mine.length} formulas equal python's ${c.expect.length}`);
});
for (const p of REF.patterns) {
  const f = { counts: new Map(Object.entries(p.f)), charge: 1 };
  const mine = C.clusterPattern(C.isotopePattern(f, { prune: 1e-6, merge: 1e-5 }), 1);
  const ok = p.pattern.every(([k, mz, ab]) => mine[k] && Math.abs(mine[k].mz - mz) < 2e-4 && Math.abs(mine[k].abundance - ab) <= Math.max(0.02, ab * 0.01));
  check(ok, `isotope cluster of ${Object.entries(p.f).map(([a, b]) => a + b).join('')}+ matches convolution (M..M+3)`);
}
// ranking: caffeine with its pattern must come first, even with a wrong-pattern rival inside the window
{
  const lim = { ...F.DEFAULT_LIMITS };
  const mz = 195.0877, meas = [[195.0877, 100], [196.0902, 10.3], [197.0922, 0.9]];
  const r = F.rank(F.findFormulas({ mz, adduct: 'M+H', ppm: 5, limits: lim, rules: F.DEFAULT_RULES }), { mz, adduct: 'M+H', ppm: 5, meas });
  check(r[0].formula === 'C8H10N4O2' && r[0].iso.cosine > 0.999 && r.length >= 2 && r[1].score < r[0].score, `caffeine ranks first (${r.length} candidates, cosine ${r[0].iso.cosine.toFixed(4)})`);
  check(Math.abs(r[0].ppm) < 0.5 && Math.abs(r[0].rdbe - 6) < 1e-9, 'its mass error is under 0.5 ppm and RDBE is 6');
  // sulfur-rich rival has a worse isotope match: the M+2 peak of S2 compounds is 9 %
  const rival = r.find((x) => x.formula === 'C8H18OS2'); check(!rival || rival.iso.cosine < r[0].iso.cosine, 'a sulfur formula inside the window matches the pattern worse');
}
// chlorine pattern pulls the right answer: C6H3Cl3 style 9:6:1 cluster
{
  const ion = C.adductFormula(C.parseFormula('C12H5Cl5'), C.ADDUCTS.find((a) => a.id === 'M'));
  const mz = C.monoMass(ion), pat = C.clusterPattern(C.isotopePattern(ion), 1).slice(0, 5).map((p) => [p.mz, p.abundance]);
  const limits = { ...F.DEFAULT_LIMITS, Cl: [0, 6], N: [0, 2], O: [0, 3], S: [0, 0], P: [0, 0] };
  const r = F.rank(F.findFormulas({ mz, adduct: 'M', ppm: 3, limits, rules: { ...F.DEFAULT_RULES, ratios: 'extended' } }), { mz, adduct: 'M', ppm: 3, meas: pat });
  check(r[0].formula === 'C12H5Cl5', `pentachlorobiphenyl ranks first by its Cl5 pattern (got ${r[0].formula})`);
}
// rules and edge cases
{
  check(F.rdbe({ C: 6, H: 6, N: 0, O: 0, P: 0, S: 0, F: 0, Cl: 0, Br: 0, I: 0, Si: 0, Na: 0, K: 0 }) === 4, 'RDBE of benzene is 4');
  const bad = { C: 1, H: 5, N: 0, O: 0, P: 0, S: 0, F: 0, Cl: 0, Br: 0, I: 0, Si: 0, Na: 0, K: 0 };
  check(!F.lewisSenior(bad).lewis, 'CH5 fails the LEWIS rule (negative RDBE)');
  const r = F.findFormulas({ mz: -5, adduct: 'M+H', ppm: 5, limits: F.DEFAULT_LIMITS, rules: F.DEFAULT_RULES }); check(r.cands.length === 0, 'a negative mass gives no formulas and no error');
  const r2 = F.findFormulas({ mz: 195.0877, adduct: 'M+H', ppm: 0.01, limits: F.DEFAULT_LIMITS, rules: F.DEFAULT_RULES }); check(r2.cands.length <= 1, 'a 0.01 ppm window leaves at most one candidate');
  const r3 = F.findFormulas({ mz: 2000, adduct: 'M+H', ppm: 5, limits: { ...F.DEFAULT_LIMITS, C: [0, 150], H: [0, 300], N: [0, 30], O: [0, 40] }, rules: F.DEFAULT_RULES, budget: 1000 }); check(r3.truncated, 'a huge search stops at its budget and says so');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
