// Checks for src/lib/sci/decision-boundaries.ts: textbook behaviour of each classifier on toy data (XOR defeats linear models,
// 1-NN memorises, an SVM on two points has margin 1, Gini of a 50/50 node is 0.5, naive Bayes puts the boundary midway). Run: node tests/eqviz2/decision-boundaries.mjs
import * as D from '../../src/lib/sci/decision-boundaries.ts';
let fails = 0; const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
const acc = (m, p) => D.accuracy(m, p);
const blobs = D.dataset('blobs2', 200, 0, 1), xor = D.dataset('xor', 200, 0, 2), circ = D.dataset('circles', 200, 0.1, 3), moons = D.dataset('moons', 200, 0.3, 4), sp = D.dataset('spiral', 300, 0.1, 5);
ok(blobs.length === 200 && blobs.every((p) => Math.abs(p.x) <= 1.45 && Math.abs(p.y) <= 1.45) && new Set(blobs.map((p) => p.c)).size === 2, 'dataset: 200 points, two classes, inside the view');
// 1 logistic regression: separable blobs solved by a line; XOR is not, whatever you do with a line; degree 2 adds xy and solves it
const lin = D.fitLogistic(blobs, 2, 1, 1e-4); ok(acc(lin, blobs) === 1, `logistic (line) separates well-separated blobs (${acc(lin, blobs)})`);
const lx = D.fitLogistic(xor, 2, 1, 1e-4); ok(acc(lx, xor) <= 0.75, `a straight line cannot do better than 3 of 4 quadrants on XOR (${acc(lx, xor)})`);
const l2 = D.fitLogistic(xor, 2, 2, 1e-4, 1500); ok(acc(l2, xor) >= 0.99, `degree-2 features include x*y and solve XOR (${acc(l2, xor)})`);
const lc = D.fitLogistic(circ, 2, 2, 1e-4, 1500); ok(acc(lc, circ) >= 0.97, `degree 2 (x^2 + y^2) separates circles (${acc(lc, circ)})`);
// 2 k-NN: k = 1 memorises the training set; k large on noisy data smooths
const k1 = D.fitKnn(moons, 2, 1); near(acc(k1, moons), 1, 0, '1-NN has 100% training accuracy');
const kb = D.fitKnn([{ x: 0, y: 0, c: 0 }, { x: 1, y: 0, c: 1 }, { x: 0, y: 1, c: 1 }], 2, 3); near(kb.predict(0.1, 0.1)[1], 2 / 3, 1e-12, '3-NN vote on three points is 2/3 for class 2');
const sTest = D.split(moons, 0.3, 9); near(sTest.test.length, 60, 0, 'split keeps 30% for testing');
const kk1 = D.fitKnn(sTest.train, 2, 1), kk15 = D.fitKnn(sTest.train, 2, 15);
ok(acc(kk1, sTest.train) === 1 && acc(kk15, sTest.test) >= acc(kk1, sTest.test) - 0.02, `on noisy moons, k = 15 tests at least as well as k = 1 (${acc(kk15, sTest.test).toFixed(3)} vs ${acc(kk1, sTest.test).toFixed(3)})`);
// 3 SVM: two points -> hard margin w = (1, 0), f(+-1, 0) = +-1, two support vectors
const two = [{ x: -1, y: 0, c: 0 }, { x: 1, y: 0, c: 1 }]; const s2 = D.fitSvm(two, 2, 'linear', 100, 1);
near(s2.score(1, 0), 1, 1e-3, 'SVM on two points: decision value at the positive point is +1 (margin 1)'); near(s2.score(-1, 0), -1, 1e-3, 'decision value at the negative point is -1'); near(s2.score(0, 5), 0, 1e-3, 'decision value on the middle line is 0'); ok(s2.sv.length === 2, 'both points are support vectors');
const sl = D.fitSvm(xor, 2, 'linear', 1, 1); ok(acc(sl, xor) <= 0.76, `linear SVM cannot solve XOR (${acc(sl, xor)})`);
const sr = D.fitSvm(xor, 2, 'rbf', 10, 2); ok(acc(sr, xor) >= 0.99, `RBF SVM solves XOR (${acc(sr, xor)})`);
const sp3 = D.fitSvm(D.dataset('blobs3', 150, 0, 6), 3, 'rbf', 10, 1); ok(acc(sp3, D.dataset('blobs3', 150, 0, 6)) >= 0.98, 'one-vs-rest RBF SVM handles three blobs');
// 4 huge gamma memorises the training points but tests worse
const noisy = D.dataset('blobs2', 200, 0.9, 7), sp2 = D.split(noisy, 0.3, 3), smooth = D.fitSvm(sp2.train, 2, 'rbf', 1, 1), spiky = D.fitSvm(sp2.train, 2, 'rbf', 1000, 500);
ok(acc(spiky, sp2.train) === 1 && acc(spiky, sp2.test) < acc(smooth, sp2.test), `gamma = 500 memorises the training set (1.00) and tests at ${acc(spiky, sp2.test).toFixed(2)} against ${acc(smooth, sp2.test).toFixed(2)} for gamma = 1`);
// 5 tree
near(D.gini([50, 50]), 0.5, 1e-12, 'Gini impurity of a 50/50 node'); near(D.gini([10, 0]), 0, 0, 'Gini impurity of a pure node');
const t1 = D.fitTree(xor, 2, 1); ok(acc(t1, xor) <= 0.76, `a single split cannot solve XOR (${acc(t1, xor)})`);
const xorClean = [[-1, -1, 0], [1, 1, 0], [-1, 1, 1], [1, -1, 1]].flatMap(([x, y, c]) => [0, 1, 2, 3].map((i) => ({ x: x * 0.5 + i * 0.01, y: y * 0.5 - i * 0.01, c })));
const t2 = D.fitTree(xorClean, 2, 4); ok(t2.splits.length === 0 && acc(t2, xorClean) === 0.5, `perfectly balanced XOR: every first split has zero Gini gain, so the greedy tree refuses to start (${t2.splits.length} splits, ${acc(t2, xorClean)})`);
const t5 = D.fitTree(xor, 2, 6); ok(acc(t5, xor) >= 0.95 && acc(D.fitTree(xor, 2, 2), xor) < 0.7, `random XOR: depth 2 only reaches ${acc(D.fitTree(xor, 2, 2), xor)} but depth 6 reaches ${acc(t5, xor)}`);
let tt = 0, tl = 0, tr = 1; for (const sd of [7, 8, 9, 10]) { const sp3 = D.split(D.dataset('blobs2', 200, 0.9, sd), 0.3, 3); const deep = D.fitTree(sp3.train, 2, 30); tr = Math.min(tr, acc(deep, sp3.train)); tt += acc(deep, sp3.test) / 4; tl += acc(D.fitLogistic(sp3.train, 2, 1, 1e-3), sp3.test) / 4; }
ok(tr === 1 && tt < tl - 0.02, `deep tree: training accuracy always 100%, but over 4 noisy samples it tests at ${tt.toFixed(3)} against ${tl.toFixed(3)} for a plain line`);
// 6 naive Bayes: equal variance, equal priors -> probability 1/2 halfway between the two means
const nb = D.fitNB([{ x: -1, y: 0, c: 0 }, { x: -1.2, y: 0.1, c: 0 }, { x: -0.8, y: -0.1, c: 0 }, { x: 1, y: 0, c: 1 }, { x: 1.2, y: 0.1, c: 1 }, { x: 0.8, y: -0.1, c: 1 }], 2);
near(nb.predict(0, 0)[1], 0.5, 1e-9, 'Gaussian naive Bayes: 50/50 exactly midway between two symmetric classes'); ok(nb.predict(0.5, 0)[1] > 0.9, 'and confident close to a class');
// 7 neural net on XOR
const net = new D.Net(2, [6], 3); net.step(xor, 0.05, 700); ok(acc(net.model(), xor) >= 0.98 && net.loss < 0.3, `a net with 6 tanh units solves XOR (accuracy ${acc(net.model(), xor)}, loss ${net.loss.toFixed(3)})`);
const nn0 = new D.Net(2, [], 3); nn0.step(xor, 0.05, 400); ok(acc(nn0.model(), xor) <= 0.76, `with no hidden layer the net is a logistic regression and fails XOR (${acc(nn0.model(), xor)})`);
// 8 contour: line x = 0.3 found at the right place
const G = 40, vals = new Float32Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) vals[j * G + i] = -1.5 + ((i + 0.5) / G) * 3 - 0.3;
const segs = D.contour(vals, G, 0); ok(segs.length >= G - 2 && segs.every((s) => Math.abs(s[0] - 0.3) < 1e-9 && Math.abs(s[2] - 0.3) < 1e-9), 'marching squares puts the zero line of x - 0.3 at x = 0.3');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
