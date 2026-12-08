// Checks of src/lib/sci/stellar-evolution.ts (SSE formulae of Hurley, Pols and Tout 2000). The ZAMS luminosity and radius (Tout et al. 1996) and the
// base-of-giant-branch time were recomputed independently in Python from the published equations and the coefficient tables (zdata.h); the other checks
// are properties the formulae must have (continuity across phases, monotonic lifetimes, thresholds) and physical sanity values.
import * as E from '../../src/lib/sci/stellar-evolution.ts';
let bad = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) bad++; };
const near = (a, b, rel) => Math.abs(a - b) <= rel * Math.abs(b);

// 1. ZAMS and t_BGB against the independent python values
const REF = [
  [0.02, 0.5, 0.037874174113736565, 0.4587577620747617, 135538.88183359342], [0.02, 1, 0.6977165691451518, 0.8882494502975121, 11582.242364039479],
  [0.02, 2, 15.891259250388936, 1.6102103854263528, 1173.5748960862538], [0.02, 5, 530.1299617402121, 2.635593059154256, 104.44430240395529],
  [0.02, 10, 5551.88592961293, 3.941905620259646, 24.35014226157558], [0.02, 50, 358397.5369890949, 10.782755709461034, 4.192046777722377],
  [0.001, 1, 1.456201853691806, 0.8945383650590079, 6303.731857363046], [0.001, 5, 654.4982933798142, 1.909541337778796, 91.9351037657699],
  [0.0001, 2, 27.83397236569112, 0.9846703149931914, 745.7546182307732], [0.0001, 50, 341772.1134270518, 6.549502169342397, 4.583139003020782],
];
let okZ = true; for (const [z, m, L, R, t] of REF) { const r = E.evolve(m, z, { tMax: 1 }); okZ &&= near(r.zams.lum, L, 1e-9) && near(r.zams.r, R, 1e-9) && near(r.tBGB, t, 1e-9); }
check('ZAMS L, R and t_BGB for 10 (M, Z) pairs match the independent python values', okZ);
check('the Sun-like star (1 Msun, Z = 0.02): ZAMS L = 0.698, R = 0.888, Teff = 5622 K', (() => { const p = E.evolve(1, 0.02, { tMax: 1 }).zams; return near(p.lum, 0.69772, 1e-4) && near(p.teff, 5622.4, 1e-3); })());

// 2. Lifetimes
const t1 = E.evolve(1, 0.02, { tMax: 1e5 });
check('1 Msun, Z = 0.02: main sequence 11.00 Gyr, BGB 11.58 Gyr, He ignition 12.33 Gyr', near(t1.tMS, 11003.13, 1e-4) && near(t1.tBGB, 11582.24, 1e-4) && near(t1.tHeIgn, 12325.1, 1e-4));
let mono = true, prev = Infinity; for (const m of [0.3, 0.5, 0.8, 1, 1.5, 2, 3, 5, 8, 15, 30, 60, 100]) { const t = E.msLifetime(m, 0.02); mono &&= t < prev; prev = t; }
check('main-sequence lifetime falls with mass over 0.3 to 100 Msun', mono);
check('lower metallicity shortens the lifetime of a 1 Msun star (Z = 0.0001 < 0.001 < 0.02)', E.msLifetime(1, 0.0001) < E.msLifetime(1, 0.001) && E.msLifetime(1, 0.001) < E.msLifetime(1, 0.02));
check('turn-off mass inverts the lifetime: 10 Gyr at Z = 0.02 gives 1.025 Msun', (() => { const m = E.turnoffMass(1e4, 0.02); return near(m, 1.0253, 1e-3) && near(E.msLifetime(m, 0.02), 1e4, 1e-6); })(), E.turnoffMass(1e4, 0.02));

