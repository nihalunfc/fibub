// Photonic circuits: reference values from numpy/scipy (/tmp/b39/ph_ref.py): permanents by brute-force sum over permutations, Fock probabilities
// of a Fourier interferometer, Mach-Zehnder matrices, the Gaussian HOM overlap by numerical integration; plus reconstruction checks of the decompositions.
import * as P from '../../src/lib/sci/photonic-circuits.ts';
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const A = [[[0.1257302210933933, 0.09401229776087457], [-0.1321048632913019, -0.7434992493538084], [0.6404226504432821, -0.9217253762584194], [0.10490011715303971, -0.45772582566733916], [-0.535669373161111, 0.2201951234700494]],
  [[0.36159505490948474, -1.009618183538736], [1.3040000451301372, -0.20917557487171307], [0.9470809631292422, -0.15922500991447772], [-0.7037352358069926, 0.5408455846858077], [-1.2654214710460525, 0.2146591225063409]],
  [[-0.6232744625373522, 0.3553727090399214], [0.0413259793472436, -0.6538286094183394], [-2.3250307746388343, -0.12961363369276946], [-0.21879166393254573, 0.7839754700613295], [-1.2459109472530652, 1.4934311452207607]],
  [[-0.7322673547034516, -1.2590655321041202], [-0.5442589828573099, 1.5139237747390626], [-0.31630015636915454, 1.3458754237823045], [0.4116305363741328, 0.7813114007004275], [1.0425133694426776, 0.2644556303293035]],
  [[-0.12853466294403426, -0.3139228145364278], [1.3664634705496859, 1.4580206835369587], [-0.6651946734866135, 1.9602583164499647], [0.3515100700930197, 1.801634869866125], [0.9034701816518086, 1.31510376473437]]];
