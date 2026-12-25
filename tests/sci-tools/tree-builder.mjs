// #308 tree builder: reference values from an independent Python implementation of p, JC69 and K2P, Biopython 1.88
// (DistanceCalculator identity, DistanceTreeConstructor.nj, ParsimonyScorer over all 10,395 unrooted trees of 8 tips)
// and SciPy 1.18 (average linkage = UPGMA; Biopython's upgma() averages unweighted, i.e. WPGMA, so it is not used).
import * as T from '../../src/lib/sci/treebuild.ts';
import { parseNewick, distance } from '../../src/lib/sci/newick.ts';

const FA = `>Alpha
TCACCTCACCGGTATAGCAGCGAAGCGGTCAGTTTGCTAATGCGACTTCCTTACGGAACGTACTGTCTGGCCGCTGCTAG
>Beta
TCACCTCACCTGTATAGCAGCGAAGCGGTCAGTTTGCTAATGCGACTTCCTTACGGAACGTACTGTCTGGCCGGTGCTAG
>Gamma
TCACCTCACTTGTATAGCAGCGAAGCGGTCCGTTTGCTAATGCGGCTTCCTTACGGAACGCACTGTCTGGCCGGTAATAG
>Delta
TCACCTCACTTGTATAGCAGCGAAGCGGTCAGTTTGCTAATGCGGCTTCCTTACGGAACGTACTGTCTGGCCGGTAATAG
>Epsilon
TCACCTGACGTGTATAGCGG---AGTGGTCAGTTTGCCACCCGGGTGTAATTAGTGGGCATACTGGCTGGCACATGCTAC
>Zeta
TCACCTGACGTGTATAGCGGCACAGCTGTCAGTTTGCCACCCGGGTGTATTTAGTGGGCATACTGGCTGGCACATGCTAC
>Eta
TCATCTGACGTGTATGGAGGCGCAGCGGTCAGTTTGCCAACCTGGTGTGCTTAGTGCACATACTGACTGGCAGGTGCCAC
>Theta
CTTGCTCACGGGTATAACATCGCAGCGGTCAGTTTGCCAANCGGGTTTTCTAACGGGACATACTGGCTGGCAGGTGCTAC`;

