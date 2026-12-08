// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/beam-optics.md).
import * as B from '../../src/lib/sci/beam-optics.ts';
export default async (check) => {
  // arXiv 2507.18924 (2025, STCF collider rings): 90/90 degree FODO arc cell, 4.7 m long, 6 degrees of bend, beta max 7.87 m, dispersion 0.33 m.
  // Quad and dipole lengths are not given; with 0.2 to 0.3 m quads and 0.4 to 1 m dipoles the tool gives 7.78 to 7.89 m and 0.329 to 0.331 m.
  const cell = (lq, lb, k) => { const d = (4.7 / 2 - lq - lb) / 2, bend = 3 * 1000 * Math.PI / 180 / 3 * 1; const ang = (6 * Math.PI / 180 / 2) * 1000;
    return `Q ${lq / 2} ${k}\nD ${d}\nB ${lb} ${ang / 1}\nD ${d}\nQ ${lq} ${-k}\nD ${d}\nB ${lb} ${ang}\nD ${d}\nQ ${lq / 2} ${k}\n`; };
  const solve = (lq, lb) => { let lo = 0.1, hi = 12, a; for (let i = 0; i < 70; i++) { const k = (lo + hi) / 2; a = B.analyse(B.parseLattice(cell(lq, lb, k)).elems); const m = a.ok ? a.px.mu * 180 / Math.PI : NaN; if (!(m < 90)) hi = k; else lo = k; } return a; };
  const a = solve(0.25, 0.7);
  check('beam-optics: 90 degree FODO cell of 4.7 m with 6 degrees of bend has beta max near 7.87 m and D near 0.33 m (arXiv 2507.18924)', Math.abs(a.maxBx - 7.87) < 0.1 && Math.abs(a.maxDx - 0.33) < 0.01);
  // arXiv 2304.00135 (2023, FCC-ee booster): alpha_c is 14.9e-6 for 60 degree cells and 7.34e-6 for 90 degree cells, a ratio of 2.03; 71 m cells (arXiv 2302.05321) filling 100 km give 2.05 in the tool
  const Lc = 71, th = 2 * Math.PI / (100016.4 / Lc), mk = (k) => { const d = (Lc / 2 - 3 - 2 * 15) / 3, ang = th / 4 * 1000; return `Q 1.5 ${k}\nD ${d}\nB 15 ${ang}\nD ${d}\nB 15 ${ang}\nD ${d}\nQ 3 ${-k}\nD ${d}\nB 15 ${ang}\nD ${d}\nB 15 ${ang}\nD ${d}\nQ 1.5 ${k}\n`; };
  const at = (mu) => { let lo = 1e-4, hi = 0.1, a; for (let i = 0; i < 70; i++) { const k = (lo + hi) / 2; a = B.analyse(B.parseLattice(mk(k)).elems); if (!(a.ok && a.px.mu * 180 / Math.PI < mu)) hi = k; else lo = k; } return a; };
  const r = at(60).alphaC / at(90).alphaC;
  check('beam-optics: momentum compaction of 60 degree cells over 90 degree cells is about 2.03 (arXiv 2304.00135)', Math.abs(r - 2.03) < 0.1);
};
