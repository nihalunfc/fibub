// #987 gene network viewer: SIF and GraphML reading, degrees, components, feed-forward loops and feedback pairs,
// checked against NetworkX 3 (read from the same edges, write_graphml, DiGraphMatcher monomorphisms) on made-up networks.
import { parseSIF, parseGraphML, readNetwork, degrees, components, ffls, mutual, summary, forceLayout, circleLayout, signOf, rng } from '../../src/lib/sci/sbnet.ts';
const O = {"nodes": ["MasterA", "TF1", "TF2", "GeneX", "GeneY", "GeneZ", "TF3", "GeneW", "TF4", "TF5", "GeneV", "Sensor", "Orphan"], "deg": {"MasterA": [1, 5], "TF1": [1, 2], "TF2": [1, 2], "GeneX": [2, 0], "GeneY": [3, 1], "GeneZ": [2, 0], "TF3": [2, 2], "GeneW": [1, 0], "TF4": [2, 2], "TF5": [1, 2], "GeneV": [1, 0], "Sensor": [0, 1], "Orphan": [0, 0]}, "edges": 17, "density": 0.10897435897435898, "wcc": [9, 3, 1], "ffl": [["MasterA", "TF1", "GeneX", [1, 1, 1]], ["MasterA", "TF1", "GeneY", [1, 1, 1]], ["MasterA", "TF2", "GeneY", [1, -1, 1]], ["MasterA", "TF2", "GeneZ", [1, 1, -1]]], "mutual": [["TF4", "TF5"]], "selfloops": ["TF3", "TF4"], "graphml": "<?xml version='1.0' encoding='utf-8'?>\n<graphml xmlns=\"http://graphml.graphdrawing.org/xmlns\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://graphml.graphdrawing.org/xmlns http://graphml.graphdrawing.org/xmlns/1.0/graphml.xsd\">\n  <key id=\"d0\" for=\"edge\" attr.name=\"interaction\" attr.type=\"string\" />\n  <graph edgedefault=\"directed\">\n    <node id=\"MasterA\" />\n    <node id=\"TF1\" />\n    <node id=\"TF2\" />\n    <node id=\"GeneX\" />\n    <node id=\"GeneY\" />\n    <node id=\"GeneZ\" />\n    <node id=\"TF3\" />\n    <node id=\"GeneW\" />\n    <node id=\"TF4\" />\n    <node id=\"TF5\" />\n    <node id=\"GeneV\" />\n    <node id=\"Sensor\" />\n    <node id=\"Orphan\" />\n    <edge source=\"MasterA\" target=\"TF1\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"MasterA\" target=\"TF2\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"MasterA\" target=\"GeneX\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"MasterA\" target=\"GeneY\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"MasterA\" target=\"GeneZ\">\n      <data key=\"d0\">represses</data>\n    </edge>\n    <edge source=\"TF1\" target=\"GeneX\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"TF1\" target=\"GeneY\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"TF2\" target=\"GeneY\">\n      <data key=\"d0\">represses</data>\n    </edge>\n    <edge source=\"TF2\" target=\"GeneZ\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"GeneY\" target=\"TF3\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"TF3\" target=\"TF3\">\n      <data key=\"d0\">represses</data>\n    </edge>\n    <edge source=\"TF3\" target=\"GeneW\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"TF4\" target=\"TF4\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"TF4\" target=\"TF5\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"TF5\" target=\"TF4\">\n      <data key=\"d0\">represses</data>\n    </edge>\n    <edge source=\"TF5\" target=\"GeneV\">\n      <data key=\"d0\">activates</data>\n    </edge>\n    <edge source=\"Sensor\" target=\"MasterA\">\n      <data key=\"d0\">activates</data>\n    </edge>\n  </graph>\n</graphml>\n", "sif": "# A made-up regulatory network\nMasterA activates TF1 TF2 GeneX GeneY\nTF1 activates GeneX GeneY\nTF2 represses GeneY\nTF2 activates GeneZ\nMasterA represses GeneZ\nGeneY activates TF3\nTF3 represses TF3\nTF3 activates GeneW\nTF4 activates TF4 TF5\nTF5 represses TF4\nTF5 activates GeneV\nSensor activates MasterA\nOrphan", "rnd": {"sif": "g0\ng1\ng2\ng3\ng4\ng5\ng6\ng7\ng8\ng9\ng10\ng11\ng12\ng13\ng14\ng15\ng16\ng17\ng18\ng19\ng20\ng21\ng22\ng23\ng24\ng25\ng26\ng27\ng28\ng29\ng30\ng31\ng32\ng33\ng34\ng35\ng36\ng37\ng38\ng39\ng20\trepresses\tg9\ng3\tbinds\tg4\ng6\tbinds\tg23\ng3\tactivates\tg32\ng2\trepresses\tg5\ng26\tactivates\tg4\ng5\trepresses\tg35\ng3\tactivates\tg36\ng14\tactivates\tg37\ng36\trepresses\tg37\ng3\tactivates\tg14\ng35\trepresses\tg8\ng26\tbinds\tg9\ng7\trepresses\tg36\ng35\tactivates\tg11\ng37\tbinds\tg36\ng12\tactivates\tg23\ng35\tbinds\tg4\ng3\tactivates\tg39\ng31\trepresses\tg34\ng20\tbinds\tg29\ng29\trepresses\tg23\ng15\tbinds\tg11\ng15\tbinds\tg5\ng19\trepresses\tg33\ng21\trepresses\tg28\ng38\tactivates\tg4\ng32\tactivates\tg26\ng21\trepresses\tg9\ng26\tbinds\tg2\ng4\tbinds\tg35\ng20\tbinds\tg21\ng22\trepresses\tg38\ng37\tactivates\tg29\ng5\trepresses\tg17\ng4\tbinds\tg3\ng19\tbinds\tg36\ng28\tbinds\tg18\ng24\tactivates\tg22\ng29\tactivates\tg22\ng39\trepresses\tg7\ng3\trepresses\tg13\ng8\trepresses\tg15\ng25\tactivates\tg31\ng10\trepresses\tg28\ng35\tactivates\tg17\ng27\trepresses\tg35\ng26\tbinds\tg22\ng24\tactivates\tg14\ng5\tactivates\tg11\ng14\tactivates\tg14\ng31\tactivates\tg37\ng16\tactivates\tg18\ng9\tbinds\tg26\ng23\tbinds\tg39\ng20\tbinds\tg8\ng32\tbinds\tg39\ng3\tbinds\tg29\ng35\trepresses\tg25\ng25\tactivates\tg25\ng30\tactivates\tg25\ng12\tactivates\tg4\ng28\tactivates\tg10\ng21\tactivates\tg38\ng6\tbinds\tg0\ng9\tactivates\tg34\ng1\tactivates\tg4\ng39\tactivates\tg24\ng16\tbinds\tg22\ng23\tactivates\tg30\ng7\trepresses\tg31\ng30\trepresses\tg30\ng5\tactivates\tg9\ng21\trepresses\tg16\ng10\tactivates\tg33\ng13\trepresses\tg33\ng1\trepresses\tg33\ng5\tbinds\tg16\ng23\trepresses\tg10\ng14\tbinds\tg34\ng32\tbinds\tg21\ng14\tactivates\tg39\ng15\tbinds\tg25\ng14\tbinds\tg12\ng31\tbinds\tg22\ng1\trepresses\tg1\ng30\tactivates\tg16\ng38\trepresses\tg22\ng22\tactivates\tg23\ng14\tactivates\tg6\ng30\trepresses\tg12\ng13\tbinds\tg30\ng39\trepresses\tg0\ng22\tbinds\tg5\ng7\tbinds\tg24\ng12\tactivates\tg30\ng27\tactivates\tg21\ng25\trepresses\tg29\ng5\tactivates\tg10\ng8\tactivates\tg1\ng9\tbinds\tg39\ng30\tactivates\tg22\ng35\tactivates\tg35\ng1\tbinds\tg0\ng6\tbinds\tg33\ng8\tactivates\tg27\ng13\trepresses\tg1\ng13\tbinds\tg18\ng15\trepresses\tg37\ng16\trepresses\tg34\ng8\tbinds\tg3\ng22\tbinds\tg29\ng37\trepresses\tg33\ng32\tbinds\tg8\ng9\tbinds\tg33\ng1\tactivates\tg28\ng38\tactivates\tg0\ng11\trepresses\tg9\ng35\trepresses\tg3\ng33\tbinds\tg33\ng30\tbinds\tg6\ng3\tactivates\tg15\ng17\tactivates\tg2\ng32\tbinds\tg28\ng28\tbinds\tg20\ng32\tbinds\tg38\ng12\trepresses\tg17\ng32\trepresses\tg34\ng32\tbinds\tg15\ng33\tbinds\tg16", "ffl": 22, "coh": 3, "inc": 4, "uns": 15, "wcc": 1, "mutual": 8, "density": 0.08333333333333333, "maxin": 8, "maxout": 8, "self": 6}, "cy": "<?xml version='1.0' encoding='utf-8'?>\n<graphml xmlns=\"http://graphml.graphdrawing.org/xmlns\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://graphml.graphdrawing.org/xmlns http://graphml.graphdrawing.org/xmlns/1.0/graphml.xsd\">\n  <key id=\"d1\" for=\"edge\" attr.name=\"sign\" attr.type=\"string\" />\n  <key id=\"d0\" for=\"node\" attr.name=\"name\" attr.type=\"string\" />\n  <graph edgedefault=\"directed\">\n    <node id=\"n0\">\n      <data key=\"d0\">A</data>\n    </node>\n    <node id=\"n1\">\n      <data key=\"d0\">B</data>\n    </node>\n    <node id=\"n2\">\n      <data key=\"d0\">C</data>\n    </node>\n    <edge source=\"n0\" target=\"n1\">\n      <data key=\"d1\">+</data>\n    </edge>\n    <edge source=\"n0\" target=\"n2\">\n      <data key=\"d1\">+</data>\n    </edge>\n    <edge source=\"n1\" target=\"n2\">\n      <data key=\"d1\">-</data>\n    </edge>\n  </graph>\n</graphml>\n"};
export default async (check, h) => {
  const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  const a = parseSIF(O.sif), b = readNetwork(O.graphml);
  check('network: SIF reads 13 genes, 17 edges in NetworkX order', a.nodes.join() === O.nodes.join() && a.edges.length === O.edges);
  check('network: GraphML from NetworkX gives the same genes, edges and signs', b.nodes.join() === O.nodes.join() && b.edges.map((e) => e.s + '>' + e.t + e.sign).sort().join() === a.edges.map((e) => e.s + '>' + e.t + e.sign).sort().join());
  check('network: in- and out-degree of every gene = NetworkX', degrees(a).every((d) => d.inD === O.deg[d.node][0] && d.outD === O.deg[d.node][1]));
  check('network: weak components 9, 3, 1 (NetworkX)', components(a).map((c) => c.length).join() === O.wcc.join());
  const f = ffls(a);
  check('network: 4 feed-forward loops with their signs = DiGraphMatcher', f.map((x) => [x.x, x.y, x.z, x.signs]).sort().map((x) => JSON.stringify(x)).join() === O.ffl.map((x) => JSON.stringify(x)).join());
  check('network: FFL classes 2 C1, 1 I1, 1 other incoherent', f.filter((x) => x.type === 'C1').length === 2 && f.filter((x) => x.type === 'I1').length === 1 && f.filter((x) => x.kind === 'incoherent').length === 2);
  check('network: TF4 and TF5 regulate each other (negative feedback)', JSON.stringify(mutual(a).map((m) => [m.a, m.b])) === JSON.stringify(O.mutual) && mutual(a)[0].kind === 'negative');
  const s = summary(a);
  check('network: density = NetworkX, self-loops TF3 (−) and TF4 (+)', near(s.density, O.density, 1e-12) && s.selfNeg === 1 && s.selfPos === 1 && s.isolated === 1 && s.activation === 13 && s.repression === 4);
  const R = O.rnd, r = parseSIF(R.sif), fr = ffls(r), sr = summary(r), dr = degrees(r);
  check(`random 40-gene net: ${R.ffl} FFLs (${R.coh} coherent, ${R.inc} incoherent, ${R.uns} unsigned) = NetworkX`, fr.length === R.ffl && fr.filter((x) => x.kind === 'coherent').length === R.coh && fr.filter((x) => x.kind === 'incoherent').length === R.inc);
  check(`random net: ${R.mutual} feedback pairs, ${R.self} self-loops, density, max degrees = NetworkX`, mutual(r).length === R.mutual && sr.selfPos + sr.selfNeg + sr.selfUnsigned === R.self && near(sr.density, R.density, 1e-12) && Math.max(...dr.map((d) => d.inD)) === R.maxin && Math.max(...dr.map((d) => d.outD)) === R.maxout && sr.components === R.wcc);
  const c = parseGraphML(O.cy);
  check('GraphML: node names from a data key, signs + and −', c.nodes.join() === 'A,B,C' && c.edges.map((e) => e.s + e.t + e.sign).join() === 'AB1,AC1,BC-1' && ffls(c)[0].type === 'I1');
  check('signs: words', signOf('inhibits') === -1 && signOf('Activation') === 1 && signOf('pp') === 0 && signOf('-|') === -1);
  check('SIF: duplicates dropped and counted', parseSIF('A activates B\nA represses B').duplicates === 1);
  for (const [t, re] of [['A B', /source interaction target/], ['', /no interactions/], ['<graphml><edge target="x"/></graphml>', /no source/], ['<graphml></graphml>', /no nodes/]])
    check(`network: bad input message ${re}`, (() => { try { readNetwork(t); return false; } catch (e) { return re.test(e.message); } })());
  const L1 = forceLayout(a, 3), L2 = forceLayout(a, 3);
  check('layout: same seed, same picture; all inside the unit square', JSON.stringify(L1) === JSON.stringify(L2) && L1.every(([x, y]) => x >= 0 && x <= 1 && y >= 0 && y <= 1));
  check('layout: linked genes sit closer than unlinked ones on average', (() => {
    const i = new Map(a.nodes.map((n, k) => [n, k])), d = (p, q) => Math.hypot(L1[p][0] - L1[q][0], L1[p][1] - L1[q][1]);
    const linked = new Set(a.edges.map((e) => i.get(e.s) + ',' + i.get(e.t)));
    let sl = 0, nl = 0, su = 0, nu = 0;
    for (let p = 0; p < a.nodes.length; p++) for (let q = p + 1; q < a.nodes.length; q++) { if (linked.has(p + ',' + q) || linked.has(q + ',' + p)) { sl += d(p, q); nl++; } else { su += d(p, q); nu++; } }
    return sl / nl < 0.6 * (su / nu);
  })());
  check('layout: circle', (() => { const L = circleLayout(a); return near(L[0][0], 0.5, 1e-12) && near(L[0][1], 0, 1e-12); })());

  // --- New with the article src/blog/discoveries/epigenetic-feed-forward-loop-census-breast-cancer.md (2026-12-08):
  // the feed-forward loop census of Okano et al. (2025), Cells 14: 1235, audited against its own pair counts.
  // A composite loop (TF and miRNA regulating each other, both regulating a gene) is TWO feed-forward loops under the
  // standard definition, one with each regulator on top -- and the two readings need not share a coherence class.
  const cmp = parseSIF(['TF1\tactivates\tmiR1', 'miR1\trepresses\tTF1', 'TF1\tactivates\tG1', 'miR1\trepresses\tG1'].join('\n'));
  const cf = ffls(cmp);
  h.near('sbnet: a composite loop counts as two feed-forward loops', cf.length, 2, 0);
  check('sbnet: one composite reading has the TF on top and one the miRNA', cf.some((x) => x.x === 'TF1' && x.y === 'miR1') && cf.some((x) => x.x === 'miR1' && x.y === 'TF1'));
  h.near('sbnet: the composite pair is one mutual pair', mutual(cmp).length, 1, 0);
  check('sbnet: TF activating and miRNA repressing is a negative two-gene loop', mutual(cmp)[0].kind === 'negative');
  check('sbnet: the two readings of this composite loop split 1 coherent / 1 incoherent', cf.filter((x) => x.kind === 'coherent').length === 1 && cf.filter((x) => x.kind === 'incoherent').length === 1);
  check('sbnet: the TF-on-top reading is the incoherent one (+, −, + against +)', cf.find((x) => x.x === 'TF1').kind === 'incoherent');

  // The one loop the Cells paper specifies fully: AR represses miR-137, miR-137 represses SKI, AR activates SKI.
  const NAMED = ['AR\trepresses\tmiR-137', 'AR\tactivates\tSKI', 'miR-137\trepresses\tSKI', 'TEAD4\tactivates\tmiR-3662',
    'miR-3662\trepresses\tPRDM5', 'miR-4434\trepresses\tASF1A', 'EBF1\tregulates\tASF1A', 'miR-429\trepresses\tERG'].join('\n');
  const nnet = parseSIF(NAMED), ns = summary(nnet), NF = ffls(nnet);
  h.near('sbnet: the named-loop network has 11 genes', ns.nodes, 11, 0);
  h.near('sbnet: the named-loop network has 8 links', ns.edges, 8, 0);
  h.near('sbnet: 2 activating links', ns.activation, 2, 0);
  h.near('sbnet: 5 repressing links', ns.repression, 5, 0);
  h.near('sbnet: 1 unsigned link (the word "regulates")', ns.unsigned, 1, 0);
  h.near('sbnet: 4 connected parts', components(nnet).length, 4, 0);
  h.near('sbnet: exactly one feed-forward loop among the seven named triples', NF.length, 1, 0);
  check('sbnet: that loop is AR, miR-137, SKI', NF[0].x === 'AR' && NF[0].y === 'miR-137' && NF[0].z === 'SKI');
  check('sbnet: repression x repression against activation is coherent', NF[0].kind === 'coherent' && NF[0].signs.join() === '-1,-1,1');
  check('sbnet: it is neither of the two named types C1 nor I1', NF[0].type === '');
  const flipped = ffls(parseSIF(NAMED.replace('AR\tactivates\tSKI', 'AR\trepresses\tSKI')));
  check('sbnet: flipping only the direct sign makes the same loop incoherent', flipped.length === 1 && flipped[0].kind === 'incoherent');
  // Adding the link the paper leaves unsigned completes a second loop, and it is coherent.
  const plus = ffls(parseSIF(NAMED + '\nTEAD4\trepresses\tPRDM5'));
  check('sbnet: naming the TEAD4 to PRDM5 sign completes a second, coherent loop', plus.length === 2 && plus.every((x) => x.kind === 'coherent'));

  // Closed form for random wiring: expected loops = E_top x E_TFgene x E_miRgene / (N_TF x N_miR x N_gene).
  // The Cells paper's own hypomethylated budget: 127 TF->miRNA, 637 TF->gene, 199 miRNA->gene; 25 TFs, 69 miRNAs, 99 genes.
  const wire = (nTF, nM, nG, TM, TG, MG, seed) => {
    const rr = rng(seed), lines = [], used = new Set();
    const pick = (ap, an, bp, bn, k, word) => { let c = 0; while (c < k) { const x = ap + (1 + Math.floor(rr() * an)), y = bp + (1 + Math.floor(rr() * bn)), key = x + '>' + y; if (used.has(key)) continue; used.add(key); lines.push(`${x}\t${word}\t${y}`); c++; } };
    pick('TF', nTF, 'miR', nM, TM, 'activates'); pick('TF', nTF, 'G', nG, TG, 'activates'); pick('miR', nM, 'G', nG, MG, 'represses');
    return parseSIF(lines.join('\n'));
  };
  const rnet = wire(25, 69, 99, 127, 637, 199, 20261208);
  h.near('sbnet: the random network holds all 963 links', rnet.edges.length, 963, 0);
  const tfTop = ffls(rnet).filter((x) => x.x.startsWith('TF') && x.y.startsWith('miR')).length;
  const expect = (127 * 637 * 199) / (25 * 69 * 99);
  check(`sbnet: random-wiring loop count ${tfTop} within 30 % of the closed form ${expect.toFixed(1)}`, Math.abs(tfTop - expect) < 0.3 * expect);
  const key = new Map(rnet.edges.map((e) => [e.s + '>' + e.t, e.sign]));
  check('sbnet: every reported loop really has all three of its links', ffls(rnet).every((x) => key.has(x.x + '>' + x.y) && key.has(x.y + '>' + x.z) && key.has(x.x + '>' + x.z)));
  check('sbnet: no reported loop repeats a node', ffls(rnet).every((x) => x.x !== x.y && x.y !== x.z && x.x !== x.z));
  const dr2 = degrees(rnet);
  h.near('sbnet: out-degrees sum to the link count', dr2.reduce((t, x) => t + x.outD, 0), 963, 0);
  h.near('sbnet: in-degrees sum to the link count', dr2.reduce((t, x) => t + x.inD, 0), 963, 0);
  h.near('sbnet: activating plus repressing out-links sum to the link count', dr2.reduce((t, x) => t + x.act + x.rep, 0), 963, 0);
};
