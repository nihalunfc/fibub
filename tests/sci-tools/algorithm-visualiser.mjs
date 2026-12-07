// #573 algorithm visualiser: sorted output, step counts, search results and DP tables.
// Reference numbers below were produced by independent Python implementations (python 3, scratch script
// algo_ref.py: the same counting rules, written separately; every output also checked against sorted()),
// LCS and edit distance by a separate Python DP, and the knapsack optimum by scipy.optimize.milp (an
// integer linear program, a different method from the DP table). Classic textbook cases are included:
// CLRS LCS("ABCBDAB", "BDCABA") = 4 "BCBA", kitten to sitting = 3.
import * as A from '../../src/lib/sci/algoviz.ts';

const CASES = [{"a":[712],"bubble":[0,0,0],"insertion":[0,0,0],"selection":[0,0,0],"merge":[0,0,0],"quick":[0,0,0],"heap":[0,0,0],"counting":[0,0,1],"radix":[0,0,3],"t":1000,"lin":[-1,1],"bin":[-1,1]},{"a":[28],"bubble":[0,0,0],"insertion":[0,0,0],"selection":[0,0,0],"merge":[0,0,0],"quick":[0,0,0],"heap":[0,0,0],"counting":[0,0,1],"radix":[0,0,2],"t":28,"lin":[0,1],"bin":[0,1]},{"a":[50],"bubble":[0,0,0],"insertion":[0,0,0],"selection":[0,0,0],"merge":[0,0,0],"quick":[0,0,0],"heap":[0,0,0],"counting":[0,0,1],"radix":[0,0,2],"t":1000,"lin":[-1,1],"bin":[-1,1]},{"a":[7],"bubble":[0,0,0],"insertion":[0,0,0],"selection":[0,0,0],"merge":[0,0,0],"quick":[0,0,0],"heap":[0,0,0],"counting":[0,0,1],"radix":[0,0,1],"t":7,"lin":[0,1],"bin":[0,1]},{"a":[723,483],"bubble":[1,1,0],"insertion":[1,1,0],"selection":[1,1,0],"merge":[1,0,2],"quick":[1,1,0],"heap":[1,1,0],"counting":[0,0,2],"radix":[0,0,6],"t":483,"lin":[1,2],"bin":[0,1]},{"a":[49,92],"bubble":[1,0,0],"insertion":[1,0,0],"selection":[1,0,0],"merge":[1,0,2],"quick":[1,0,0],"heap":[1,2,0],"counting":[0,0,2],"radix":[0,0,4],"t":92,"lin":[1,2],"bin":[1,2]},{"a":[60,47],"bubble":[1,1,0],"insertion":[1,1,0],"selection":[1,1,0],"merge":[1,0,2],"quick":[1,1,0],"heap":[1,1,0],"counting":[0,0,2],"radix":[0,0,4],"t":1000,"lin":[-1,2],"bin":[-1,2]},{"a":[20,7],"bubble":[1,1,0],"insertion":[1,1,0],"selection":[1,1,0],"merge":[1,0,2],"quick":[1,1,0],"heap":[1,1,0],"counting":[0,0,2],"radix":[0,0,4],"t":7,"lin":[1,2],"bin":[0,1]},{"a":[630,539,454,7,464],"bubble":[10,8,0],"insertion":[9,8,0],"selection":[10,4,0],"merge":[6,0,12],"quick":[6,4,0],"heap":[10,6,0],"counting":[0,0,5],"radix":[0,0,15],"t":454,"lin":[2,3],"bin":[1,3]},{"a":[7,9,27,44,72],"bubble":[4,0,0],"insertion":[4,0,0],"selection":[10,0,0],"merge":[7,0,12],"quick":[10,0,0],"heap":[12,10,0],"counting":[0,0,5],"radix":[0,0,10],"t":44,"lin":[3,4],"bin":[3,2]},{"a":[98,96,85,62,39],"bubble":[10,10,0],"insertion":[10,10,0],"selection":[10,2,0],"merge":[5,0,12],"quick":[10,2,0],"heap":[10,8,0],"counting":[0,0,5],"radix":[0,0,10],"t":85,"lin":[2,3],"bin":[2,1]},{"a":[20,7,7,7,3],"bubble":[10,7,0],"insertion":[9,7,0],"selection":[10,1,0],"merge":[8,0,12],"quick":[10,1,0],"heap":[10,7,0],"counting":[0,0,5],"radix":[0,0,10],"t":1000,"lin":[-1,5],"bin":[-1,3]},{"a":[251,963,369,648,708,255,67,311],"bubble":[28,17,0],"insertion":[23,17,0],"selection":[28,7,0],"merge":[17,0,24],"quick":[14,7,0],"heap":[25,17,0],"counting":[0,0,8],"radix":[0,0,24],"t":67,"lin":[6,7],"bin":[0,3]},{"a":[20,36,39,59,74,90,93,96],"bubble":[7,0,0],"insertion":[7,0,0],"selection":[28,0,0],"merge":[12,0,24],"quick":[28,0,0],"heap":[27,22,0],"counting":[0,0,8],"radix":[0,0,16],"t":39,"lin":[2,3],"bin":[2,3]},{"a":[65,55,40,27,27,23,21,17],"bubble":[28,27,0],"insertion":[28,27,0],"selection":[28,3,0],"merge":[13,0,24],"quick":[28,3,0],"heap":[24,16,0],"counting":[0,0,8],"radix":[0,0,16],"t":1000,"lin":[-1,8],"bin":[-1,4]},{"a":[20,7,7,7,3,7,7,20],"bubble":[25,9,0],"insertion":[14,9,0],"selection":[28,3,0],"merge":[16,0,24],"quick":[23,7,0],"heap":[22,13,0],"counting":[0,0,8],"radix":[0,0,16],"t":20,"lin":[0,1],"bin":[6,3]},{"a":[802,38,631,288,296,497,369,371,801,176,606,632],"bubble":[63,28,0],"insertion":[38,28,0],"selection":[66,10,0],"merge":[32,0,44],"quick":[36,20,0],"heap":[47,32,0],"counting":[0,0,12],"radix":[0,0,36],"t":497,"lin":[5,6],"bin":[6,3]},{"a":[0,3,5,10,12,28,34,50,58,70,93,94],"bubble":[11,0,0],"insertion":[11,0,0],"selection":[66,0,0],"merge":[24,0,44],"quick":[66,0,0],"heap":[55,40,0],"counting":[0,0,12],"radix":[0,0,24],"t":93,"lin":[10,11],"bin":[10,3]},{"a":[91,74,69,67,56,44,21,17,13,13,13,7],"bubble":[66,63,0],"insertion":[65,63,0],"selection":[66,7,0],"merge":[21,0,44],"quick":[44,7,0],"heap":[46,27,0],"counting":[0,0,12],"radix":[0,0,24],"t":13,"lin":[8,9],"bin":[2,2]},{"a":[7,3,20,7,3,20,7,3,3,7,7,20],"bubble":[51,21,0],"insertion":[31,21,0],"selection":[66,8,0],"merge":[31,0,44],"quick":[41,11,0],"heap":[45,25,0],"counting":[0,0,12],"radix":[0,0,24],"t":3,"lin":[1,2],"bin":[2,2]},{"a":[486,18,809,779,825,687,336,810,485,651,108,759,850,128,993,855,496,398,981,471],"bubble":[180,85,0],"insertion":[103,85,0],"selection":[190,13,0],"merge":[64,0,88],"quick":[62,19,0],"heap":[113,71,0],"counting":[0,0,20],"radix":[0,0,60],"t":486,"lin":[0,1],"bin":[7,4]},{"a":[3,5,19,24,27,27,28,29,30,46,54,56,59,66,69,79,80,84,84,89],"bubble":[19,0,0],"insertion":[19,0,0],"selection":[190,0,0],"merge":[48,0,88],"quick":[190,0,0],"heap":[118,77,0],"counting":[0,0,20],"radix":[0,0,40],"t":30,"lin":[8,9],"bin":[8,5]},{"a":[98,93,90,84,84,77,71,68,62,60,57,52,52,34,25,16,14,11,6,4],"bubble":[190,188,0],"insertion":[190,188,0],"selection":[190,11,0],"merge":[41,0,88],"quick":[184,11,0],"heap":[105,62,0],"counting":[0,0,20],"radix":[0,0,40],"t":57,"lin":[10,11],"bin":[9,1]},{"a":[7,20,3,7,3,20,20,20,20,3,7,20,20,3,7,7,20,3,7,7],"bubble":[175,71,0],"insertion":[89,71,0],"selection":[190,12,0],"merge":[61,0,88],"quick":[82,16,0],"heap":[113,61,0],"counting":[0,0,20],"radix":[0,0,40],"t":7,"lin":[0,1],"bin":[9,1]},{"a":[955,639,995,743,490,518,506,471,46,188,267,124,36,954,570,193,160,59,250,281,150,104,711,67,640,648,651,503,501,196,663,614,614],"bubble":[462,278,0],"insertion":[305,278,0],"selection":[528,28,0],"merge":[121,0,167],"quick":[140,68,0],"heap":[225,133,0],"counting":[0,0,33],"radix":[0,0,99],"t":651,"lin":[26,27],"bin":[26,4]},{"a":[0,10,16,21,26,36,36,38,42,42,43,44,45,47,55,56,56,56,56,56,56,58,61,62,67,68,68,68,69,75,80,87,96],"bubble":[32,0,0],"insertion":[32,0,0],"selection":[528,0,0],"merge":[86,0,167],"quick":[528,0,0],"heap":[243,152,0],"counting":[0,0,33],"radix":[0,0,66],"t":44,"lin":[11,12],"bin":[11,3]},{"a":[95,93,91,88,86,83,78,77,77,71,70,70,66,64,55,53,46,46,44,43,40,36,31,29,27,26,25,22,20,13,12,9,1],"bubble":[528,525,0],"insertion":[528,525,0],"selection":[528,17,0],"merge":[83,0,167],"quick":[527,17,0],"heap":[211,118,0],"counting":[0,0,33],"radix":[0,0,66],"t":1000,"lin":[-1,33],"bin":[-1,6]},{"a":[20,20,7,3,7,3,3,7,7,3,7,7,20,7,7,7,20,7,7,7,3,20,20,20,7,7,20,7,7,7,7,3,20],"bubble":[513,138,0],"insertion":[168,138,0],"selection":[528,21,0],"merge":[120,0,167],"quick":[279,21,0],"heap":[195,101,0],"counting":[0,0,33],"radix":[0,0,66],"t":20,"lin":[0,1],"bin":[24,2]},{"a":[410,736,323,177,265,523,134,656,536,481,686,380,190,482,884,877,806,899,342,657,432,332,421,240,861,876,795,511,192,741,162,359,706,660,701,335,650,56,978,179,900,381,454,915,405,475,201,376,796,439],"bubble":[1180,588,0],"insertion":[633,588,0],"selection":[1225,44,0],"merge":[211,0,286],"quick":[236,96,0],"heap":[420,246,0],"counting":[0,0,50],"radix":[0,0,150],"t":454,"lin":[42,43],"bin":[23,6]},{"a":[2,3,5,12,16,19,21,23,26,28,29,36,38,39,44,46,47,48,48,52,54,58,62,65,66,68,68,68,68,74,75,77,79,82,82,82,82,83,85,87,87,88,90,91,94,94,95,96,96,99],"bubble":[49,0,0],"insertion":[49,0,0],"selection":[1225,0,0],"merge":[153,0,286],"quick":[1225,0,0],"heap":[433,266,0],"counting":[0,0,50],"radix":[0,0,100],"t":75,"lin":[30,31],"bin":[30,3]},{"a":[98,97,96,94,94,92,91,90,86,82,80,78,75,74,72,65,63,60,60,58,58,55,54,54,51,49,47,41,40,39,39,37,36,34,33,32,31,29,25,24,23,23,20,19,19,11,9,8,8,3],"bubble":[1225,1217,0],"insertion":[1225,1217,0],"selection":[1225,28,0],"merge":[137,0,286],"quick":[989,28,0],"heap":[380,207,0],"counting":[0,0,50],"radix":[0,0,100],"t":97,"lin":[1,2],"bin":[48,5]},{"a":[20,20,20,7,7,7,20,3,7,7,3,20,3,7,20,20,7,3,7,7,3,7,7,7,7,7,7,7,3,7,7,3,20,20,7,3,7,7,7,3,3,3,20,20,7,7,7,3,20,20],"bubble":[1147,436,0],"insertion":[483,436,0],"selection":[1225,37,0],"merge":[213,0,286],"quick":[589,37,0],"heap":[332,168,0],"counting":[0,0,50],"radix":[0,0,100],"t":20,"lin":[0,1],"bin":[37,2]}];
const DPC = {"lcs":[["ABCBDAB","BDCABA",4,"BCBA"],["kitten","sitting",4,"ittn"],["AGGTAB","GXTXAYB",4,"GTAB"],["","abc",0,""],["intention","execution",5,"etion"],["sunday","saturday",5,"suday"],["AAC","TCTAGGTTAG",2,"AA"],["TAATGCCG","AAAACGGAGACG",5,"AAGCG"],["TCCTTAGT","ATAATCGCTATTGCC",6,"TCCTTG"],["TA","TTAGGGATCTAT",2,"TA"],["GCC","CAATTA",1,"C"],["TCCAATC","ATCCTTCG",5,"TCCTC"],["CTCATATGAGAACG","TCACGTCGC",6,"TCATGC"],["TACGGCGC","AA",1,"A"],["TT","GCATGT",2,"TT"],["TC","GCA",1,"C"]],"lev":[["ABCBDAB","BDCABA",5],["kitten","sitting",3],["AGGTAB","GXTXAYB",4],["","abc",3],["intention","execution",5],["sunday","saturday",3],["AAC","TCTAGGTTAG",8],["TAATGCCG","AAAACGGAGACG",7],["TCCTTAGT","ATAATCGCTATTGCC",9],["TA","TTAGGGATCTAT",10],["GCC","CAATTA",6],["TCCAATC","ATCCTTCG",4],["CTCATATGAGAACG","TCACGTCGC",8],["TACGGCGC","AA",7],["TT","GCATGT",4],["TC","GCA",2]],"knap":[[[[7,3]],10,3],[[[5,2],[2,14],[11,9],[1,10]],32,35],[[[3,22],[4,24],[2,38],[9,34],[12,37],[7,20]],12,84],[[[6,25],[7,3],[9,16],[4,2],[9,30],[10,24],[3,14],[5,37],[11,1]],38,132],[[[10,35]],30,35],[[[11,35],[9,19],[6,7],[1,9],[2,2],[7,38]],36,110],[[[5,33],[7,4],[11,2],[12,8],[5,27],[11,30],[7,26],[7,34],[3,10]],29,130],[[[4,21],[12,23]],29,44],[[[2,35],[1,2],[7,30],[12,1],[4,9],[5,17],[6,26],[2,18]],15,96],[[[4,34],[1,40],[5,13],[9,16]],10,87],[[[8,34],[6,29],[4,18],[6,18],[1,33],[9,16]],25,132],[[[9,9],[7,9],[2,26],[3,4],[7,9],[3,8],[10,31],[3,30],[11,27],[8,12]],34,126],[[[1,1],[3,4],[4,5],[5,7]],7,9]]};

