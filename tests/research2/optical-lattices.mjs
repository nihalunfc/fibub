// Checks for src/lib/sci/optical-lattices.ts against scipy Mathieu characteristic values, an independent numpy Bloch sum,
// a numpy dense exact diagonalisation of the Bose-Hubbard model, and exact identities. Run with `node tests/research2/optical-lattices.mjs`.
import * as O from '../../src/lib/sci/optical-lattices.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
// band edges from scipy.special.mathieu_a / mathieu_b with q = s/4
for (const [s, b0, t0, b1] of [[3, 1.2341219661377423, 1.6860163214034394, 3.172975785748912], [10, 2.846921657958265, 2.9236684941712054, 7.495930746446916], [20, 4.199953979148492 + 0.00000000000001, 4.209919401362229, 11.85818754154775]]) {
  rel(O.bloch(s, 0, 2).E[0], b0, 1e-9, `lowest band bottom at s = ${s} (Mathieu a0)`); rel(O.bloch(s, 1, 2).E[0], t0, 1e-9, `lowest band top at s = ${s}`); rel(O.bloch(s, 1, 2).E[1], b1, 1e-9, `second band bottom at s = ${s}`);
}
// Wannier quantities against an independent numpy Bloch sum
for (const [s, J, J2, i4] of [[5, 0.06576734585173212, -0.0033963020529776114, 0.5142766406377475], [10, 0.0191824521472333, -0.00022723781211123615, 0.6478807713711833], [20, 0.002491350100272821, -2.9495140098281744e-06, 0.7962352916106687]]) {
  const p = O.lattice(s); rel(p.J, J, 1e-6, `J at s = ${s}`); rel(p.J2, J2, 1e-4, `next-neighbour J2 at s = ${s}`); rel(p.i4, i4, 1e-6, `integral of w^4 at s = ${s}`);
}

rel(O.lattice(60).i4, O.harmonicI4(60), 0.05, 'deep lattice Wannier integral approaches the harmonic oscillator value');
rel(O.onsiteU(1, [O.harmonicI4(30), O.harmonicI4(30), O.harmonicI4(30)]), O.zwergerU(30, 1), 1e-12, 'harmonic i4 reproduces the Zwerger U formula');
const p10 = O.lattice(10); rel(p10.bandwidth / 4, p10.J, 0.02, 'J agrees with bandwidth / 4 at s = 10');
rel(O.zwergerJ(10), p10.J, 0.2, 'Zwerger deep-lattice J is within 20 % of the exact J at s = 10');
// recoil energy: Rb87 at 1064 nm is h x 2.03 kHz
{ const m = 86.909180531 * O.AMU, f = O.recoil(m, 1064e-9) / O.H; rel(f, 2027.8136, 1e-6, 'Rb87 recoil frequency at 1064 nm, Hz (h^2/(2 m lambda^2))'); }
// mean-field lobes
rel(O.lobe(1, 0.4), 0.1714285714285714, 1e-12, 'Mott lobe n = 1 at mu/U = 0.4'); rel(O.lobeTip(1), 3 - 2 * Math.sqrt(2), 1e-12, 'tip of the first lobe is 3 - 2 sqrt 2');
rel(O.lobeTip(2), 0.10102051443364424, 1e-12, 'tip of the second lobe'); ok(O.isMott(1, 0.02, 0.5, 6) && !O.isMott(1, 0.05, 0.5, 6), 'cubic lattice: Mott at J/U = 0.02, superfluid at 0.05');
rel(O.lobe(1, (3 - 2 * Math.sqrt(2)) * 0 + (Math.sqrt(2) - 1)), O.lobeTip(1), 1e-9, 'the tip sits at mu/U = sqrt 2 - 1');
// Bose-Hubbard ED against numpy dense diagonalisation
for (const [m, E0, n0, fs, vr, gap] of [[{ L: 5, N: 5, J: 1, U: 3, ring: true }, -5.77117193396435, 0.8887168782800098, 0.86733566725355, 0.41642003657688087, 2.8460094912105642], [{ L: 6, N: 4, J: 1, U: 10, ring: true }, -4.6493307139823035, 0.6884541301977809, 0.6741692350891446, 0.2555305267825007, 2.0341801331713607], [{ L: 4, N: 4, J: 1, U: 1, ring: false }, -5.006629642905032, 0.9709854419297915, 0, 0.4365166737607399, 1.2591249101538544], [{ L: 2, N: 2, J: 1, U: 2, ring: false }, -1.2360679774997898, 0.9472135954999581, 0, 0.27639320225002084, 3.2360679774997902]]) {
  const r = O.analyse(m, { gaps: true, twist: m.ring }), t = `L=${m.L} N=${m.N} U=${m.U} ${m.ring ? 'ring' : 'chain'}`;
  rel(r.E0, E0, 1e-8, `ground energy, ${t}`); rel(r.condensate, n0, 1e-6, `condensate fraction, ${t}`); rel(r.variance, vr, 1e-6, `site-1 number variance, ${t}`); rel(r.gap, gap, 1e-6, `gap to first excited state, ${t}`);
  if (m.ring) rel(r.fs, fs, 1e-5, `superfluid fraction from the twist, ${t}`);
}
rel(O.lattice(10).gap, 7.495930746446916 - 2.9236684941712054, 1e-9, 'gap between band 1 and 2 at the zone edge, s = 10 (Mathieu)');
// identities
{ const r = O.analyse({ L: 6, N: 6, J: 1, U: 0, ring: true }, { twist: true }); rel(r.E0, -12, 1e-9, 'U = 0 ring: E0 = -2 J N'); rel(r.fs, 1, 1e-6, 'U = 0: superfluid fraction 1'); rel(r.condensate, 1, 1e-6, 'U = 0: all bosons condensed'); }
rel(O.analyse({ L: 5, N: 1, J: 1, U: 4, ring: false }).E0, -2 * Math.cos(Math.PI / 6), 1e-9, 'one boson on an open chain: -2 J cos(pi/(L+1))');
{ const r = O.analyse({ L: 6, N: 6, J: 1, U: 60, ring: true }, { twist: true }); ok(r.fs < 0.03 && r.condensate < 0.25 && r.variance < 0.02, 'strong U at unit filling: Mott-like (no superfluid stiffness, small fluctuations)'); }
rel(O.dimension(6, 4), 126, 0, 'dimension C(N+L-1, N)'); ok(O.validateBH({ L: 12, N: 12, J: 1, U: 1, ring: true }) !== null, 'too many states gives a friendly message');
ok(O.validateS(-1) !== null && O.validateS(10) === null, 'bad lattice depth is rejected');
process.exit(fails ? 1 : 0);
