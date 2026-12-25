// Pinned checks of src/lib/sci/nuclear-levels.ts: magic numbers of the Woods-Saxon + spin-orbit spectrum and the harmonic-oscillator closures
// quoted by Stroberg (2026), arXiv:2607.22887; see /mnt/project-files/fibub/ideas/paper-tests/nuclear-levels.md.
import * as N from '../../src/lib/sci/nuclear-levels.ts';
export default async (check) => {
const ok = (c, m) => check(`${'nuclear-levels'}: ${m}`, c);
ok(JSON.stringify(N.oscillator(100, 5).map((x) => x.cum)) === '[2,8,20,40,70]', 'harmonic oscillator closes at 2, 8, 20, 40, 70');
const bm = N.PARAM_SETS[0].p, has = (A, Z, Nn, sp, n) => N.closures(N.levels(bm, Z, Nn, sp, true), 2.5).some((c) => c.n === n);
ok(has(0, 50, 82, 'n', 50) && has(0, 50, 82, 'n', 82) && has(0, 82, 126, 'n', 126) && has(0, 28, 28, 'n', 28) && has(0, 20, 20, 'n', 20), 'Woods-Saxon with spin-orbit has gaps at the magic numbers 20, 28, 50, 82, 126');
};
