// #T1523 XRD pattern match. Simulated powder patterns of the three example CIFs were compared with pymatgen 2026.x
// XRDCalculator (Cu Ka1, 1.5406 A, 10 to 90 degrees; same cell and atoms): positions agree to 0.001 degrees and
// relative intensities to 0.3 (of 100). gemmi agreed for NaCl and ZnO. Phase scores and the RIR estimate are checked on
// patterns built from known scales (made-up RIR values 4.0, 5.5 and 3.4).
import * as X from '../../src/lib/sci/xrd-pattern-match.ts';
import { EXAMPLES } from '../../src/lib/sci/cif.ts';

export default async (check) => {
  const near = (a, b, t) => Math.abs(a - b) <= t, L = 1.5406;
  const cif = Object.fromEntries(EXAMPLES.map((e) => [e.id, e.cif]));
  const sim = Object.fromEntries(Object.entries(cif).map(([k, v]) => [k, X.simulateCif(v, { lambda: L, ttMax: 90 })]));
  const tt = (r) => r.peaks.map((p) => X.dToTT(p.d, L));
  const refTT = { nacl: [27.367, 31.704, 45.449, 53.870, 56.474, 66.229], zno: [31.767, 34.399, 36.247, 47.521, 56.593, 62.824], tio2: [27.459, 36.077, 39.223, 41.245, 44.081, 54.344] };
  const refI = { nacl: [8.1, 100, 65.6, 1.9, 21.2, 9.3], zno: [51.4, 39.5, 100, 22.9, 34.8, 32.9], tio2: [100, 45.9, 6.8, 19.0, 6.8, 58.4] };
  for (const k of ['nacl', 'zno', 'tio2']) {
    const t = tt(sim[k]), ordered = sim[k].peaks.map((p, i) => ({ t: t[i], r: p.r })).sort((a, b) => a.t - b.t).slice(0, 6);
    check(`xrd-match: simulated ${k} 2theta and relative intensity match pymatgen`, ordered.every((p, i) => near(p.t, refTT[k][i], 0.002) && near(p.r, refI[k][i], 0.5)));
  }
  check('xrd-match: rutile (110) is the strongest line at d = 3.2456', (() => { const t = sim.tio2.peaks.reduce((a, b) => (b.r > a.r ? b : a)); return near(t.d, 3.2456, 1e-3) && t.hkl === '(1 1 0)'; })());
  check('xrd-match: NaCl face-centred rules: (100) and (110) are absent', !sim.nacl.peaks.some((p) => near(p.d, 5.64, 0.01) || near(p.d, 3.988, 0.01)));

  // d <-> 2theta
  check('xrd-match: d = 2.8200 A at 1.5406 A is 31.70 degrees; round trip', near(X.dToTT(2.82, L), 31.704, 0.01) && near(X.ttToD(X.dToTT(2.82, L), L), 2.82, 1e-9) && Number.isNaN(X.dToTT(0.5, L)));

  const refs = [{ ...sim.nacl, name: 'NaCl', rir: 4.0 }, { ...sim.zno, name: 'ZnO', rir: 5.5 }, { ...sim.tio2, name: 'Rutile', rir: 3.4 }];
  const o = { lambda: L, tol: 0.12, maxShift: 0.15, minRel: 2 }, scales = { NaCl: 100, ZnO: 60, Rutile: 30 };
  const pat = X.synthPattern(refs.map((r) => ({ ref: r, scale: scales[r.name] })), { lambda: L, from: 15, to: 85, step: 0.02, fwhm: 0.12, noise: 0.3, bg: 2, seed: 5, shift: 0.06 });
  const obs = X.observedPeaks(pat.x, pat.y, L, 0.02);
  const ranked = X.rankRefs(obs, refs, o, [15, 85]);
  check('xrd-match: a three-phase pattern ranks all three references above a wrong one', ranked.length === 3 && ranked.every((f) => f.fom > 50));
  const wrong = { name: 'Wrong', rir: null, peaks: [{ d: 4.1, r: 100 }, { d: 3.3, r: 60 }, { d: 2.6, r: 40 }, { d: 1.9, r: 30 }, { d: 1.55, r: 25 }] };
  const rw = X.scoreRef(obs, wrong, o, [15, 85]);
  check('xrd-match: an unrelated reference scores far below the real ones', rw.fom < 25 && rw.fom < ranked[2].fom / 2);
  const sh = ranked.find((f) => f.ref.name === 'NaCl');
  check('xrd-match: sample displacement of +0.06 degrees is found', near(sh.shift, -0.06, 0.02) || near(Math.abs(sh.shift), 0.06, 0.02));

  const combo = X.bestCombo(obs, ranked, o, 3);
  const names = combo.fits.map((f) => f.ref.name).sort().join();
  check('xrd-match: best combination is NaCl + Rutile + ZnO, 95 % or more of the peak area explained', names === 'NaCl,Rutile,ZnO' && combo.explained > 0.95);
  const truthW = { NaCl: 100 / 4.0, ZnO: 60 / 5.5, Rutile: 30 / 3.4 }, sumW = Object.values(truthW).reduce((a, b) => a + b, 0);
  check('xrd-match: RIR weight fractions within 2 points of the truth (NaCl 55.9, ZnO 24.4, rutile 19.7)', combo.rirUsed && combo.fractions.every((f) => near(f.wt, (100 * truthW[f.name]) / sumW, 2)));
  const only = X.bestCombo(obs, ranked.filter((f) => f.ref.name === 'NaCl'), o, 3);
  check('xrd-match: with NaCl only, the other peaks are listed as unexplained', only.fits.length === 1 && only.unexplained.length >= 8);

  const p2 = X.synthPattern([{ ref: refs[0], scale: 100 }], { lambda: L, from: 15, to: 85, step: 0.02, fwhm: 0.12, noise: 0.3, bg: 2, seed: 9 });
  const c2 = X.bestCombo(X.observedPeaks(p2.x, p2.y, L), X.rankRefs(X.observedPeaks(p2.x, p2.y, L), refs, o, [15, 85]), o, 3);
  check('xrd-match: a pure NaCl pattern gives one phase, not three', c2.fits.length === 1 && c2.fits[0].ref.name === 'NaCl');

  const txt = '> Quartz | RIR 3.6\n4.26 35\n3.343 100 (101)\n2.457 12\n# Halite | unit=tt\n27.37 8\n31.70 100\n45.45 66\n';
  const pr = X.parseRefs(txt, 'd', L);
  check('xrd-match: reference parser reads names, RIR, units and normalises to 100', pr.refs.length === 2 && pr.refs[0].rir === 3.6 && pr.refs[0].peaks.length === 3 && pr.refs[0].peaks.find((p) => p.r === 100).d === 3.343 && near(pr.refs[1].peaks.find((p) => p.r === 100).d, 2.82, 0.01) && pr.refs[1].rir === null);
  check('xrd-match: empty pattern or reference gives no result, not an error', X.rankRefs([], refs, o, [15, 85]).every((f) => f.fom === 0) && X.bestCombo([], [], o) === null && X.parsePattern('').x.length === 0);
};
