// Checks for src/lib/sci/orbit-determination.ts: Kepler propagation against scipy's DOP853 integrator and astronomy-engine,
// element conversions against an independent numpy implementation, the light-time direction model, MPC 80-column parsing,
// and recovery of a known orbit from synthetic observations (Gauss, Laplace and differential correction).
// Run: node tests/research2/orbit-determination.mjs
import { readFileSync } from 'node:fs';
import * as A from 'astronomy-engine';
import * as O from '../../src/lib/sci/orbit-determination.ts';
const ref = JSON.parse(readFileSync(new URL('./orbit-determination.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
const maxd = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
// 1 elements -> state against numpy (ellipse, wide, hyperbola, circular)
for (const [k, v] of Object.entries(ref.el2state)) {
  const s = O.elementsToState({ a: v.el[0], e: v.el[1], i: v.el[2], Om: v.el[3], w: v.el[4], M: v.el[5] });
  ok(maxd([...s.r, ...s.v], [...v.state[0], ...v.state[1]]) < 1e-12, `elements to state (${k}) equals the independent numpy version`);
}
// 2 state -> elements round trip
for (const [k, v] of Object.entries(ref.el2state)) {
  const e = O.stateToElements(...Object.values(O.elementsToState({ a: v.el[0], e: v.el[1], i: v.el[2], Om: v.el[3], w: v.el[4], M: v.el[5] })));
  const dM = Math.abs(((e.M - v.el[5] + 540) % 360) - 180);
  ok(Math.abs(e.a - v.el[0]) < 1e-9 * Math.abs(v.el[0]) && Math.abs(e.e - v.el[1]) < 1e-10 && Math.abs(e.i - v.el[2]) < 1e-8 && dM < 1e-7, `state to elements round trip (${k}): a ${e.a.toPrecision(8)}, e ${e.e.toPrecision(8)}, M ${e.M.toFixed(6)}`);
}
// 3 propagation against scipy solve_ivp DOP853 (rtol 1e-13), forwards and backwards, ellipse, near-parabola, hyperbola
for (const [k, p] of Object.entries(ref.prop)) {
  const [r, v] = ref.el2state[k].state, s = O.propagate(r, v, p.dt);
  ok(maxd([...s.r, ...s.v], p.y) < 2e-10, `Kepler propagation (${k}, ${p.dt} d) equals scipy DOP853 (worst ${maxd([...s.r, ...s.v], p.y).toExponential(1)})`);
}
// 4 propagation is reversible and conserves energy
{ const [r, v] = ref.el2state.ell.state, s = O.propagate(r, v, 500), b = O.propagate(s.r, s.v, -500); ok(maxd([...b.r, ...b.v], [...r, ...v]) < 1e-11, 'propagating 500 d and back returns the start');
  const E = (r, v) => 0.5 * O.dot(v, v) - O.MU / O.norm(r); near(E(s.r, s.v), E(r, v), 1e-14, 'two-body energy conserved'); }
// 5 against astronomy-engine: propagate Jupiter and Mars for 60 days from their ephemeris state (two-body versus the full model)
for (const [body, tol] of [['Jupiter', 5e-4], ['Mars', 2e-4]]) {
  const t0 = A.MakeTime(new Date('2026-06-01T00:00:00Z')), t1 = A.MakeTime(new Date('2026-07-31T00:00:00Z')), s0 = A.HelioState(body, t0), e1 = A.HelioVector(body, t1);
  const p = O.propagate([s0.x, s0.y, s0.z], [s0.vx, s0.vy, s0.vz], t1.tt - t0.tt);
  ok(O.norm(O.sub(p.r, [e1.x, e1.y, e1.z])) < tol, `two-body ${body} 60 days differs from astronomy-engine by ${O.norm(O.sub(p.r, [e1.x, e1.y, e1.z])).toExponential(1)} AU (< ${tol}: perturbations only)`);
}
// 6 light-time direction against the numpy model
{ const [r, v] = ref.el2state.ell.state, m = O.modelDir(r, v, 0, ref.dir.t, ref.dir.R);
  near(m.ra, ref.dir.ra, 1e-10, 'direction with light time: RA equals numpy'); near(m.dec, ref.dir.dec, 1e-10, '... Dec'); near(m.rho, ref.dir.rho, 1e-10, '... range'); }
// 7 MPC 80-column line
{ const o = O.parseMpcLine(ref.mpc.line); ok(!!o, 'MPC line is recognised'); near(o.jd, ref.mpc.jd, 1e-9, 'MPC date -> JD'); near(o.ra, ref.mpc.ra, 1e-9, 'MPC RA'); near(o.dec, ref.mpc.dec, 1e-9, 'MPC Dec'); ok(o.code === 'G96', 'MPC observatory code'); }
{ const r = O.parseObservations(ref.mpc.line + '\n2026-12-08 05:00:00, 05 12 33.5, -22 18 41, 500\nbad line', null); ok(r.obs.length === 2 && r.errors.length === 1 && r.errors[0].startsWith('Line 3'), 'pasted text: 2 good lines, 1 friendly error'); near(r.obs[1].dec, -(22 + 18 / 60 + 41 / 3600), 1e-9, 'negative declination in degrees:minutes:seconds'); }
// 8 residuals ~ 0 for noise-free data; recover the known orbit (Gauss + differential correction)
const P = O.PRESETS, byId = (id) => P.find((p) => p.id === id);
for (const id of ['neo', 'mba', 'comet', 'centaur']) {
  const p = byId(id), obs = O.presetObs({ ...p, noise: 0 }), s = O.solve(obs, { sigma: 0.1, epochJd: p.epochJd });
  const t = O.stateToElements(...Object.values(O.elementsToState(p.el)));
  ok(s.ok && s.dc.rms < 1e-3, `${id}: noise-free residuals are zero (rms ${s.dc?.rms.toExponential(1)} arcsec)`);
  ok(Math.abs(s.el.a - t.a) < 1e-5 * Math.abs(t.a) && Math.abs(s.el.e - t.e) < 1e-6 && Math.abs(s.el.i - t.i) < 1e-4 && Math.abs(s.el.q - t.q) < 1e-5 * t.q, `${id}: recovers a = ${t.a.toFixed(4)}, e = ${t.e.toFixed(4)}, i = ${t.i.toFixed(3)} (got ${s.el.a.toFixed(5)}, ${s.el.e.toFixed(6)}, ${s.el.i.toFixed(4)})`);
}
// 9 Gauss alone recovers the orbit when the data are exact (three observations)
{ const p = byId('mba'), s = O.solve(O.presetObs(p), { sigma: 1 }); const t = O.stateToElements(...Object.values(O.elementsToState(p.el)));
  ok(Math.abs(s.gaussEl.a - t.a) < 1e-6 && Math.abs(s.gaussEl.e - t.e) < 1e-6, `Gauss on exact data gives a = ${s.gaussEl.a.toFixed(6)}, e = ${s.gaussEl.e.toFixed(6)} (true ${t.a}, ${t.e})`); }
// 10 Gauss and Laplace agree on a short tracklet
{ const p = byId('neo'), s = O.solve(O.presetObs(p), { sigma: 1 }); const g = s.gaussEl, l = s.laplaceEl;
  ok(l && Math.abs(l.a - g.a) / g.a < 0.03 && Math.abs(l.e - g.e) < 0.02 && Math.abs(l.i - g.i) < 1, `Gauss and Laplace agree for the NEO: a ${g.a.toFixed(3)} vs ${l?.a.toFixed(3)}, e ${g.e.toFixed(3)} vs ${l?.e.toFixed(3)}`); }
// 11 noisy data: elements within about 3 sigma of the truth and residual rms near the noise
{ const p = byId('neo-noisy'), s = O.solve(O.presetObs(p), { sigma: 0.5, epochJd: p.epochJd }); const t = O.stateToElements(...Object.values(O.elementsToState(p.el)));
  const z = (k) => Math.abs(s.el[k] - t[k]) / s.sigma[k];
  ok(z('a') < 4 && z('e') < 4 && z('i') < 4, `noisy NEO: a, e, i are within 4 sigma of the truth (z = ${z('a').toFixed(2)}, ${z('e').toFixed(2)}, ${z('i').toFixed(2)})`);
  ok(s.dc.rms > 0.15 && s.dc.rms < 0.9 && s.dc.dof === 10, `noisy NEO: residual rms ${s.dc.rms.toFixed(3)} arcsec for 0.5 arcsec noise, ${s.dc.dof} degrees of freedom`); }
// 12 ephemeris prediction reproduces a held-out observation
{ const p = byId('neo-noisy'), obs = O.presetObs({ ...p, noise: 0 }), s = O.solve(obs.slice(0, 7), { sigma: 0.1 }), last = obs[7], e = O.ephemeris(s.dc.state, s.dc.t0, [last.jd], last.site)[0];
  const d = Math.hypot((e.ra - last.ra) * Math.cos(last.dec * Math.PI / 180), e.dec - last.dec) * 3600; ok(d < 1, `prediction of the 8th observation from the first 7 is ${d.toFixed(3)} arcsec off`); }
// 13 edge cases
{ ok(!O.solve(O.presetObs(byId('neo')).slice(0, 2)).ok && O.solve(O.presetObs(byId('neo')).slice(0, 2)).why.includes('at least 3'), 'two observations: friendly message');
  const o = O.presetObs(byId('neo')); const same = [o[0], { ...o[0] }, { ...o[0] }]; ok(!O.solve(same).ok, 'identical times: refused with a message'); }
// 14 planetary perturbations: Cowell integration against SciPy DOP853 using the same planet positions (all eight planets; Jupiter and Saturn only)
{ const pr = JSON.parse(readFileSync(new URL('./orbit-determination-pert.ref.json', import.meta.url), 'utf8')), st = pr.state;
  for (const c of pr.cases) {
    const a = O.integratePert(st.r, st.v, pr.t0, pr.t0 + c.dt, 'all'), j = O.integratePert(st.r, st.v, pr.t0, pr.t0 + c.dt, 'jupiter-saturn'), n = O.integratePert(st.r, st.v, pr.t0, pr.t0 + c.dt, 'none');
    ok(maxd([...a.r, ...a.v], c.all_py) < 1e-10, `all planets, ${c.dt} d: state equals SciPy DOP853 (worst ${maxd([...a.r, ...a.v], c.all_py).toExponential(1)})`);
    ok(maxd([...j.r, ...j.v], c.js_py) < 1e-10, `Jupiter and Saturn, ${c.dt} d: state equals SciPy DOP853`);
    ok(maxd([...n.r, ...n.v], c.none_py) < 1e-10 && maxd(n.r, O.propagate(st.r, st.v, c.dt).r) < 1e-9, `Sun only, ${c.dt} d: the integrator equals the universal-variable propagation`);
  }
  const a = O.integratePert(st.r, st.v, pr.t0, pr.t0 + 60, 'all'), t = O.propagate(st.r, st.v, 60); ok(O.norm(O.sub(a.r, t.r)) > 1e-6, 'planets move the asteroid by more than 1e-6 AU in 60 days (the effect is real)'); }
// 15 fit with and without perturbations on observations made with them (200-day arc)
{ const el = { a: 2.65, e: 0.15, i: 10.2, Om: 80, w: 250, M: 150 }, d0 = 2461382.6666667;
  const obs = O.synthesize(el, d0, [0, 0.04, 0.08, 66, 133, 200].map((x) => d0 + x), O.siteOf('F51'), 0.1, 3, 'all');
  const two = O.solve(obs, { sigma: 0.1 }), full = O.solve(obs, { sigma: 0.1, perturb: 'all' }), js = O.solve(obs, { sigma: 0.1, perturb: 'jupiter-saturn' });
  ok(two.dc.rms > 0.5, `two-body fit of a perturbed 200-day arc leaves ${two.dc.rms.toFixed(2)} arcsec residuals`);
  ok(full.dc.rms < 0.2 && full.dc.chi2 / full.dc.dof < 2, `fit with all planets brings the rms to ${full.dc.rms.toFixed(3)} arcsec (noise 0.1)`);
  ok(js.dc.rms < 0.2, `Jupiter and Saturn alone already reach ${js.dc.rms.toFixed(3)} arcsec`);
  ok(Math.abs(full.el.a - 2.65) < 5 * full.sigma.a + 1e-4 && Math.abs(full.el.e - 0.15) < 5 * full.sigma.e + 1e-4, `perturbed fit recovers a = ${full.el.a.toFixed(5)} and e = ${full.el.e.toFixed(5)}`);
  O.setPerturbations('none'); }
// 16 observatory typed as longitude, latitude, altitude
{ const r = O.parseObservations('2026-12-08 04:00, 05:00:00, +10:00:00, lon=-155.472 lat=19.826 alt=4205\n2026-12-08 05:00, 05:00:01, +10:00:00, lat=19.826 lon=-155.472', null);
  ok(r.errors.length === 0 && r.obs[0].site.h === 4205 && r.obs[0].site.lon === -155.472 && r.obs[0].site.lat === 19.826 && r.obs[1].site.h === 0, 'typed lon= lat= alt= sites are read in any order, altitude optional');
  const bad = O.parseObservations('2026-12-08 04:00, 05:00:00, +10:00:00, lon=10', null); ok(bad.errors.length === 1 && bad.errors[0].includes('lon= and lat='), 'a typed site missing its latitude gives a friendly message');
  const code = O.parseObservations('2026-12-08 04:00, 05:00:00, +10:00:00, 568', null), typed = O.parseObservations('2026-12-08 04:00, 05:00:00, +10:00:00, lon=-155.472 lat=19.826 alt=4205', null);
  const pa = O.prepare(code.obs[0]), pb = O.prepare(typed.obs[0]); ok(O.norm(O.sub(pa.R, pb.R)) < 1e-4, 'a typed site at the Mauna Kea position gives the same observer position as code 568 (within the code table rounding)'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
