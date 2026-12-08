// #T1889 checks against scipy (curve_fit, special.ive, t quantile) on the same made-up experiment; see frap-analyser.ref.json.
import fs from 'node:fs';
import * as F from '../../src/lib/sci/frap-analyser.ts';
const ref = JSON.parse(fs.readFileSync(new URL('./frap-analyser.ref.json', import.meta.url), 'utf8'));
let bad = 0;
const near = (name, got, want, tol = 1e-5) => { const ok = Number.isFinite(got) && Math.abs(got - want) <= tol * Math.max(1e-12, Math.abs(want)); console.log(ok ? 'PASS' : 'FAIL', name, got, want); if (!ok) bad++; };
const yes = (name, ok) => { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) bad++; };
for (const [x, a, b] of ref.bessel) { const [i0, i1] = F.scaledBessel01(x); near(`exp(-x)I0(${x})`, i0, a, 1e-9); near(`exp(-x)I1(${x})`, i1, b, 1e-9); }
const ex = F.exampleFrap(), { s } = F.parseSeries(ex.text.split('\n').slice(1).join('\n'), 'tbrg'), n = F.normalise(s, 5, { bg: true, ref: true, full: false });
near('first post-bleach value after double normalisation', n.y[0], ref.yfirst, 1e-9); near('last value', n.y[n.y.length - 1], ref.ylast, 1e-9);
const r = F.analyse(n.t, n.y, ex.w);
near('single I0', r.single.p[0], ref.single.I0, 1e-5); near('single A', r.single.p[1], ref.single.A, 1e-5); near('single k', Math.exp(r.single.p[2]), ref.single.k, 1e-5);
near('single AIC', r.single.aic, ref.single.aic, 1e-6);
near('Soumpasis D', r.D, ref.soum.D, 1e-5); near('Soumpasis D lower 95%', r.Dlo, ref.soum.Dlo, 1e-3); near('Soumpasis D upper 95%', r.Dhi, ref.soum.Dhi, 1e-3);
near('mobile fraction (best model)', r.mobile, ref.soum.mobile, 1e-5); near('Soumpasis AIC', r.soum.aic, ref.soum.aic, 1e-6);
yes('Soumpasis is the best model for diffusion data', r.best.name.startsWith('Soumpasis'));
near('known D recovered (0.6)', r.D, 0.6, 0.02); near('half-time follows 0.224 w^2/D', r.t12, (0.224 * 1.5 * 1.5) / r.D, 0.02);
// edge cases
let a = ''; try { F.normalise(s, 90, { bg: false, ref: false, full: false }); } catch (e) { a = e.message; } yes('too many pre-bleach frames gives a message', a.includes('pre-bleach frames'));
let b = ''; try { F.analyse([0, 1, 2, 3, 4, 5], [0.2, 0.2, 0.2, 0.2, 0.2, 0.2], 1); } catch (e) { b = e.message; } yes('no recovery gives a message', b.includes('does not recover'));
let c = ''; try { F.normalise({ t: s.t, roi: s.roi }, 5, { bg: true, ref: false, full: false }); } catch (e) { c = e.message; } yes('background without a column gives a message', c.includes('no background column'));
process.exit(bad ? 1 : 0);