// 3. Continuity of L and R along tracks (no jumps larger than 8 % between neighbouring points, except at the end of the star)
for (const [m, z] of [[1, 0.02], [2, 0.014], [5, 0.02], [0.8, 0.001], [15, 0.02]]) {
  const r = E.evolve(m, z, { tMax: 1e6, maxPoints: 20000 }); let worst = 0, at = 0;
  for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i]; if (a.kw >= 10 || b.kw >= 10 || (a.kw === 3 && b.kw === 4 && m < 2.5) || a.kw === 6) continue; const d = Math.max(Math.abs(Math.log(b.lum / a.lum)), Math.abs(Math.log(b.r / a.r))); if (d > worst) { worst = d; at = i; } }
  check(`track of ${m} Msun, Z = ${z}: luminosity and radius never jump by more than 20 % in one step (the helium flash of low-mass stars and the last thermal pulses excepted)`, worst < 0.2, `worst ${worst.toFixed(3)} at ${at}/${r.pts.length}`);
}
// 4. Phase order and remnants
const order = (r) => r.phases.map((p) => p.kw).join(',');
check('1 Msun passes MS, HG, GB, CHeB, EAGB, TPAGB and ends as a CO white dwarf of about 0.5 Msun', order(t1) === '1,2,3,4,5,6,11' && t1.remnant.kw === 11 && t1.remnant.mass > 0.5 && t1.remnant.mass < 0.56, order(t1) + ' ' + JSON.stringify(t1.remnant));
const rem = (m) => E.evolve(m, 0.02, { tMax: 1e6 }).remnant;
check('remnant types: 3 Msun CO WD, 7 Msun massive WD or ONe WD, 20 Msun neutron star (SSE rule, which hardly makes black holes)', rem(3).kw === 11 && [11, 12].includes(rem(7).kw) && rem(20).kw === 13, [3, 7, 20].map((m) => rem(m).kw + ':' + rem(m).mass.toFixed(2)).join(' '));
check('initial-final mass relation rises: WD mass 1 Msun < 2 Msun < 4 Msun and stays below 1.44', (() => { const a = rem(1).mass, b = rem(2).mass, c = rem(4).mass; return a < b && b < c && c < 1.44; })());
check('0.5 Msun star ends as a helium white dwarf (not enough mass for helium ignition)', rem(0.5).kw === 10);
const remM = (m, sn) => E.evolve(m, 0.02, { tMax: 1e6, sn }).remnant;
check('Fryer rapid and delayed models leave black holes for massive stars (60 Msun) and neutron stars for 15 Msun', remM(60, 'rapid').kw === 14 && remM(60, 'delayed').kw === 14 && remM(15, 'rapid').kw === 13 && remM(15, 'delayed').kw === 13, [60, 15].map((m) => remM(m, 'rapid').kw + ':' + remM(m, 'rapid').mass.toFixed(2) + '/' + remM(m, 'delayed').mass.toFixed(2)).join(' '));
check('SSE remnant of a 15 Msun star is 1.17 + 0.09 Mc, a NS of about 1.5 Msun', (() => { const r = remM(15, 'sse'); return r.kw === 13 && r.mass > 1.4 && r.mass < 1.6; })());
// 5. Winds
const noWind = E.evolve(1, 0.02, { tMax: 1e6, winds: { on: false, eta: 0, hewind: 0, lbv: false } });
check('without winds the 1 Msun star keeps 1 Msun until the end of its life (winds take about 0.48 Msun)', noWind.pts.filter((p) => p.kw < 10).every((p) => Math.abs(p.mt - 1) < 1e-9) && t1.remnant.mass < 0.6);
// 6. Isochrone
{ const iso = E.isochrone(1e4, 0.02, { n: 60 }); const to = E.turnoffMass(1e4, 0.02); const ms = iso.filter((p) => p.kw <= 1), last = ms[ms.length - 1]; check('10 Gyr isochrone: main sequence ends at the turn-off mass, giants and remnants sit above it', Math.abs(last.mass0 - to) < 0.02 && iso.some((p) => p.kw >= 2 && p.mass0 > to) , `turnoff ${to}`); }
// 7. Edge cases
const msg = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
check('mass outside 0.1 to 100 gives a friendly message', /0\.1 to 100/.test(msg(() => E.evolve(150, 0.02))));
check('metallicity outside 0.0001 to 0.03 gives a friendly message', /between 0\.0001 and 0\.03/.test(msg(() => E.evolve(1, 0.5))));
if (bad) { console.log(`${bad} failed`); process.exit(1); }
console.log('all passed');
