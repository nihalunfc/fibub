// Checks for src/lib/sci/spectral-unmixing.ts against numpy.linalg.lstsq / svd and scipy.optimize.nnls (spectral-unmixing.ref.json),
// plus exact identities (noise-free mixtures are recovered) and a TIFF round trip. Run with `node tests/research2/spectral-unmixing.mjs`.
import { readFileSync } from 'node:fs';
import * as U from '../../src/lib/sci/spectral-unmixing.ts';
import { readStack } from '../../src/lib/sci/microscopy-stack.ts';
const REF = JSON.parse(readFileSync(new URL('./spectral-unmixing.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} (got ${a}, want ${b})`);
const cols = [0, 1, 2].map((j) => REF.A.map((r) => r[j]));
const d = U.design(cols);
near(d.cond, REF.cond, 1e-9, 'condition number against numpy svd');
d.sv.forEach((s, i) => near(s, REF.sv[i], 1e-9, `singular value ${i + 1}`));
d.amp.forEach((a, i) => near(a, REF.amp[i], 1e-9, `noise amplification of component ${i + 1}`));
d.cos.forEach((r, i) => r.forEach((v, j) => near(v, REF.cos[i][j], 1e-9, `cosine similarity ${i + 1},${j + 1}`)));
REF.Y.forEach((y, i) => { const f = U.fitSpectrum(cols, y, false); f.coef.forEach((c, j) => near(c, REF.ols[i][j], 1e-9, `least squares, spectrum ${i + 1}, component ${j + 1}`)); });
REF.Y.forEach((y, i) => { const f = U.fitSpectrum(cols, y, true); f.coef.forEach((c, j) => near(c, REF.nnls[i][j], 1e-8, `non-negative fit, spectrum ${i + 1}, component ${j + 1}`)); });
{ const f = U.fitSpectrum(cols, REF.Y[0], false); f.se.forEach((s, j) => near(s, REF.se[j], 1e-9, `standard error of component ${j + 1}`)); near(f.r2, REF.r2, 1e-12, 'R squared'); ok(f.df === 1, 'one degree of freedom (4 channels, 3 components)'); }
{ const f = U.fitSpectrum(cols, REF.y2, false), g = U.fitSpectrum(cols, REF.y2, true); f.coef.forEach((c, j) => near(c, REF.ols2[j], 1e-9, `unconstrained gives the negative value (component ${j + 1})`)); g.coef.forEach((c, j) => near(c, REF.nnls2[j], 1e-9, `constrained matches scipy nnls (component ${j + 1})`)); ok(f.coef.some((c) => c < 0) && g.coef.every((c) => c >= 0), 'the constraint removes the negative abundance'); }
{ const Bc = [0, 1, 2, 3].map((j) => REF.B.map((r) => r[j])); REF.nn_cases.forEach((c, i) => { const x = U.nnls(Bc, c.y); x.forEach((v, j) => near(v, c.x[j], 1e-7, `nnls 8x4 case ${i + 1}, component ${j + 1}`)); }); }
// noise-free image recovery
{ const w = 12, h = 10, truth = [0, 1, 2].map((j) => Float32Array.from({ length: w * h }, (_, i) => ((i * (j + 3)) % 17) * 10)), planes = REF.A.map((row) => Float32Array.from({ length: w * h }, (_, i) => row.reduce((s, a, j) => s + a * truth[j][i], 0)));
  const r = U.unmixPixels(planes, d, false, 0, w * h); let worst = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < w * h; i++) worst = Math.max(worst, Math.abs(r.abund[j][i] - truth[j][i]));
  ok(worst < 1e-3, `a noise-free mixture is unmixed exactly (largest error ${worst.toExponential(2)})`); ok(Math.max(...r.resid) < 1e-3, 'the residual image of a noise-free mixture is zero'); }
// chunked unmixing equals one pass
{ const ex = U.exampleStack(20, 16), dd = U.design(U.normaliseColumns(U.EXAMPLE_SPECTRA, 'sum')); const a = U.unmixPixels(ex.planes, dd, true, 0, 320), b = U.unmixPixels(ex.planes, dd, true, 0, 100); U.unmixPixels(ex.planes, dd, true, 100, 320, b); ok(a.abund.every((p, j) => p.every((v, i) => v === b.abund[j][i])), 'unmixing in chunks gives the same image as one pass'); ok(a.abund.every((p) => p.every((v) => v >= 0)), 'non-negative unmixing never gives negative pixels'); }
// two identical references cannot be separated
try { U.design([[1, 2, 3], [2, 4, 6]]); ok(false, 'identical references refused'); } catch (e) { ok(e instanceof U.UnmixError && e.message.includes('cannot be separated'), 'proportional references give a friendly error'); }
try { U.design([[1, 2], [2, 1], [1, 1]]); ok(false, 'more components than channels refused'); } catch (e) { ok(e instanceof U.UnmixError && e.message.includes('at least as many channels'), 'more components than channels gives a friendly error'); }
{ const s = U.parseSpectra(U.exampleSpectrumTable()); ok(s.axis && s.axis.length === 13 && s.names.join() === 'mixed,A,B,C', 'a pasted table with a wavelength column and header is read'); const f = U.fitSpectrum(s.cols.slice(1), s.cols[0], true); near(f.coef[0], 0.8, 0.02, 'the made-up absorbance mix gives 0.8 of A'); near(f.coef[1], 0.3, 0.03, '... 0.3 of B'); near(f.coef[2], 0.5, 0.02, '... and 0.5 of C'); }
{ const s = U.parseSpectra('0.1 0.2\n0.3 0.4\n0.5 0.6'); ok(s.axis === null && s.cols.length === 2 && s.names[0] === 'S1', 'a table without header or axis is read as spectra'); }
try { U.parseSpectra('a b\n1 x'); ok(false, 'text cell refused'); } catch (e) { ok(e instanceof U.UnmixError, 'a text cell gives a friendly error'); }
{ const c = U.crosstalk(cols); ok(c.peak.join() === '0,1,2' || c.peak.length === 3, 'crosstalk finds a peak channel for each component'); near(c.X[0][0], 100, 1e-12, 'a component shows 100 % of itself in its own peak channel'); }
{ const planes = [Float32Array.from([1, 2, 3, 4]), Float32Array.from([5, 6, 7, 8.5])], t = readStack(U.writeStackTiff(2, 2, planes).buffer); ok(t.planes.length === 2 && t.w === 2 && t.h === 2 && t.planes[1].data[3] === 8.5 && t.planes[0].data[2] === 3, 'the float TIFF stack reads back page for page'); }
{ const sp = U.discSpectrum([Float32Array.from([1, 1, 1, 1, 9, 1, 1, 1, 1]), Float32Array.from(new Array(9).fill(2))], 3, 3, 1, 1, 0); ok(sp[0] === 9 && sp[1] === 2, 'a one-pixel spot gives that pixel'); }

// spectra library (reference: numpy interp / nanmean / cosine on a made-up FPbase-style wide table with blank cells)
{ const L = U.parseLibrary(REF.lib.text); ok(L.length === 3 && L[0].name === 'Dye A em' && L[0].x.length === REF.lib.nA && L[2].x.length === REF.lib.nC, 'a wide FPbase-style CSV with blank cells gives three spectra with their own ranges');
  near(U.interp(L[0], 531), REF.lib.interp, 1e-12, 'linear interpolation equals numpy interp');
  const cent = U.channelCentres(500, 30, 5), ch = L.map((sp) => U.toChannels(sp, cent, 20));
  ['A', 'B', 'C'].forEach((k, i) => ch[i].values.forEach((v, j) => { if (k !== 'C' || j >= 0) near(v, REF.lib.chan[k][j], 1e-9, `channel value of Dye ${k}, channel ${j + 1}, equals numpy mean of the band`); }));
  const sm = U.librarySimilarity(L); near(sm.cos[0][1], REF.lib.sim.AB, 1e-9, 'cosine similarity A and B over their common range equals numpy'); near(sm.cos[0][2], REF.lib.sim.AC, 1e-9, 'cosine similarity A and C'); near(sm.cos[1][2], REF.lib.sim.BC, 1e-9, 'cosine similarity B and C'); ok(sm.from === REF.lib.range[0] && sm.to === REF.lib.range[1], 'common wavelength range is the overlap of the three spectra');
  const tab = U.referenceTable(L.map((x) => x.name), cent, ch.map((c) => c.values)), pr = U.parseSpectra(tab); ok(pr.axis.length === 5 && pr.cols.length === 3 && U.design(U.normaliseColumns(pr.cols, 'sum')).k === 3, 'the table written for the page reads back and gives a valid design'); }
{ const L = U.parseLibrary(REF.lib.long); ok(L.length === 2 && L[0].name === 'X' && L[1].name === 'Y' && L[0].x.length === REF.lib.nA, 'a long table (name, wavelength, value) gives one spectrum per name'); }
{ const L = U.parseLibrary('400 0.1\n500 0.9\n600 0.2', 'EGFP'); ok(L.length === 1 && L[0].name === 'EGFP' && L[0].y[1] === 0.9, 'a bare two-column table is one spectrum'); }
{ let m = ''; try { U.parseLibrary('hello'); } catch (e) { m = e.message; } ok(m.length > 10, 'one text column gives a friendly message'); let m2 = ''; try { U.librarySimilarity([{ name: 'a', x: [400, 450], y: [1, 1] }, { name: 'b', x: [500, 550], y: [1, 1] }]); } catch (e) { m2 = e.message; } ok(m2.includes('no wavelength range'), 'spectra with no overlap cannot be compared'); }
process.exit(fails ? 1 : 0);
