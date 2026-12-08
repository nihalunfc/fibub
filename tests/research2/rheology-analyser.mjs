// Checks for src/lib/sci/rheology-analyser.ts. References (rheology-analyser.ref.json) were computed with scipy 1.18:
// scipy.optimize.curve_fit on log10 viscosity with log-parameters (the same parametrisation) for every flow model, curve_fit for the
// Maxwell, WLF and Burgers fits, a numpy closed form for the Arrhenius line through the reference point, and numpy interpolation for
// the crossover and the Cox-Merz ratio. Time-temperature superposition is checked against the shifts used to make the data.
// Run: node tests/research2/rheology-analyser.mjs
import { readFileSync } from 'node:fs';
import * as H from '../../src/lib/sci/rheology-analyser.ts';
const R = JSON.parse(readFileSync(new URL('./rheology-analyser.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const worst = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]) / Math.abs(b[i])));
const model = (id, inf = false) => H.FLOW_MODELS(inf).find((m) => m.id === id);
const chk = (id, d, ref, inf, label) => { const f = H.fitModel(model(id, inf), d.g, d.eta); const e = worst(f.p, ref.p), s = worst(f.se, ref.se); ok(e < 1e-4 && s < 1e-3 && Math.abs(f.rss - ref.rss) / ref.rss < 1e-6, `${label}: parameters, standard errors and RSS equal scipy curve_fit (worst ${e.toExponential(1)}, ${s.toExponential(1)})`); return f; };
const hb = { g: R.hb.g, eta: R.hb.eta }, cy = { g: R.cy.g, eta: R.cy.eta };
chk('hb', hb, R.hb.hb, false, 'Herschel-Bulkley'); chk('bingham', hb, R.hb.bingham, false, 'Bingham'); chk('casson', hb, R.hb.casson, false, 'Casson'); chk('power', hb, R.hb.power, false, 'power law');
chk('cy', cy, R.cy.cy, false, 'Carreau-Yasuda (eta_inf = 0)'); chk('cross', cy, R.cy.cross, false, 'Cross (eta_inf = 0)'); chk('cross', { g: R.cross4.g, eta: R.cross4.eta }, R.cross4.fit, true, 'Cross with eta_inf');
// model ranking
{ const r = H.fitAll(hb.g, hb.eta), r2 = H.fitAll(cy.g, cy.eta); ok(r.fits[0].id === 'hb' && r2.fits[0].id === 'cy' && Math.abs(r.fits.reduce((s, f) => s + f.weight, 0) - 1) < 1e-12, 'best model by AICc is Herschel-Bulkley for the yield-stress data and Carreau-Yasuda for the shear-thinning data; Akaike weights sum to 1'); }
// oscillation
{ const c = H.crossovers(R.osc.w, R.osc.G1, R.osc.G2); ok(c.length >= 1 && Math.abs(c[0].omega - R.osc.cross.omega) < 1e-9 * R.osc.cross.omega && Math.abs(c[0].modulus - R.osc.cross.G) < 1e-9 * R.osc.cross.G, `crossover at ${c[0].omega.toFixed(4)} rad/s equals numpy interpolation`);
  const m = H.maxwellFit(R.osc.w, R.osc.G1, R.osc.G2); ok(Math.abs(m.G - R.osc.maxwell.G) / R.osc.maxwell.G < 1e-5 && Math.abs(m.lambda - R.osc.maxwell.lambda) / R.osc.maxwell.lambda < 1e-5, 'single Maxwell mode fit equals scipy curve_fit');
  const cm = H.coxMerz(R.osc.w, H.complexViscosity(R.osc.w, R.osc.G1, R.osc.G2), R.cm.gd, R.cm.eta); ok(cm.g.length === 8 && Math.abs(cm.mean - R.cm.mean) / R.cm.mean < 1e-9, `Cox-Merz mean ratio ${cm.mean.toFixed(4)} equals numpy`);
  const td = H.tanDelta([2, 4], [1, 8]); ok(td[0] === 0.5 && td[1] === 2, 'tan delta = G\'\' / G\''); }
// WLF, Arrhenius
{ const w = H.fitWLF(R.wlf.T, R.wlf.la, R.wlf.Tref); ok(Math.abs(w.C1 - R.wlf.C1) / R.wlf.C1 < 1e-5 && Math.abs(w.C2 - R.wlf.C2) / R.wlf.C2 < 1e-5 && Math.abs(w.seC1 - R.wlf.se[0]) / R.wlf.se[0] < 1e-3, `WLF constants C1 ${w.C1.toFixed(3)}, C2 ${w.C2.toFixed(2)} equal scipy curve_fit`);
  const a = H.fitArrhenius(R.arr.T, R.arr.la, R.arr.Tref); ok(Math.abs(a.Ea - R.arr.Ea) < 1e-9 * R.arr.Ea && Math.abs(a.seEa - R.arr.se) < 1e-9 * R.arr.se && Math.abs(a.hi - (R.arr.Ea + R.arr.tc * R.arr.se)) < 1e-6, `Arrhenius activation energy ${a.Ea.toFixed(2)} kJ/mol and its interval equal the closed form`); }
// TTS recovery of the shifts that made the example
{ const c = H.readCols(H.exampleTts(), 4), s = H.superpose(H.groupByTemperature(...c.cols), 150); const want = { 130: 2.0, 140: 0.889, 150: 0, 160: -0.727, 170: -1.333 }; let m = 0; for (const x of s.shifts) m = Math.max(m, Math.abs(x.logA - want[x.T])); ok(m < 0.02, `time-temperature superposition recovers the log shift factors within 0.02 decades (worst ${m.toFixed(3)})`);
  const w = H.fitWLF(s.shifts.map((x) => x.T), s.shifts.map((x) => x.logA), 150); ok(Math.abs(w.C1 - 8) < 0.2 && Math.abs(w.C2 - 100) < 2, `WLF constants recovered from the superposed data (C1 ${w.C1.toFixed(2)}, C2 ${w.C2.toFixed(1)}; truth 8 and 100)`); }
// creep
{ const f = H.fitCreepModel(H.CREEP_MODELS.find((m) => m.id === 'burgers'), R.creep.t, R.creep.J); ok(worst(f.p, R.creep.burgers.p) < 1e-4 && worst(f.se, R.creep.burgers.se) < 1e-3, `Burgers creep fit equals scipy curve_fit (worst ${worst(f.p, R.creep.burgers.p).toExponential(1)})`);
  ok(H.fitCreep(R.creep.t, R.creep.J).fits[0].id === 'burgers', 'Burgers is the best creep model for Burgers data'); }
// edge cases
{ let msg = ''; try { H.fitModel(model('hb'), [1, 2], [1, 2]); } catch (e) { msg = e.message; } ok(msg.includes('Need more than 3 points'), 'too few points gives a plain message');
  const g = H.readCols('rate\tvisc\n1\t5\n2\t4\nx\t3\n3\t3', 2); ok(g.cols[0].length === 3, 'a row with text is skipped when reading columns'); ok(H.crossovers([1, 2, 3], [5, 6, 7], [1, 1, 1]).length === 0, 'no crossover when G\' stays above G\'\''); }
process.exit(fails ? 1 : 0);