export default async (check) => {
  const names = ['bubble', 'insertion', 'selection', 'merge', 'quick', 'heap', 'counting', 'radix'];
  for (const name of names) {
    let ok = true, bad = '';
    for (const c of CASES) {
      const ops = A.sortOps(name, c.a), out = A.replay(c.a, ops), k = A.countOps(ops);
      const want = c[name], sorted = c.a.slice().sort((x, y) => x - y);
      const reads = name === 'counting' ? c.a.length : undefined;
      const good = JSON.stringify(out) === JSON.stringify(sorted) && k.comparisons === want[0] && k.swaps === want[1] && k.writes === want[2] && (reads === undefined || k.reads === reads);
      if (!good && ok) { ok = false; bad = `n=${c.a.length} got ${k.comparisons}/${k.swaps}/${k.writes} want ${want}`; }
    }
    check(`algoviz: ${name} sort output and comparison/swap/write counts match Python on ${CASES.length} lists ${bad}`, ok);
  }
  // Insertion sort by adjacent swaps makes exactly one swap per inversion.
  { const a = [5, 2, 4, 6, 1, 3]; check('algoviz: insertion swaps = inversions (CLRS list: 9)', A.countOps(A.sortOps('insertion', a)).swaps === 9); }
  // Every place ends up marked sorted.
  for (const name of names) {
    const a = CASES[22].a, ops = A.sortOps(name, a), mark = new Array(a.length).fill(false);
    for (const o of ops) if (o.k === 'sorted') for (let i = o.from; i <= o.to; i++) mark[i] = true;
    check(`algoviz: ${name} marks every place sorted by the end`, mark.every(Boolean));
  }
  check('algoviz: counting sort refuses negatives', (() => { try { A.sortOps('counting', [3, -1]); return false; } catch (e) { return /whole numbers/.test(e.message); } })());
  check('algoviz: radix refuses decimals', (() => { try { A.sortOps('radix', [3, 1.5]); return false; } catch (e) { return /whole numbers/.test(e.message); } })());
  { let ok = true;
    for (const c of CASES) {
      const l = A.searchOps('linear', c.a, c.t), sa = c.a.slice().sort((x, y) => x - y), b = A.searchOps('binary', sa, c.t);
      if (l.index !== c.lin[0] || A.countOps(l.ops).comparisons !== c.lin[1] || b.index !== c.bin[0] || A.countOps(b.ops).comparisons !== c.bin[1]) ok = false;
    }
    check(`algoviz: linear and binary search index and comparison counts match Python on ${CASES.length} lists`, ok); }
  check('algoviz: binary search refuses an unsorted list', (() => { try { A.searchOps('binary', [3, 1, 2], 2); return false; } catch (e) { return /sorted/.test(e.message); } })());
  { let ok = true;
    for (const [s, t, len, str] of DPC.lcs) {
      const r = A.lcs(s, t), sub = (w, x) => { let i = 0; for (const ch of x) if (ch === w[i]) i++; return i === w.length; };
      const got = r.answer.match(/"(.*)"/)[1];
      if (r.table[s.length][t.length] !== len || got !== str || !sub(got, s) || !sub(got, t) || r.cells.length !== s.length * t.length) ok = false;
    }
    check(`algoviz: LCS length and traced subsequence match Python on ${DPC.lcs.length} pairs (CLRS: BCBA)`, ok); }
  { let ok = true;
    for (const [s, t, dist] of DPC.lev) {
      const r = A.editDistance(s, t), n = Number(r.detail[0].split(' ')[0]);
      if (r.table[s.length][t.length] !== dist || n !== dist) ok = false;
    }
    check(`algoviz: edit distance matches Python on ${DPC.lev.length} pairs, and the traced edits number exactly the distance`, ok);
    check('algoviz: kitten to sitting edits', A.editDistance('kitten', 'sitting').detail[0] === '3 edits: change k to s, change e to i, insert g'); }
  { let ok = true;
    for (const [its, cap, best] of DPC.knap) {
      const items = its.map(([w, v], i) => ({ name: 'i' + i, w, v })), r = A.knapsack(items, cap);
      const tw = r.chosen.reduce((s, i) => s + items[i].w, 0), tv = r.chosen.reduce((s, i) => s + items[i].v, 0);
      if (r.best !== best || tv !== best || tw > cap) ok = false;
    }
    check(`algoviz: knapsack best value matches scipy milp on ${DPC.knap.length} problems, chosen items add up and fit`, ok); }
  check('algoviz: parseList reads commas and spaces, refuses words', JSON.stringify(A.parseList('5, 3 8;1')) === '[5,3,8,1]' && (() => { try { A.parseList('5, x'); return false; } catch (e) { return e.message.includes('"x"'); } })());
  { const a = A.makeList(30, 'random', 7), b = A.makeList(30, 'random', 7); check('algoviz: makeList repeats for the same seed and stays in 1..99', JSON.stringify(a) === JSON.stringify(b) && a.every((v) => v >= 1 && v <= 99)); }

  // Merge sort's best case against the closed-form analysis in /blog/discoveries/mergesort-best-case-comparisons-closed-form-checked/
  // (Suchenek 2026, doi:10.3390/math14040733): B(1) = 0, B(n) = floor(n/2) + B(floor(n/2)) + B(ceil(n/2)).
  // This implementation splits ceil(n/2) to the left, so the reverse-sorted list is the one that reaches B(n).
  {
    const bm = new Map([[1, 0]]), cm = new Map([[1, 0]]), om = new Map([[1, 0]]);
    const B = (n) => { if (bm.has(n)) return bm.get(n); const v = Math.floor(n / 2) + B(Math.floor(n / 2)) + B(Math.ceil(n / 2)); bm.set(n, v); return v; };
    const C = (n) => { if (cm.has(n)) return cm.get(n); const v = Math.ceil(n / 2) + C(Math.floor(n / 2)) + C(Math.ceil(n / 2)); cm.set(n, v); return v; };
    const ODD = (n) => { if (om.has(n)) return om.get(n); const v = (n % 2) + ODD(Math.floor(n / 2)) + ODD(Math.ceil(n / 2)); om.set(n, v); return v; };
    const bitsBelow = (n) => { let t = 0; for (let i = 0; i < n; i++) { let x = i; while (x) { t += x & 1; x >>= 1; } } return t; };
    const cmps = (a) => A.countOps(A.sortOps('merge', a)).comparisons;
    const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
    let revOk = true, srtOk = true, bitOk = true, gapOk = true;
    for (let n = 1; n <= 200; n++) {
      if (cmps(upTo(n).reverse()) !== B(n)) revOk = false;
      if (cmps(upTo(n)) !== C(n)) srtOk = false;
      if (bitsBelow(n) !== B(n)) bitOk = false;
      if (C(n) - B(n) !== ODD(n)) gapOk = false;
    }
    check('algoviz: merge sort on a reverse-sorted list makes exactly B(n) comparisons for every n up to 200', revOk);
    check('algoviz: merge sort on a sorted list makes the ceil(n/2) count for every n up to 200', srtOk);
    check('algoviz: B(n) equals the number of 1-bits in 0..n-1 (the paper\'s sum-of-digits link)', bitOk);
    check('algoviz: the sorted and reversed counts differ by the number of odd-length merges', gapOk);
    check('algoviz: B(100) = 316, B(1000) = 4932, and sorted costs 356 and 5044', B(100) === 316 && B(1000) === 4932 && cmps(upTo(100).reverse()) === 316 && cmps(upTo(100)) === 356 && cmps(upTo(1000).reverse()) === 4932 && cmps(upTo(1000)) === 5044);
    check('algoviz: at a power of two the two agree (n = 256: 1024 either way)', cmps(upTo(256).reverse()) === 1024 && cmps(upTo(256)) === 1024);
  }
};
