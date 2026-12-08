// Cloning designer: restriction-site and cut positions against Biopython's Bio.Restriction (all 25 enzymes, random 3 kb sequences, circular and linear),
// restriction cloning, Gibson overlaps and Golden Gate assemblies against constructs written out independently in python (cloning-designer.ref.json).
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/cloning-designer.ts';
const REF = JSON.parse(readFileSync(new URL('./cloning-designer.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const byName = (nm) => C.ALL_ENZ.find((e) => e.name === nm);
// 1. enzyme data and cut positions
check(Object.entries(REF.enzymes).every(([nm, r]) => { const e = byName(nm); return e && e.site === r.site && e.cut === r.fst5 && e.bottom - e.cut === -r.ovhg; }), 'all 25 enzymes: site, top cut and overhang length equal Biopython');
for (const circ of [true, false]) {
  let ok = 0, tot = 0;
  for (const d of REF.cuts.filter((x) => x.circular === circ)) for (const [nm, want] of Object.entries(d.cuts)) {
    const L = d.seq.length, got = [...new Set(C.findSites(d.seq, byName(nm), circ).map((s) => ((s.top % L) + L) % L + 1))].filter((p) => circ || (p > 1 && p <= L)).sort((a, b) => a - b);
    tot++; if (JSON.stringify(got) === JSON.stringify(want)) ok++;
  }
  check(ok === tot, `${circ ? 'circular' : 'linear'} cut positions: ${ok} of ${tot} enzyme-and-sequence cases equal Bio.Restriction search`);
}
// 2. restriction cloning
{ const r = REF.rc, d = C.restrictionClone({ vector: r.vector, insert: r.insert, enz1: byName('EcoRI'), enz2: byName('XhoI') });
  const rot = (s, t) => (s + s).includes(t);
  check(d.seq.length === r.construct.length && rot(d.seq, r.construct), `restriction clone: construct (${d.seq.length} bp) equals the one built in python`);
  const E = byName('EcoRI'), X = byName('XhoI'), L = d.seq.length;
  const cutsAll = [...C.findSites(d.seq, E, true), ...C.findSites(d.seq, X, true)].map((s) => ((s.top % L) + L) % L).sort((a, b) => a - b);
  const sizes = [cutsAll[1] - cutsAll[0], L - (cutsAll[1] - cutsAll[0])].sort((a, b) => a - b);
  check(JSON.stringify(sizes) === JSON.stringify(r.pieces), `double digest of the construct gives ${sizes.join(' + ')} bp, as Biopython digests the python construct`);
  check(d.oligos.length === 2 && d.oligos[0].seq.includes('GAATTC' + r.insert.slice(0, 18)) && d.oligos[1].seq.includes('CTCGAG'), 'primers carry the enzyme sites in front of the annealing parts');
  let m = ''; try { C.restrictionClone({ vector: r.vector, insert: r.insert.slice(0, 100) + 'GAATTC' + r.insert.slice(100), enz1: E, enz2: X }); } catch (e) { m = e.message; } check(/internal EcoRI/.test(m), 'an internal site in the insert gives a friendly message');
  m = ''; try { C.restrictionClone({ vector: r.vector, insert: r.insert, enz1: E, enz2: byName('KpnI') }); } catch (e) { m = e.message; } check(/does not cut the vector|cuts the vector/.test(m), 'an enzyme that does not cut once gives a friendly message');
}
// 3. Gibson
{ const g = REF.gib, d = C.gibson({ frags: g.frags.map((s, i) => ({ name: 'f' + (i + 1), seq: s })), circular: true, overlap: g.overlap });
  check(d.seq === g.seq, 'Gibson: assembled sequence is the fragments joined in order');
  check(d.junctions.map((j) => j.text).join() === g.junc.join(), 'Gibson: the three overlaps (half from each neighbour) equal the python ones');
  const f2 = d.oligos.find((o) => o.name === 'F_f2'), r1 = d.oligos.find((o) => o.name === 'R_f1');
  check(f2.seq.startsWith(g.frags[0].slice(-12)) && f2.tail === 12, 'forward primer of fragment 2 carries the last 12 bases of fragment 1 as a tail');
  const rc = (s) => s.split('').reverse().map((b) => ({ A: 'T', C: 'G', G: 'C', T: 'A' })[b]).join('');
  check(r1.seq.startsWith(rc(g.frags[1].slice(0, 12))), 'reverse primer of fragment 1 carries the reverse complement of the start of fragment 2');
  check(d.oligos.every((o) => o.tm > 55 && o.tm < 75), 'annealing parts have Tm near the 60 C target');
  let m = ''; try { C.gibson({ frags: [{ name: 'a', seq: g.frags[0] }], circular: true, overlap: 24 }); } catch (e) { m = e.message; } check(/at least two/.test(m), 'one fragment gives a friendly message');
}
// 4. Golden Gate
{ const g = REF.gg, B = byName('BsaI'), d = C.goldenGate({ parts: g.parts.map((s, i) => ({ name: 'p' + (i + 1), seq: s })), enzyme: B, vector: g.vector });
  const L = g.vector.length, bb = g.vector;
  check(d.circular && d.facts.some(([k, v]) => k === 'Overhangs in order' && v.startsWith(g.ovl) && v.endsWith(g.ovr)), `Golden Gate: first and last fusion sites come from the vector (${g.ovl} and ${g.ovr})`);
  const ovs = d.facts.find(([k]) => k === 'Overhangs in order')[1].split(' – ');
  const expect = ovs[0] + g.parts[0] + ovs[1] + g.parts[1] + ovs[2] + g.parts[2] + ovs[3];
  check(d.seq.startsWith(expect), 'assembled sequence is overhang, part, overhang, part ... in order');
  const backbone = d.seq.slice(expect.length);
  check(backbone.length === 1500 && (g.vector.slice(0, 700) + g.vector.slice(g.vector.length - 800)).length === 1500 && (backbone + backbone).includes(g.vector.slice(g.vector.length - 800) + g.vector.slice(0, 700)), 'backbone equals the vector minus the dropout, 1500 bp');
  check(C.findSites(d.seq, B, true).length === 0, 'finished construct has no BsaI sites');
  check(new Set(ovs).size === 4 && ovs.every((o) => o.length === 4), 'four distinct 4-base fusion sites');
  check(d.oligos.length === 6 && d.oligos[0].seq.startsWith('TATATA' + 'GGTCTC' + 'A' + g.ovl), 'first forward primer = spare bases + BsaI + 1 spacer + vector overhang + annealing part');
  let m = ''; try { C.goldenGate({ parts: [{ name: 'x', seq: g.parts[0].slice(0, 60) + 'GGTCTC' + g.parts[0].slice(66) }], enzyme: B }); } catch (e) { m = e.message; } check(/internal BsaI/.test(m), 'an internal BsaI site in a part gives a friendly message');
  const noVec = C.goldenGate({ parts: g.parts.map((s, i) => ({ name: 'p' + (i + 1), seq: s })), enzyme: B });
  check(!noVec.circular && noVec.facts[2][1].split(' – ').length === 4, 'without a vector the outer overhangs are chosen too');
}
console.log(fails ? `FAILED ${fails} of ${n}` : `ALL ${n} PASSED`); process.exit(fails ? 1 : 0);
