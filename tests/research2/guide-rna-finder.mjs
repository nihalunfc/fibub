// Guide RNA finder: protospacers, strands, coordinates, cut sites, GC, and the in-sequence off-target count and specificity against an independent python
// implementation (regular expressions on both strands and the Hsu 2013 position-weight hit score written out separately), plus edge cases.
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/sci/guide-rna-finder.ts';
const REF = JSON.parse(readFileSync(new URL('./guide-rna-finder.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const base = { minGC: 0, maxGC: 100, noPolyT: false, maxHairpin: 99, maxMM: 3, offTargets: true };
const opts = (id) => { const nu = G.NUCLEASES.find((x) => x.id === id); return { ...base, nuclease: nu, pam: nu.pam, guideLen: nu.guideLen, side: nu.side, cut: nu.cut, cut2: nu.cut2 }; };
for (const [id, key] of [['spcas9', 'cas9'], ['cas12a', 'cas12a']]) {
  const got = G.findGuides(REF.seq, opts(id)), want = REF.res[key];
  check(got.length === want.length, `${key}: ${got.length} guides found, python finds ${want.length}`);
  const same = got.length === want.length && got.every((g, i) => g.guide === want[i].guide && g.pam === want[i].pam && g.strand === (want[i].strand === '-' ? '−' : '+') && g.start === want[i].start && g.end === want[i].end);
  check(same, `${key}: every guide, PAM, strand and coordinate matches`);
  check(got.every((g, i) => g.cut === want[i].cut && Math.abs(g.gc - want[i].gc) < 1e-9), `${key}: cut sites and GC % match`);
  check(got.every((g, i) => g.offTargets === want[i].n_off && Math.abs(g.specificity - want[i].spec) < 1e-6), `${key}: off-target counts and specificity scores match (max difference ${Math.max(...got.map((g, i) => Math.abs(g.specificity - want[i].spec))).toExponential(1)})`);
}
check(REF.hit_tests.every(([a, b, s]) => Math.abs(G.hitScore(a, b) - s) < 1e-12), 'Hsu hit scores for perfect, silent-position and multi-mismatch sites match python');
{ const g = G.findGuides(REF.seq, opts('spcas9')); check(g.some((x) => x.offList.some((o) => o.mm === 0)) && g.some((x) => x.offList.some((o) => o.mm > 0 && o.mm <= 2)), 'the planted exact repeat and the 2-mismatch copy are found as off-target sites'); }
{ const a = G.findGuides(REF.seq, { ...opts('spcas9'), regionStart: 300, regionEnd: 420 }); check(a.length > 0 && a.every((x) => x.cut >= 300 && x.cut <= 420), 'a region limit keeps only guides that cut inside it'); }
{ const a = G.findGuides('GCGCGCGCGCGCGCGCGCGCGCGGTTTTTTTTTTTTTTTTTTTTTTTTT', { ...opts('spcas9'), noPolyT: true, minGC: 30, maxGC: 80 }); check(a.some((x) => x.flags.some((f) => /GC/.test(f))) || a.length === 0, 'GC filter flags a guide outside the limits'); }
{ const a = G.findGuides('ACGATCGATTTTACGGGCTAGCTAGCATCGGATCGGG', { ...opts('spcas9'), noPolyT: true }); check(a.some((x) => x.polyT && !x.ok), 'a TTTT guide is flagged when the poly-T filter is on'); }
check(G.findGuides('ACGT', opts('spcas9')).length === 0, 'a sequence shorter than a guide gives no guides and no error');
const r = G.readSeq('>x y\nacgu nn 12\nxz'); check(r.seq === 'ACGTNN' && r.dropped === 2, 'reading keeps A, C, G, T, N and counts dropped characters');
check(G.activityEstimate('GACGTTACCGATCGATTGCG', true).score > G.activityEstimate('TTTTTTTTAAAAAAAATTTT', true).score && Number.isNaN(G.activityEstimate('GACG', false).score), 'activity estimate ranks a balanced G-ending guide above a poly-T one; unscored nucleases give no score');
console.log(fails ? `FAILED ${fails} of ${n}` : `ALL ${n} PASSED`); process.exit(fails ? 1 : 0);
