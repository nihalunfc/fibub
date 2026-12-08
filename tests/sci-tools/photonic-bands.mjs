// Pinned checks of src/lib/sci/photonic-bands.ts against published gap values (headline numbers only, see /mnt/project-files/fibub/ideas/paper-tests/photonic-bands.md).
import * as P from '../../src/lib/sci/photonic-bands.ts';
export default async (check) => {
const ok = (c, m) => check(`${'photonic-bands'}: ${m}`, c);
const gaps = (lattice, r, epsIn, pol) => P.findGaps(P.bandPath({ lattice, r, epsIn, epsOut: 1, pol, N: 8 }, 8, 12).bands);
// Darthy et al. (2023), Sci. Rep. 13, 17077 (CC BY 4.0): circular rod r = 0.252a, eps 12.96 in air; their "TE" is E along the rods = our TM. Gap/midgap 35.29 % (square), 17.04 % (square, second), 41.65 % (triangular).
{ const s = gaps('square', 0.252, 12.96, 'TM'), t = gaps('triangular', 0.252, 12.96, 'TM'); ok(Math.abs(100 * s[0].ratio - 35.29) < 0.1, `square lattice gap/midgap ${(100 * s[0].ratio).toFixed(2)} % vs 35.29 %`); ok(Math.abs(100 * s[1].ratio - 17.04) < 0.1, `square lattice second gap ${(100 * s[1].ratio).toFixed(2)} % vs 17.04 %`); ok(Math.abs(100 * t[0].ratio - 41.65) < 0.1, `triangular lattice gap/midgap ${(100 * t[0].ratio).toFixed(2)} % vs 41.65 %`); }
// Asakura, Yamamoto and Koga (2025), arXiv:2510.20374: Si rods (eps 11.9) in a triangular lattice, TM gap 0.28 to 0.45 (their rods are slightly elliptical, so a circle of the same area is close but not identical).
{ const g = gaps('triangular', 0.2, 11.9, 'TM')[0]; ok(Math.abs(g.min - 0.28) < 0.01 && Math.abs(g.max - 0.45) < 0.01, `triangular Si rods TM gap ${g.min.toFixed(3)} to ${g.max.toFixed(3)} vs about 0.28 to 0.45`); }
};
