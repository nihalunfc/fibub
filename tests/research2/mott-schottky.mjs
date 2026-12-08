// #T1888 checks: Mott-Schottky numbers against scipy.stats.linregress and numpy complex arithmetic (mott-schottky.ref.json).
import fs from 'node:fs';
import * as M from '../../src/lib/sci/mott-schottky.ts';
const ref = JSON.parse(fs.readFileSync(new URL('./mott-schottky.ref.json', import.meta.url), 'utf8'));
let bad = 0;
const near = (name, got, want, tol = 1e-6) => { const ok = Number.isFinite(got) && Math.abs(got - want) <= tol * Math.max(1e-300, Math.abs(want)); console.log(ok ? 'PASS' : 'FAIL', name, got, want); if (!ok) bad++; };
const yes = (name, ok) => { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) bad++; };
const text = M.exampleN().split('\n').slice(1).join('\n');
const { rows } = M.parseRows(text), { pts } = M.toPoints(rows, 'C', { unitToF: 1e-6, zModel: 'series', rs: 0, fixedF: 1000 });
const groups = M.byFrequency(pts), o = { area: 0.25, perArea: false, eps: 80, T: 298.15, auto: true, lo: 0, hi: 0, minR2: 0.995, minPts: 5 };
yes('three frequencies found', groups.length === 3);
ref.n.forEach((r, i) => { const m = M.analyse(groups[i], o); near(`f=${r.f} slope`, m.slope, r.slope); near(`f=${r.f} intercept`, m.intercept, r.intercept, 1e-5); near(`f=${r.f} flat-band`, m.Efb, r.Efb, 1e-6); near(`f=${r.f} doping N`, m.N, r.N); });
{ const m = M.analyse(groups[0], o); near('slope standard error', m.seSlope, ref.n[0].seSlope, 1e-5); near('R2', m.r2, ref.n[0].r2, 1e-8); yes('n-type from positive slope', m.type === 'n'); }
for (const r of ref.imp) { near(`C series E=${r.E}`, M.capFromZ(r.zr, r.zi, r.f, 'series'), r.series, 1e-12); near(`C parallel E=${r.E}`, M.capFromZ(r.zr, r.zi, r.f, 'parallel', 10), r.parallel_rs10, 1e-12); }
// p-type example recovers its inputs (Efb 0.9 V, N 5e17) within the noise
{ const p = M.parseRows(M.exampleP().split('\n').slice(1).join('\n')), pp = M.toPoints(p.rows, 'C', { unitToF: 1e-6, zModel: 'series', rs: 0, fixedF: 1000 }), m = M.analyse(M.byFrequency(pp.pts)[0], { ...o, perArea: true, eps: 7.6 });
  yes('p-type from negative slope', m.type === 'p'); near('p-type Efb', m.Efb, 0.9, 2e-3); near('p-type N', m.N, 5e17, 0.02); }
// the model capacitance is the exact inverse: noise-free recovery
{ const A = 1, eps = 10, N = 3e17, Ef = 0.2, kTe = M.K_B * 300 / M.E_CHARGE, g = { f: 1, pts: [] }; for (let v = 0.4; v < 1.2; v += 0.05) g.pts.push({ E: v, f: 1, C: Math.sqrt(M.E_CHARGE * eps * M.EPS0 * N / (2 * (v - Ef - kTe))) });
  const m = M.analyse(g, { area: A, perArea: true, eps, T: 300, auto: true, lo: 0, hi: 0, minR2: 0.999, minPts: 5 }); near('noise-free Efb', m.Efb, Ef, 1e-9); near('noise-free N', m.N, N, 1e-9); }
// edge cases
let a = ''; try { M.analyse({ f: 1, pts: groups[0].pts.slice(0, 3) }, o); } catch (e) { a = e.message; } yes('too few points gives a message', a.includes('at least'));
let b = ''; try { M.analyse(groups[0], { ...o, auto: false, lo: 5, hi: 6 }); } catch (e) { b = e.message; } yes('empty window gives a message', b.includes('Fewer than 4'));
yes('impedance with positive imaginary part is dropped', M.toPoints([[0, 1000, 5, 3]], 'Z', { unitToF: 1, zModel: 'series', rs: 0, fixedF: 1000 }).pts.length === 0);
process.exit(bad ? 1 : 0);
