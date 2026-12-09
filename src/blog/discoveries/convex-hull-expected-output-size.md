---
title: "Random convex hulls: two of three published output-size laws hold"
summary: "A convex-hull benchmark quotes three expected output sizes. Measured with fibub's hull tool, square and disc land within 3 %, the bell cloud is 8 to 19 % off."
tools: [convex-hull, voronoi-delaunay, big-o-plotter, algorithm-visualiser]
updated: 2026-12-08
sources:
  - "Gamby, A. N. and Katajainen, J. (2018), Convex-Hull Algorithms: Implementation, Testing, and Experimentation, Algorithms 11(12): 195, doi:10.3390/a11120195. Licence CC BY 4.0, taken from the Crossref record on 2026-12-08 (the MDPI page's own rights metadata says CC BY 3.0, which for this article is wrong). Values used here, all from the paper's running text: its three point sets (uniform in a square, uniform in a disc, and a 'bell' cloud) and the expected output sizes it quotes for them, O(lg n), O(n^(1/3)) and O(sqrt(lg n)); and its list of algorithms (gift wrapping, Graham scan, divide and conquer, Chan's algorithm, quickhull, Kirkpatrick-Seidel, TORCH). The paper's three tables are published as images and were not used."
  - "A. Renyi and R. Sulanke (1963), Zeitschrift fuer Wahrscheinlichkeitstheorie 2: 75-84 (the (8/3) ln n law for a square and the n^(1/3) law for a disc) and H. Raynaud (1970), Journal of Applied Probability 7: 35-48. These are the leading terms the Convex hull tool stores."
  - "L. Kettner, K. Mehlhorn, S. Pion, S. Schirra and C. Yap (2008), Computational Geometry 40: 61-78: the near-collinear orientation-test example used in the robustness check."
paper:
  title: "Convex-Hull Algorithms: Implementation, Testing, and Experimentation"
  authors: "Gamby AN, Katajainen J"
  journal: "Algorithms"
  year: 2018
  doi: "10.3390/a11120195"
  url: "https://www.mdpi.com/1999-4893/11/12/195"
  licence: "CC BY 4.0"
  reviewed: true
---

A convex hull is the shape you get by stretching a rubber band round a set of points. How many of those points end up on the band is not a detail: it is the number that decides which hull algorithm is fastest, because the clever ones do work proportional to the output. A benchmarking paper in *Algorithms* quotes three expected output sizes for its three kinds of test data, and never measures them. We measured all three with the [[convex-hull]] tool, over point sets from 100 to 100,000 points. Two of the three laws are good to about 3 per cent; the third is 8 to 19 per cent out across the whole range, which matters because that is the data set the paper's elimination heuristic is tuned on. For neighbouring geometry see [[voronoi-delaunay]], and for the growth curves themselves [[big-o-plotter]] and the [[algorithm-visualiser]].

## The paper in brief

The authors implement and benchmark a family of convex-hull algorithms in C++ — gift wrapping, Graham scan, divide and conquer, quickhull, Chan's algorithm, Kirkpatrick-Seidel and their own TORCH — and compare them on three kinds of random input: points **uniform in a square**, points **uniform in a disc**, and a **bell** cloud (a Gaussian blob). Much of the paper is about the engineering: which comparator to use, how to eliminate interior points cheaply before the real work starts, and how many points survive that elimination.

The output size enters as an assumption. The paper states that the expected number of hull corners is **O(lg n)** for the square set, **O(n^(1/3))** for the disc and **O(√(lg n))** for the bell set, each with a citation and no constant. Those three orders are what decide whether an output-sensitive algorithm is worth its overhead, so they are worth measuring rather than assuming — and the classical results behind them do have constants.

## Checked with the tools

The Convex hull tool stores exactly those three leading terms: **(8/3) ln n** for a square, **(2π)^(2/3) n^(1/3)** ≈ 3.405 n^(1/3) for a disc and **2√(2π ln n)** ≈ 5.013 √(ln n) for a Gaussian cloud. It also draws random point sets of each kind and computes hulls with five algorithms, counting every orientation test. So the paper's assumption can be tested directly.