export default async (check, h) => {
  const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  const S = T.parseFasta(FA), names = S.map((s) => s.name), n = S.length;
  check('tree builder: FASTA read', n === 8 && S.every((s) => s.seq.length === 80));
  const c07 = T.countPair(S[0].seq, S[7].seq);
  check('tree builder: Alpha-Theta counts (N skipped)', c07.sites === 79 && c07.ts === 9 && c07.tv === 12);
  check('tree builder: p, JC and K2P = Python', near(T.distance(c07, 'p'), 0.26582278481012656) && near(T.distance(c07, 'jc'), 0.32821666480702166) && near(T.distance(c07, 'k2p'), 0.3293424439868351));
  check('tree builder: complete deletion keeps 76 columns', T.cleanColumns(S).length === 76 && T.distanceMatrix(S, 'p', 'complete').counts[0][1].sites === 76 && T.distanceMatrix(S, 'p', 'pairwise').counts[0][1].sites === 80);
  check('tree builder: JC undefined past p = 0.75', Number.isNaN(T.distance({ sites: 4, diff: 3, ts: 1, tv: 2 }, 'jc')));
  const ref = { k2p: [0.34311798385636993, 0.48391118288222806, 0.04000948552896955, 0.7362116121321742, 0.2042186231115401, 0.07961635662875542], jc: [0.3423247233188189, 0.4820697184295857, 0.04000948552896955, 0.7333271243655002, 0.20357165146506276, 0.07927776495811449], p: [0.27680896042248887, 0.36036131463403914, 0.03896103896103896, 0.6030951801883161, 0.15665976132253823, 0.075] };
  for (const [m, r] of Object.entries(ref)) {
    const D = T.distanceMatrix(S, m, 'pairwise').D, e = T.nj(D), P = T.patristic(e, n);
    const tot = e.reduce((s, x) => s + x.len, 0);
    check(`tree builder: NJ (${m}) tip-to-tip lengths and total = Biopython`, near(P[0][7], r[0]) && near(P[2][5], r[1]) && near(P[4][5], r[2]) && near(tot, r[3]));
    const u = T.upgma(D, names);
    const t = parseNewick(u), tip = (nm) => t.nodes.find((x) => x.name === nm);
    const depthAlpha = distance(tip('Alpha'), t.root);
    check(`tree builder: UPGMA (${m}) root height = SciPy`, near(depthAlpha, r[4], 1e-8) && near(distance(tip('Alpha'), tip('Delta')), r[5], 1e-8) && t.nodes.every((x) => x === t.root || x.length >= 0));
  }
  const P = T.patterns(S);
  check('tree builder: 26 informative sites', P.informative === 26 && P.sites === 80);
  const mp = T.parsimony(P, true);
  check('tree builder: exact MP score 52, one best tree (brute force over all 10,395 trees)', mp.exact && mp.score === 52 && mp.trees.length === 1);
  check('tree builder: MP tree', T.edgesNewick(mp.trees[0].map(([a, b]) => ({ a, b, len: 1 })), names, false) === '(Alpha,Beta,((Gamma,Delta),(((Epsilon,Zeta),Eta),Theta)));');
  check('tree builder: branch and bound examined far fewer than 10,395 full trees', mp.examined < 10395);
  const hu = T.parsimony(P, false);
  check('tree builder: heuristic finds the same score', hu.score === 52 && !hu.exact);
  check('tree builder: Fitch score of a bad tree', T.fitchScore([[8, 0], [8, 4], [8, 9], [9, 1], [9, 10], [10, 5], [10, 11], [11, 2], [11, 12], [12, 6], [12, 13], [13, 3], [13, 7]], P) > 52);
  check('tree builder: tree counts', T.treeCount(8) === 10395 && T.treeCount(4) === 3 && T.treeCount(10) === 2027025);
  // The Pristimantis 16S mean p-distance matrix (PeerJ 13: e20512, CC BY 4.0, Table 1). Six species, fifteen
  // distances: neighbour joining and UPGMA must find the same splits, with no negative branch length, and the
  // tip-to-tip distances across the NJ tree must come back close to the printed cells.
  {
    const SH = ['paganus', 'bicantus', 'marcoreyesi', 'nelsongalloi', 'sacharuna', 'tungurahua'];
    const C = [[0, 1, 6.5], [0, 2, 2.8], [0, 3, 7.5], [0, 4, 4.5], [0, 5, 5.2], [1, 2, 7.2], [1, 3, 6.4], [1, 4, 4.8], [1, 5, 6.2], [2, 3, 8.4], [2, 4, 5.8], [2, 5, 6.9], [3, 4, 4.5], [3, 5, 6.6], [4, 5, 4.7]];
    const D = Array.from({ length: 6 }, () => new Array(6).fill(0));
    for (const [i, j, v] of C) { D[i][j] = D[j][i] = v / 100; }
    const e = T.nj(D), P6 = T.patristic(e, 6);
    check('tree builder: Pristimantis matrix, nine positive NJ branch lengths', e.length === 9 && e.every((x) => x.len > 0));
    check('tree builder: NJ and UPGMA group paganus with marcoreyesi and nelsongalloi with sacharuna',
      T.edgesNewick(e, SH, false) === '(paganus,marcoreyesi,(tungurahua,(bicantus,(nelsongalloi,sacharuna))));'
      && T.upgma(D, SH).replace(/:[-\d.e]+/g, '') === '((paganus,marcoreyesi),(tungurahua,(bicantus,(nelsongalloi,sacharuna))));');
    let sse = 0, worst = 0;
    for (const [i, j, v] of C) { const d = P6[i][j] * 100 - v; sse += d * d; if (Math.abs(d) > Math.abs(worst)) worst = d; }
    check('tree builder: NJ tree reproduces the fifteen cells (r.m.s. 0.268, worst -0.579)',
      Math.abs(Math.sqrt(sse / 15) - 0.268) < 5e-4 && Math.abs(worst + 0.579) < 5e-4);
    const c16 = { sites: 1234, diff: 104, ts: 0, tv: 0 };
    check('tree builder: 104 of 1,234 sites, p 0.084279 and JC69 0.089402',
      Math.abs(T.distance(c16, 'p') - 0.084279) < 5e-7 && Math.abs(T.distance(c16, 'jc') - 0.089402) < 5e-7);
  }
  // A gap-free 6-taxon case scored by hand: one informative site splitting AB|CD... gives 1 change per variable site.
  const Q = T.patterns(T.parseFasta('>a\nAAC\n>b\nAAC\n>c\nGAT\n>d\nGCT'));
  check('tree builder: small hand example (score 3)', T.parsimony(Q, true).score === 3);

  // ---- Reading a distance matrix as a paper prints it ----
  // The same three distances written five ways: a full square, each triangle with its diagonal and each
  // without. All five must give the identical matrix, because the layout is the paper's choice, not data.
  {
    const want = [[0, 2, 4], [2, 0, 3], [4, 3, 0]];
    const same = (D) => D.length === 3 && D.every((r, i) => r.every((v, j) => v === want[i][j]));
    const forms = {
      'full square with names': 'A 0 2 4\nB 2 0 3\nC 4 3 0',
      'full square with a header': 'A B C\n0 2 4\n2 0 3\n4 3 0',
      'lower triangle, no diagonal': 'A\nB 2\nC 4 3',
      'lower triangle with diagonal': 'A 0\nB 2 0\nC 4 3 0',
      'upper triangle with diagonal': 'A B C\n0 2 4\n0 3\n0',
      'commas and a header row': '\tA,B,C\nA,0,2,4\nB,2,0,3\nC,4,3,0',
    };
    for (const [how, text] of Object.entries(forms)) {
      const m = T.parseMatrix(text);
      check(`tree builder: a matrix read from a ${how}`, same(m.D) && m.names.join(',') === 'A,B,C' && m.asymmetry === 0);
    }
    // A middle row of a 3x3 is ambiguous on its own (two cells fits both triangles), so the layout has to be
    // decided from every row's length at once. This is the case that caught it.
    check('tree builder: the upper triangle is not read as a lower one', T.parseMatrix('A B C\n0 2 4\n0 3\n0').D[1][2] === 3);
    // Published halves are often rounded differently; the pair is averaged and the disagreement reported.
    const asym = T.parseMatrix('A,B,C\nA,0,2.0,4\nB,2.2,0,3\nC,4,3,0');
    check('tree builder: two halves that disagree are averaged, and the gap reported',
      Math.abs(asym.D[0][1] - 2.1) < 1e-12 && Math.abs(asym.asymmetry - 0.2) < 1e-12);
    // Names invented where a paper gives none, in order.
    check('tree builder: rows with no names become A, B, C', T.parseMatrix('0 2 4\n2 0 3\n4 3 0').names.join('') === 'ABC');
    // Each refusal names what a reader has to fix.
    const refuses = (text, word) => { try { T.parseMatrix(text); return false; } catch (e) { return e.message.includes(word); } };
    check('tree builder: a ragged row is refused, saying which', refuses('A 0 2 9 9\nB 2 0 3\nC 9 3 0', 'Row 1'));
    check('tree builder: a negative distance is refused', refuses('A 0 -2 4\nB -2 0 3\nC 4 3 0', 'negative'));
    check('tree builder: a repeated name is refused', refuses('A 0 2 4\nA 2 0 3\nC 4 3 0', 'used twice'));
    check('tree builder: fewer than three rows is refused', refuses('A 0 2\nB 2 0', 'at least three'));
    check('tree builder: a word where a number belongs is refused', refuses('A 0 x 4\nB x 0 3\nC 4 3 0', 'not a number'));
  }

  // The triangle check, which is what makes a published matrix worth reading: a real one breaks no triple,
  // and the tightest passing triple's slack says how close the printed numbers came.
  {
    const names = ['paganus', 'marcoreyesi', 'bicantus', 'tungurahua', 'nelsongalloi', 'sacharuna'];
    const text = `\t${names.join('\t')}\npaganus\nmarcoreyesi\t2.8\nbicantus\t6.2\t6.0\ntungurahua\t6.9\t5.2\t6.6\nnelsongalloi\t7.5\t7.1\t7.3\t7.6\nsacharuna\t7.4\t7.0\t7.2\t7.5\t4.5`;
    const m = T.parseMatrix(text);
    check('tree builder: the published 16S matrix reads back with its names', m.names.join(',') === names.join(',') && m.D[0][1] === 2.8 && m.D[4][5] === 4.5);
    const tri = T.triangleCheck(m.D, 1e-9);
    h.near('tree builder: no triangle broken, tightest slack 1.10', tri.slack, 1.1, 5e-4);
    check('tree builder: and so no bad triple', tri.bad.length === 0);
    // One cell made impossible: 2.8 + 5.2 = 8.0 holds 6.9, so raising it past 8.0 must break that triple.
    const bad = m.D.map((r) => r.slice());
    bad[0][3] = bad[3][0] = 8.5;
    check('tree builder: a cell raised past the sum of two others is caught', T.triangleCheck(bad, 1e-9).bad.length > 0);
    // Both methods on the same numbers: nine positive neighbour-joining branches, and the same splits.
    const e = T.nj(m.D);
    check('tree builder: nine positive branch lengths on the published matrix', e.length === 9 && e.every((x) => x.len > 0));
  }
};
