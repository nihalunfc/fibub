// Checks of src/lib/sci/tight-binding.ts. Reference values come from numpy (explicit Bloch matrices built independently, np.linalg.eigvalsh)
// or from exact band formulas.
import * as T from '../../src/lib/sci/tight-binding.ts';
let bad = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) bad++; };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const P = Object.fromEntries(T.PRESETS.map((p) => [p.id, p]));
const mk = (id, over = {}, set = {}) => { const p = { ...P[id], ...set }; return T.evalModel(T.parseModel(p.lat, p.orbs, p.hops, p.rules, p.params), over); };

// 1. Bands against numpy / closed forms
{ const e = T.energies(mk('kagome'), [0.3, 0.1]); check('kagome bands at (0.3, 0.1)', near(e[0], -3.1489611417, 1e-9) && near(e[1], 1.1489611417, 1e-9) && near(e[2], 2, 1e-9), Array.from(e).join(' ')); }
{ const e = T.energies(mk('kagome'), [0.23, 0.41]); check('kagome flat band at a second k', near(e[0], -2.553566606, 1e-8) && near(e[2], 2, 1e-9)); }
{ const e = T.energies(mk('graphene'), [0.23, 0.41]); check('graphene bands = +-|1 + e^ik1 + e^ik2|', near(e[0], -1.553566606, 1e-8) && near(e[1], 1.553566606, 1e-8)); }
check('fcc band at reduced (0.3, 0.1, 0.2)', near(T.energies(mk('fcc'), [0.3, 0.1, 0.2])[0], -5.47213595499958, 1e-9));
check('bcc band at reduced (0.12, 0.31, 0.17)', near(T.energies(mk('bcc'), [0.12, 0.31, 0.17])[0], -0.06716150892700273, 1e-9));
{ const e = T.energies(mk('diamond'), [0.3, 0.1, 0.2]); check('diamond bands +-3.07768354', near(e[1], 3.0776835371752536, 1e-9) && near(e[0], -3.0776835371752536, 1e-9)); }
check('square lattice with t2 = 0.3 at (0.2, 0.1)', near(T.energies(mk('square', {}, { params: 't = 1, t2 = 0.3' }), [0.2, 0.1])[0], -2.5360679774997896, 1e-9));
check('chain with next-nearest hopping at k = 0.3', near(T.energies(mk('chain'), [0.3])[0], 1.0225424859373684, 1e-9));
{ const e = T.energies(mk('lieb'), [0.3, 0.1]); check('Lieb: flat band at 0 and +-2 sqrt(cos^2 + cos^2)', near(e[1], 0, 1e-9) && near(e[2], 2.23606797749979, 1e-9)); }
{ const a = T.energies(mk('checker'), [0.3, 0.1]), b = T.energies(mk('checker'), [0.41, 0.27]); check('checkerboard at t2 = t: one flat band at 2', near(a[1], 2, 1e-9) && near(b[1], 2, 1e-9) && near(b[0], -0.06067768, 1e-7) && near(a[0], -3, 1e-9)); }
// 2. Neighbour rules find the coordination numbers
check('coordination numbers 3, 4, 6, 8, 12', mk('graphene').found[0].every((c) => c === 3) && mk('diamond').found[0].every((c) => c === 4) && mk('cubic').found[0][0] === 6 && mk('bcc').found[0][0] === 8 && mk('fcc').found[0][0] === 12);
check('kagome: four neighbours on every site', mk('kagome').found[0].every((c) => c === 4));
// 3. DOS, filling, velocity and effective mass
{ const M = mk('chain', {}, { rules: '1 -t', params: 't = 1' }), d = T.dosMesh(M, 800, 0.02, 801, { range: [-2.5, 2.5] }); let s = 0; for (let i = 1; i < d.E.length; i++) s += d.total[i] * (d.E[i] - d.E[i - 1]);
  const i = d.E.findIndex((x) => x >= 0.5 - 1e-9); check('chain DOS at E = 0.5 is 1/(pi sqrt(4 - E^2)) = 0.16437', near(d.total[i], 0.16437451841639994, 0.002), d.total[i]); check('DOS integrates to the orbitals per cell', near(s, 1, 2e-3), s); }
{ const M = mk('graphene'), d = T.dosMesh(M, 60, 0.1, 300, { projected: true }); check('projected DOS sums to the total', near(d.proj[0][150] + d.proj[1][150], d.total[150], 1e-12)); const f = T.fermiLevel(d.levels, d.nk, 1, 1); check('graphene at one electron per cell: E_F = 0, gapless', near(f.fermi, 0, 1e-9) && f.metal); const r = T.fermiRefined(M, 40, 1, 1); check('graphene on a mesh that misses K is still called gapless', r.metal && r.gap === 0); }
check('SSH at half filling (refined check keeps the gap)', (() => { const r = T.fermiRefined(mk('ssh'), 100, 1, 1); return !r.metal && near(r.gap, 1, 0.02); })());
{ const M = mk('ssh'), d = T.dosMesh(M, 400, 0.05, 200), f = T.fermiLevel(d.levels, d.nk, 1, 1); check('SSH at half filling: gap 2 |w - v| = 1 on the mesh', near(f.gap, 1, 2e-3) && !f.metal, f.gap); }
{ const M = mk('square', {}, { params: 't = 1, t2 = 0' }), d = T.dosMesh(M, 80, 0.1, 100), f = T.fermiLevel(d.levels, d.nk, 1, 2); check('square lattice half filling (1 electron with spin): E_F = 0', near(f.fermi, 0, 1e-9)); }
{ const bp = T.bandPoint(mk('graphene'), [2 / 3 + 0.002, 1 / 3], 0, 1e-5); check('graphene Dirac speed 3 t a / 2 with a = 1/sqrt(3)', near(bp.speed, 0.8660254037844387, 2e-4), bp.speed); }
{ const bp = T.bandPoint(mk('chain', {}, { rules: '1 -t', params: 't = 1' }), [0], 0, 1e-4); check('chain effective mass 1/(2 t) at the band bottom', near(bp.masses[0], 0.5, 1e-5) && near(bp.E, -2, 1e-9)); }
// 4. Open chain and ribbons against numpy
{ const ch = T.openChain(mk('ssh'), 20); check('SSH open chain: end states +-7.15e-7, gap edge +-0.51342, band edge 1.49602', near(ch.values[19], -7.152557e-7, 2e-7) && near(ch.values[18], -0.5134208818, 1e-9) && near(ch.values[39], 1.4960239138, 1e-9)); }
{ const o = T.openBands(mk('haldane'), 16, [{ label: 'a', k: [0.5] }, { label: 'b', k: [0.6] }], 3), mid = o.E[0].map((e, i) => [e, o.edge[0][i]]).filter(([e]) => Math.abs(e) < 0.3); check('Haldane ribbon: edge states inside the gap', mid.length >= 2 && mid.some(([, w]) => w > 0.8) && mid.some(([, w]) => w < -0.8)); }
{ const o = T.openBands(mk('cubic'), 6, [{ label: 'G', k: [0, 0] }, { label: 'X', k: [0.5, 0] }], 4); const n = 6; const exact = Array.from({ length: n }, (_, j) => -2 * Math.cos(((j + 1) * Math.PI) / (n + 1)) - 2 * Math.cos(0) - 2).sort((a, b) => a - b); check('cubic slab at k = 0: -2 cos(j pi/7) - 4 for six layers', exact.every((v, i) => near(o.E[0][i], v, 1e-9))); }
// 5. Topology wrappers
check('Haldane Chern number +1 at M = 0.2, 0 at M = 0.55 (boundary 0.5196)', T.topology(mk('haldane'), 1, 24).chern === 1 && T.topology(mk('haldane', { M: 0.55 }), 1, 24).chern === 0);
check('SSH Zak phase is pi (w > v) and 0 (v > w)', near(Math.abs(T.topology(mk('ssh'), 1).zak), Math.PI, 1e-6) && near(T.topology(mk('ssh', { v: 1.5, w: 1 }), 1).zak, 0, 1e-6));
// 6. Messages
const msg = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
check('parallel lattice vectors give a message', /different directions/.test(msg(() => T.parseModel('1 0\n2 0', 'A 0 0', '', '', ''))));
check('unknown orbital name in a hop line', /not an orbital name/.test(msg(() => T.parseModel('1', 'A 0', 'A Z 0 1', '', ''))));
check('bad rule', /distance/.test(msg(() => T.parseModel('1', 'A 0', '', '-1 t', 't = 1'))));
check('too many orbitals / mesh', /too large/.test(msg(() => T.dosMesh(mk('diamond'), 200, 0.1))));
if (bad) { console.log(`${bad} failed`); process.exit(1); }
console.log('all passed');