**Step 1: measure the output size.** For each kind we drew between 40 and 400 random sets at each n from 100 to 100,000 and averaged the number of hull corners.

<!-- fig:sizes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 283" role="img" aria-label="Measured mean hull size divided by the leading asymptotic term, for n from 100 to 100,000. The square and disc sets sit within about 3 per cent of 1; the bell set is 8 to 19 per cent below it everywhere." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Measured hull size ÷ the leading-term formula</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Measured hull size ÷ the leading-term formula</text><line x1="58" x2="546" y1="205.8" y2="205.8" style="stroke:var(--line)"/><text x="52" y="209.8" text-anchor="end" style="fill:var(--muted)">0.8</text><line x1="58" x2="546" y1="143.5" y2="143.5" style="stroke:var(--line)"/><text x="52" y="147.5" text-anchor="end" style="fill:var(--muted)">0.9</text><line x1="58" x2="546" y1="81.2" y2="81.2" style="stroke:var(--line)"/><text x="52" y="85.2" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="237" y2="241" style="stroke:var(--muted)"/><text x="58" y="254" text-anchor="middle" style="fill:var(--muted)">1e2</text><line x1="139.3" x2="139.3" y1="237" y2="241" style="stroke:var(--muted)"/><text x="139.3" y="254" text-anchor="middle" style="fill:var(--muted)">1e2.5</text><line x1="220.7" x2="220.7" y1="237" y2="241" style="stroke:var(--muted)"/><text x="220.7" y="254" text-anchor="middle" style="fill:var(--muted)">1e3</text><line x1="302" x2="302" y1="237" y2="241" style="stroke:var(--muted)"/><text x="302" y="254" text-anchor="middle" style="fill:var(--muted)">1e3.5</text><line x1="383.3" x2="383.3" y1="237" y2="241" style="stroke:var(--muted)"/><text x="383.3" y="254" text-anchor="middle" style="fill:var(--muted)">1e4</text><line x1="464.7" x2="464.7" y1="237" y2="241" style="stroke:var(--muted)"/><text x="464.7" y="254" text-anchor="middle" style="fill:var(--muted)">1e4.5</text><line x1="546" x2="546" y1="237" y2="241" style="stroke:var(--muted)"/><text x="546" y="254" text-anchor="middle" style="fill:var(--muted)">1e5</text><line x1="58" x2="546" y1="237" y2="237" style="stroke:var(--muted)"/><text x="302" y="275" text-anchor="middle" style="fill:var(--ink)">n (points), log scale</text><text transform="translate(14 143.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">measured ÷ formula</text><line x1="58" x2="546" y1="81.2" y2="81.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="76.2" text-anchor="end" style="fill:var(--muted)">formula exact</text><path d="M58 90.5L135.6 97.4L220.7 94.3L298.3 113.6L383.3 91.8L460.9 87.4L546 98.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 101.7L135.6 95.5L220.7 93L298.3 94.9L383.3 87.4L460.9 84.9L546 84.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 198.4L135.6 172.8L220.7 148.5L298.3 136.6L383.3 130.4L460.9 155.3L546 147.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">square</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">disc</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">bell</text><text class="fibub-mark" x="546" y="275" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The measured average number of hull corners divided by the leading term of the classical asymptotic formula, for the paper's three kinds of point set. Each point is an average over 40 to 400 random sets drawn by the Convex hull tool. A value of 1 means the formula is exact.</figcaption></figure>
<!-- /fig:sizes -->

| n | square measured / formula | disc measured / formula | bell measured / formula |
|---|---|---|---|
| 100 | 12.10 / 12.28 | 15.28 / 15.80 | 8.73 / 10.76 |
| 1,000 | 18.03 / 18.42 | 33.41 / 34.05 | 11.75 / 13.18 |
| 10,000 | 24.14 / 24.56 | 72.59 / 73.36 | 14.02 / 15.21 |
| 100,000 | 29.85 / 30.70 | 157.07 / 158.05 | 15.20 / 17.01 |

The square and disc laws are accurate: the measured average sits within **1 to 3 per cent** of the leading term across three orders of magnitude in n, and the disc gets *better* as n grows (0.6 per cent at n = 100,000). The bell cloud never gets close: it runs **8 to 19 per cent below** the formula everywhere, and is still 10.6 per cent low at n = 100,000.

**Step 2: fit the laws rather than the constants.** Fitting the measured sizes to the shape each law predicts:

| Set | law | fitted coefficient | classical constant |
|---|---|---|---|
| square | h = c · ln n | 2.612 | 8/3 = 2.667 |
| disc | log h = c · log n | 0.3372 | 1/3 = 0.3333 |
| bell | h = c · √(ln n) | 5.149, with an offset of −2.01 | 2√(2π) = 5.013 |

The square and disc exponents and coefficients come out right to about 2 per cent with no offset needed. The bell fit only works with a large negative offset, which is the signature of an asymptotic law that has not arrived yet: for a Gaussian cloud the correction term dies like 1/ln n, and ln n is only 11.5 at n = 100,000. **The practical conclusion is that the √(lg n) order is correct but unusable for predicting output size at any n you would benchmark at**, while the other two can be used as they stand.

**Step 3: what the output size does to the algorithms.** The tool counts orientation tests, the primitive operation all of these algorithms are built from. On square data, where h is about 20:

| n | h | monotone chain | Graham | quickhull | gift wrapping | Chan |
|---|---|---|---|---|---|---|
| 1,000 | 19 | 3,974 | 9,655 | 6,122 | 18,962 | 27,557 |
| 5,000 | 20 | 19,969 | 57,468 | 31,237 | 99,960 | 139,063 |

All five return the same hull, which is the first thing a test suite should check. Gift wrapping's count is exactly h × (n − 2) — 99,960 against an n × h of 100,000 — which is the n·h bound with the two points it never re-tests taken off. But **Chan's algorithm, the only one of the five with an optimal O(n log h) bound, does the most work of any of them** — 7.0 times the monotone chain at n = 5,000 — because its repeated-guessing outer loop redoes the whole computation each round.

Push the output size to its maximum by putting every point on a circle, so h = n, and the gap becomes enormous:

<!-- fig:tests -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 283" role="img" aria-label="With every point on the hull, gift wrapping and Chan both need thousands of orientation tests per point by n = 5000, while the monotone chain stays at three." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Orientation tests per point, all points on a circle</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Orientation tests per point, all points on a circle</text><line x1="58" x2="546" y1="237" y2="237" style="stroke:var(--line)"/><text x="52" y="241" text-anchor="end" style="fill:var(--muted)">1e0</text><line x1="58" x2="546" y1="190.3" y2="190.3" style="stroke:var(--line)"/><text x="52" y="194.3" text-anchor="end" style="fill:var(--muted)">1e1</text><line x1="58" x2="546" y1="143.5" y2="143.5" style="stroke:var(--line)"/><text x="52" y="147.5" text-anchor="end" style="fill:var(--muted)">1e2</text><line x1="58" x2="546" y1="96.8" y2="96.8" style="stroke:var(--line)"/><text x="52" y="100.8" text-anchor="end" style="fill:var(--muted)">1e3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1e4</text><line x1="139.3" x2="139.3" y1="237" y2="241" style="stroke:var(--muted)"/><text x="139.3" y="254" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="241" x2="241" y1="237" y2="241" style="stroke:var(--muted)"/><text x="241" y="254" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="342.7" x2="342.7" y1="237" y2="241" style="stroke:var(--muted)"/><text x="342.7" y="254" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="444.3" x2="444.3" y1="237" y2="241" style="stroke:var(--muted)"/><text x="444.3" y="254" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="546" x2="546" y1="237" y2="241" style="stroke:var(--muted)"/><text x="546" y="254" text-anchor="middle" style="fill:var(--muted)">5e+3</text><line x1="58" x2="546" y1="237" y2="237" style="stroke:var(--muted)"/><text x="302" y="275" text-anchor="middle" style="fill:var(--ink)">n (points)</text><text transform="translate(14 143.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">tests per point (log scale)</text><path d="M58 129.6L88.5 110.9L139.3 96.8L241 82.7L546 64.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 127L88.5 105.2L139.3 94.6L241 81.9L546 63.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 176.1L88.5 172.4L139.3 170.1L241 168L546 165.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 215.1L88.5 214.8L139.3 214.7L241 214.7L546 214.7" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Jarvis</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">Chan</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">Quickhull</text><line x1="272.8" x2="284.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="288.8" y="40" style="fill:var(--muted)">Monotone</text><text class="fibub-mark" x="546" y="275" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Orientation tests per input point when every point is a hull corner, counted by the tool's own counters. The two output-sensitive algorithms are the two that suffer; the monotone chain is flat at about three tests per point.</figcaption></figure>
<!-- /fig:tests -->

At n = 5,000 with every point on the hull, the monotone chain needs **14,994** orientation tests, about three per point, while gift wrapping needs **24,990,000** — exactly n(n − 2) — and Chan's algorithm needs **25,298,566**, slightly more. Quickhull sits between at 169,312. An output-sensitive algorithm is only an advantage while the output is small, and the paper's own three data sets are all in that happy regime: this is the case its benchmark does not contain.

**Step 4: the degeneracies a benchmark should include.** The tool carries a deliberately careless Graham scan beside the careful one, which keeps collinear points and does not remove duplicates. On 60 points drawn exactly on a line (47 of them distinct for the seed we used), the careful hull has **2** corners and the careless one reports **118** — two for every input point, less the ends — whichever seed we tried. On 60 points landing on just 6 distinct spots, the careful answer is **5** and the careless one is again **118** — more "hull corners" than there were input points.

And the floating-point orientation test itself is unreliable near collinearity. On the classical grid of neighbouring double-precision points near (0.5, 0.5) against the line through (12, 12) and (24, 24), the ordinary formula disagrees with exact arithmetic in **2,164 of 4,096** cases on a 64 × 64 grid and **5,346 of 16,384** on the 128 × 128 grid the tool draws — a third to a half of all cases wrong. A paper on implementation and testing names this hazard; the tool makes it a picture.

| Check | Paper | Tool gives |
|---|---|---|
| square set output size | O(lg n) | (8/3) ln n, measured within 1-3 % for n = 100 to 100,000 |
| disc set output size | O(n^(1/3)) | 3.405 n^(1/3), fitted exponent 0.337, within 0.6 % at n = 100,000 |
| bell set output size | O(√(lg n)) | right order, but 8-19 % below 2√(2π ln n) across the range |
| the algorithms agree | assumed | all five give the identical hull on 2,000 random points |
| gift wrapping cost | n · h | h(n − 2) exactly: 99,960 tests at n = 5,000, h = 20 |
| Chan's optimal bound | O(n log h) | highest test count of the five, on both small and large output |

## How we made the graphs

The charts and every number come from `scripts/blog-figures/convex-hull-expected-output-size.mjs` in fibub's public code. It calls `meanHullSize`, `expectedHull`, `randomPoints`, `hullOf`, `dedupe`, `naiveScan`, `kettnerGrid` and the five entries of `ALGOS` from `src/lib/sci/convex-hull.ts`, the maths behind the [[convex-hull]] tool. The orientation-test counts are the tool's own counters, not estimates.

Inputs from the paper: its three kinds of point set and the three orders it quotes for their output size, plus its list of algorithms. The leading-term constants are the classical ones the tool stores (Rényi and Sulanke 1963; Raynaud 1970), not the paper's — the paper gives no constants. Our own choices: the n values, the number of random sets per point (40 to 400, more at small n), the random generator (the tool's own seeded one), the circle and line and duplicate sets, and the grid sizes for the orientation test. This is simulation with the tool's exact arithmetic for the counts, not a reproduction of the paper's C++ timings, which we did not run and do not comment on.

## How we test the maths

`tests/sci-tools/convex-hull.mjs` pins the tool and `node tests/sci.mjs` runs it on every change. New with this article:

- The three stored leading terms pinned to their closed forms at n = 10,000: (8/3) ln n, (2π)^(2/3) n^(1/3) and 2√(2π ln n), so a refactor cannot silently change a constant.
- All five algorithms returning the identical hull on the same 2,000 random square points, and on the circle, line and duplicate sets.
- Gift wrapping's orientation-test count equal to exactly h(n − 2), which is n(n − 2) when every point is on the hull, pinning the counter as well as the algorithm.
- The careless scan returning more than n "corners" on the collinear and duplicate sets, where the careful one returns 2 and 5: a regression guard, since a tool whose bad example stops being bad has lost its teaching point.
- `kettnerGrid` reporting a wrong-sign fraction between 0.3 and 0.8 on the 16, 32 and 64 point grids, and the exact-arithmetic sign agreeing with the row-against-column rule on the whole diagonal.

## Check it yourself

On the [[convex-hull]] tool page:

1. Set **Points** to *Random in a square* and **How many** to `2000`, then press **New random points**. The facts list shows **Hull corners** — around 20.
2. Scroll to **How many corners does a random hull have?** and press **Simulate 40 random sets**. For a square with 2,000 points it reports an average of **19.6 corners** against a leading-term formula of **20.3**; for 3,000 points, 21.1 against 21.4.
3. Change **Points** to *Random bell cloud (Gaussian)* and press **Simulate 40 random sets** again. At 2,000 points it reports **11.8 corners** against a formula of **13.8**, and at 3,000, 12.3 against 14.2. That gap is the finding above: the Gaussian law is the one that has not settled down.
4. Change **Points** to *Random on a circle* with **How many** = `1000`. Hull corners jumps to 1,000 — every point is a corner. Now look at **How much work does each one do?**: gift wrapping and Chan's algorithm show counts in the hundreds of thousands while the monotone chain shows about 3,000.
5. Set **Points** to *Random on a line* with `60` points. **Hull corners** reads 2, **Distinct points** reads somewhere in the high forties (the generator repeats some), and the warning line says in words that a careless scan would report **118** corners here.
6. Press **Draw the test (128 × 128 points)** under *When floating-point numbers fool the test*. The red cells are where the plain floating-point orientation test gets the answer wrong: **5,346 of 16,384**.

## What researchers can use it for

- **Deciding whether an output-sensitive algorithm will pay.** Measure your own data's hull size first with **Simulate 40 random sets**. If h is 20 on n = 100,000, an O(n log h) method has almost nothing left to win, and its constant may lose more than its exponent gains.
- **Checking an asymptotic claim at the n you actually use.** The bell-cloud result here is the general lesson: a correct O(·) can be 20 per cent wrong at every size you will ever run. The [[big-o-plotter]] is the quick way to see where a law arrives.
- **Building a degenerate-input test suite.** Collinear points, repeated points and all-points-on-the-hull are the three cases that break implementations, and the tool produces all three with one menu.
- **Quoting a robustness figure.** The orientation-test grid gives a concrete number — a third to a half of near-collinear cases wrong in double precision — which is more persuasive in a paper than "floating point is unreliable".
- **Teaching the algorithms side by side.** Stepping through **Play** with the same points under each algorithm shows why the test counts differ, which the counts alone do not.

## The fine print

Nothing here reproduces the paper's experiments: its timings, its C++ implementations, its elimination heuristics and its three tables (published as images) are untouched, and we make no claim about which of its implementations is fastest. The output-size measurements are Monte Carlo averages over the tool's own seeded random generator, with 40 to 400 sets per point, so individual values carry a sampling error of a few tenths of a corner; the pattern across seven values of n is what the conclusions rest on. The leading-term constants are classical results, and the discrepancies reported are between our measurements and those constants, not between our measurements and anything the paper states — the paper gives orders only, and all three of its orders are correct. The paper is open access under CC BY 4.0; the licence came from its Crossref record, because the MDPI page's rights metadata reports CC BY 3.0, which does not match. We checked the Crossref record for a retraction or correction on 2026-12-08 and found none.