// 1. permanents
{ const p = P.permanent(A); check(Math.hypot(p[0] + 21.488820894533003, p[1] - 26.284973422430962) < 1e-9, `permanent of a random complex 5x5: ${p[0].toFixed(6)} + ${p[1].toFixed(6)}i (numpy -21.488821 + 26.284973i)`); }
{ const o = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => [1, 0])); check(Math.abs(P.permanent(o)[0] - 6) < 1e-12 && P.permanent([[[2, 1]]])[0] === 2, 'permanent of the 3x3 all-ones matrix is 3! = 6; 1x1 is the entry'); }
// 2. Fock probabilities of the Fourier-phase-Fourier interferometer
const F = P.dft(4), D = [0, 1, 2, 3].map((k) => [0, 1, 2, 3].map((j) => (j === k ? [Math.cos(k), Math.sin(k)] : [0, 0]))), U = P.matmul(F, P.matmul(D, F));
check(P.unitarityError(U) < 1e-14, 'F D F is unitary');
check(Math.abs(P.fockProb(U, [1, 1, 0, 0], [0, 1, 0, 1]) - 0.009374358220351632) < 1e-12 && Math.abs(P.fockProb(U, [1, 1, 0, 0], [2, 0, 0, 0]) - 0.025236938216373073) < 1e-12, 'two-photon outcomes (0,1,0,1) and (2,0,0,0) match numpy');
check(Math.abs(P.fockProb(U, [1, 1, 1, 0], [0, 1, 1, 1]) - 0.10247064944072752) < 1e-12 && Math.abs(P.fockProb(U, [1, 1, 1, 0], [1, 2, 0, 0]) - 0.05144706448586468) < 1e-12, 'three-photon outcomes, including a bunched one, match numpy');
{ const d = P.distribution(U, [1, 1, 1, 0]), s = d.reduce((a, o) => a + o.p, 0); check(Math.abs(s - 1) < 1e-12 && d.length === P.countConfigs(4, 3) && d.length === 20, `outputs of 3 photons in 4 modes: ${d.length} outcomes, probabilities sum to ${s.toFixed(14)}`); }
{ const Uh = P.haar(6, P.mulberry(4)), d = P.distribution(Uh, [1, 1, 1, 0, 0, 0]); check(P.unitarityError(Uh) < 1e-13 && Math.abs(d.reduce((a, o) => a + o.p, 0) - 1) < 1e-12, 'Haar-random 6-mode unitary: unitary, distribution normalised'); }
// 3. Mach-Zehnder and beam splitter
{ const M = P.mzi(1.0, 0.3, 0.6); check(Math.abs(M[0][0][0] ** 2 + M[0][0][1] ** 2 - 0.21740486633889777) < 1e-12, 'MZI (phase 1, R1 0.3, R2 0.6): transmission probability matches numpy'); }
check(Math.abs(P.fockProb(P.mzi(1, 0.5, 0.5), [2, 0], [2, 0]) - 0.05283049249753737) < 1e-12 && Math.abs(P.fockProb(P.mzi(1, 0.5, 0.5), [2, 0], [1, 1]) - 0.35403670913678587) < 1e-12, 'two photons through an MZI (N00N-state fringes) match numpy');
{ const s = P.mziScan([1, 0], 0.5, 0.5), v = (a) => Math.max(...a) - Math.min(...a); check(Math.abs(v(s.p[0]) - 1) < 1e-9, 'balanced MZI single-photon fringe visibility is 1'); const f1 = (phi) => P.fockProb(P.mzi(phi, 0.5, 0.5), [1, 0], [1, 0]), f2 = (phi) => P.fockProb(P.mzi(phi, 0.5, 0.5), [2, 0], [1, 1]); check(Math.abs(f1(0.7 + Math.PI) - f1(0.7)) > 0.3 && Math.abs(f2(0.7 + Math.PI) - f2(0.7)) < 1e-12, 'one-photon fringes repeat every 2 pi, the two-photon (1,1) fringe of |2,0> every pi (twice the resolution)'); }
// 4. Hong-Ou-Mandel
check(Math.abs(P.homCoincidence(0.5, 1)) < 1e-15 && Math.abs(P.homCoincidence(0.3, 1) - 0.16) < 1e-15 && Math.abs(P.homCoincidence(0.5, 0) - 0.5) < 1e-15, 'HOM coincidence: 0 for identical photons at 50:50, (T-R)^2 = 0.16 at R = 0.3, 1/2 for distinguishable photons');
{ const o = P.homOutputs(0.5); check(Math.abs(o[1]) < 1e-15 && Math.abs(o[0] - 0.5) < 1e-15 && Math.abs(P.homOutputs(0.3)[1] - 0.16) < 1e-12, 'permanent-based outputs agree: the (1,1) outcome vanishes at 50:50'); }
check(Math.abs(P.homOverlap(2, 0.7) - 0.14085842092104503) < 1e-12, 'Gaussian-spectrum overlap exp(-sigma^2 tau^2) = 0.140858 equals the numerical integral (scipy.quad)');
{ const h = P.homScan(0.5, 1e12, 0.95, 5e-12); const half = h.delays.filter((_, i) => h.coinc[i] < (h.coinc[0] + h.min) / 2); check(Math.abs(h.visibility - 0.95) < 1e-12 && Math.abs(Math.max(...half) - Math.min(...half) - h.fwhm) < 0.1 * h.fwhm, `HOM scan: visibility ${h.visibility.toFixed(3)}, dip FWHM ${(h.fwhm * 1e15).toFixed(0)} fs`); }
{ const dnu = P.widthFromWavelength(810e-9, 30e-9), h = P.homScanFlat(0.5, dnu, 1, 4 / dnu), half = P.homOverlapFlat(dnu, h.fwhm / 2); check(Math.abs(half - 0.5) < 1e-6 && Math.abs(P.homOverlapFlat(dnu, 0) - 1) < 1e-15, 'flat-top spectrum: sinc^2 overlap is 1/2 at half the dip width (scipy root x = 1.391557)'); }
// 5. decompositions
for (const [m, name] of [[2, 'Haar 2'], [3, 'Haar 3'], [5, 'Haar 5'], [8, 'Haar 8']]) { const Uh = P.haar(m, P.mulberry(10 + m)), c = P.clements(Uh), r = P.reck(Uh), ec = P.maxDiff(P.meshMatrix(c), Uh), er = P.maxDiff(P.meshMatrix(r), Uh);
  check(ec < 1e-12 && er < 1e-12 && c.mzis.length === (m * (m - 1)) / 2 && r.mzis.length === (m * (m - 1)) / 2, `${name}: Clements error ${ec.toExponential(1)} (depth ${c.depth}), Reck error ${er.toExponential(1)} (depth ${r.depth}), ${c.mzis.length} MZIs`); }
{ const c = P.clements(P.haar(8, P.mulberry(3))), r = P.reck(P.haar(8, P.mulberry(3))); check(c.depth === 8 && r.depth === 13, `depth of an 8-mode mesh: Clements ${c.depth} (= n), Reck ${r.depth} (= 2n - 3)`); }
for (const [name, Um] of [['Fourier 4', P.dft(4)], ['identity 4', P.identity(4)], ['swap 3', [[[0, 0], [1, 0], [0, 0]], [[1, 0], [0, 0], [0, 0]], [[0, 0], [0, 0], [1, 0]]]]]) check(P.maxDiff(P.meshMatrix(P.clements(Um)), Um) < 1e-12 && P.maxDiff(P.meshMatrix(P.reck(Um)), Um) < 1e-12, `${name}: degenerate cases rebuild exactly`);
// 6. input handling
check(P.parseMatrix('1 0\n0 x') === `Row 2: "x" is not a number. Use forms like 0.5, -0.5i or 0.5+0.5i.` && typeof P.parseMatrix('0.5+0.5i, 0.5-0.5i; 0.5-0.5i, 0.5+0.5i') === 'object' && P.parseMatrix('1 2 3\n4 5 6').includes('square'), 'matrix parser: friendly messages and complex entries');
{ const M = P.parseMatrix('0.5+0.5i, 0.5-0.5i; 0.5-0.5i, 0.5+0.5i'); check(P.validateUnitary(M) === '' && P.validateUnitary([[[1, 0], [1, 0]], [[0, 0], [1, 0]]]).includes('not unitary'), 'unitarity check accepts a valid unitary and rejects a non-unitary one'); }
console.log(`${n - fails}/${n} passed`); process.exit(fails ? 1 : 0);
