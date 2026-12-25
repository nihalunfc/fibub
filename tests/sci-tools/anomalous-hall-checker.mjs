// #146 Anomalous Hall checker, pinned to the rutile cell used in
// /blog/discoveries/rucro2-zero-field-anomalous-hall-neel-vector-rutile-symmetry/
// (a = 4.492 Å, c = 3.107 Å from Nature Communications 14, 8240, doi:10.1038/s41467-023-43962-0; the oxygen
// parameter u is not in the paper, so the verdicts are also checked to be the same for u from 0.26 to 0.35).
// The broader checks against spglib live in the #146 block of tests/sci.mjs.
import * as ALT from '../../src/lib/sci/altermagnet.ts';
import * as AHE from '../../src/lib/sci/ahe.ts';

const cellOf = (u) => `cell 4.492 4.492 3.107 90 90 90
Ru 0 0 0 up
Ru 1/2 1/2 1/2 down
O ${u} ${u} 0
O ${1 - u} ${1 - u} 0
O ${0.5 + u} ${0.5 - u} 1/2
O ${0.5 - u} ${0.5 + u} 1/2`;

export default async (check, h) => {
  const cr = ALT.parseCrystal(cellOf(0.3058)).crystal;
  check('ahe-rucro2: the seven-line cell parses to 6 atoms', !!cr && cr.atoms.length === 6);
  const pre = AHE.prepare(cr);
  check('ahe-rucro2: rutile has 16 crystal operations, 8 keeping and 8 reversing the spins', pre.ops.length === 16 && pre.ops.filter((o) => o.q === 1).length === 8 && pre.ops.filter((o) => o.q === -1).length === 8);

  const run = (d) => { const r = AHE.hall(pre, AHE.latticeDir(cr.cell, d)); return { r, dirs: r.basis.map((b) => AHE.dirName(cr.cell, b)).join(' ') }; };
  // Néel direction, operations left, how many need time reversal, Hall rank, allowed Hall directions.
  const want = [
    [[0, 0, 1], 16, 8, 0, ''],
    [[1, 1, 0], 8, 4, 1, '[1 1 0]'],
    [[1, -1, 0], 8, 4, 1, '[1 −1 0]'],
    [[1, 0, 0], 8, 4, 1, '[0 1 0]'],
    [[0, 1, 0], 8, 4, 1, '[1 0 0]'],
    [[1, 0, 1], 4, 0, 1, '[0 1 0]'],
    [[1, 2, 0], 4, 2, 2, '[1 0 0] [0 1 0]'],
    [[1, 1, 1], 4, 2, 2, '[1 1 0] [0 0 1]'],
  ];
  for (const [d, ops, withT, rank, dirs] of want) {
    const { r, dirs: got } = run(d);
    check(`ahe-rucro2: n=[${d}] gives ${ops} ops (${withT} with T), rank ${rank}, σH ${dirs || 'none'}`,
      r.ops.length === ops && r.ops.filter((o) => o.T).length === withT && r.rank === rank && got === dirs);
  }
  check('ahe-rucro2: [001] forbids every Hall component', AHE.components(run([0, 0, 1]).r.basis).length === 0);
  check('ahe-rucro2: [110] switches on σyz and σzx only', AHE.components(run([1, 1, 0]).r.basis).join(' | ') === 'σyz (Hall vector along x) | σzx (Hall vector along y)');

  // The verdict must not depend on the unprinted oxygen parameter.
  for (const u of [0.26, 0.28, 0.3, 0.32, 0.35]) {
    const c = ALT.parseCrystal(cellOf(u)).crystal, p = AHE.prepare(c);
    check(`ahe-rucro2: u = ${u} still gives 16 ops, no Hall along [001] and a [110] Hall vector along [110]`,
      p.ops.length === 16 && AHE.hall(p, AHE.latticeDir(c.cell, [0, 0, 1])).rank === 0
      && AHE.hall(p, AHE.latticeDir(c.cell, [1, 1, 0])).rank === 1);
  }

  // Exactly one direction in the upper hemisphere forbids the effect: the c axis.
  const scan = AHE.scanSphere(pre, 24);
  check('ahe-rucro2: exactly 1 of the 1537 scanned Néel directions forbids a Hall effect', scan.length === 1537 && scan.filter((p) => p.rank === 0).length === 1 && scan[0].theta === 0);
  h.near('ahe-rucro2: 100 scanned directions pin the Hall vector to a line', scan.filter((p) => p.rank === 1).length, 100, 0.5);
  h.near('ahe-rucro2: 140 scanned directions pin it to a plane', scan.filter((p) => p.rank === 2).length, 140, 0.5);

  // The same seven lines classify as the rutile d-wave altermagnet.
  const cl = ALT.classify(cr);
  check('ahe-rucro2: the cell is a d-wave altermagnet with Δ ∝ kx·ky', cl.kind === 'altermagnet' && cl.wave === 'd' && cl.degree === 2 && cl.form === 'kxky');
  check('ahe-rucro2: the spins are swapped by the 4-fold screw with translation (1/2, 1/2, 1/2)', /^4-fold screw .*about \[0 0 1\] with translation \(1\/2, 1\/2, 1\/2\)/.test(cl.byOp.name));

  // The projection prediction for the two film orientations in the article: cos 45° = 0.70711.
  h.rel('ahe-rucro2: a [110] Hall vector projects onto a (100) film normal as cos 45°', Math.abs(AHE.latticeDir(cr.cell, [1, 1, 0])[0]), 1 / Math.SQRT2, 1e-9);
};
