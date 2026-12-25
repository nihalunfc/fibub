// Checks for src/lib/sci/frustrated-magnets.ts against scipy/numpy (an independent lattice builder and sparse diagonalisation in the full
// 2^N space, projected on Sz), the classical Luttinger-Tisza energies (analytic) and sum rules. Run with `node tests/research2/frustrated-magnets.mjs`.
import * as F from '../../src/lib/sci/frustrated-magnets.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const run = (lat, T1, T2, J1, J2, Delta) => { const c = F.makeCluster(lat, T1, T2); return { c, a: F.analyse(c, { J1, J2, Delta }) }; };
{ const { c, a } = run('square', [4, 0], [0, 4], 1, 0, 1); ok(c.N === 16 && c.bonds1.length === 32 && c.bonds2.length === 32, 'square 4x4: 16 sites, 32 + 32 bonds'); near(a.E0, -11.228483208428855, 1e-8, 'square 4x4 Heisenberg E0'); near(a.spinGap, 0.5785983357654114, 1e-7, 'square 4x4 spin gap (Sz = 1 minus Sz = 0)'); near(a.s2, 0, 1e-9, 'ground state is a singlet: sum of <S_i.S_j> = S(S+1) = 0'); near(Math.abs(a.sq.peak.qx), Math.PI, 1e-9, 'Neel peak at q = (pi, pi)'); }
near(run('square', [4, 0], [0, 4], 1, 0.5, 1).a.E0, -8.457923351394854, 1e-8, 'square 4x4 J1-J2, J2 = 0.5');
near(run('triangular', [2, 2], [-2, 4], 1, 0, 1).a.E0, -7.323961625254606, 1e-8, 'triangular 12-site tilted cluster');
{ const { a } = run('kagome', [2, 0], [0, 2], 1, 0, 1); near(a.E0, -5.44487521697186, 1e-8, 'kagome 12 sites E0'); near(a.spinGap, 0.3826683661246175, 1e-7, 'kagome 12 spin gap'); }
near(run('honeycomb', [2, 0], [0, 3], 1, 0.3, 1).a.E0, -5.235703557153197, 1e-8, 'honeycomb 12 sites with J2 = 0.3');
near(run('square', [4, 0], [0, 3], 1, 0, 0.5).a.E0, -6.264050867100638, 1e-8, 'XXZ (Delta = 0.5) on 4x3');
near(run('square', [3, 3], [-3, 3], 1, 0.4, 1).a.E0, -9.637219279083139, 1e-8, 'tilted 18-site square cluster with J2');
// Ising limit: Delta large, Neel state energy -N/8 * Delta * ... exact for the square 4x4: E = -(bonds/4) Delta J when Jxy -> 0 is the classical Neel
{ const c = F.makeCluster('square', [4, 0], [0, 4]); const a = F.analyse(c, { J1: 1, J2: 0, Delta: 1e4 }, ); near(a.E0 / 1e4, -32 / 4, 1e-3, 'Ising limit: Neel energy -(32 bonds)/4 per unit Delta'); }
// Luttinger-Tisza: E/N = S^2 lambda_min / 2 with lambda_min = -4J (square), -3J (triangular, honeycomb), -2J flat band (kagome)
near(F.luttingerTisza('square', 1, 0).Eper, -0.5, 1e-9, 'LT square J1: -2 J S^2'); near(F.luttingerTisza('triangular', 1, 0).Eper, -0.375, 1e-9, 'LT triangular: -3 J S^2 / 2');
near(F.luttingerTisza('honeycomb', 1, 0).Eper, -0.375, 1e-9, 'LT honeycomb: -3 J S^2 / 2'); near(F.luttingerTisza('kagome', 1, 0).Eper, -0.25, 1e-9, 'LT kagome: -J S^2 (flat band)'); ok(F.luttingerTisza('kagome', 1, 0).flat, 'kagome minimum is a flat band');
// square J1-J2 at J2 = J1/2: (S^2/2)(-4 J1 + 4 J2) = -J1 S^2 on a degenerate line of wavevectors
near(F.luttingerTisza('square', 1, 0.5).Eper, -0.25 * 1.0, 1e-9, 'LT square J2 = J1/2: -J1 S^2 at the degenerate line');
near(F.luttingerTisza('square', 1, 0.2).Eper, -0.4, 1e-9, 'LT square J2 = 0.2: Neel state, (S^2/2)(-4 J1 + 4 J2)');
// errors
for (const [T1, T2, re] of [[[4, 0], [8, 0], /parallel/], [[5, 0], [0, 5], /fit/], [[1, 1], [0, 1], /at least 6/]]) { try { F.makeCluster('square', T1, T2); ok(false, 'must throw'); } catch (e) { ok(re.test(e.message), `cluster error: ${e.message}`); } }
process.exit(fails ? 1 : 0);
