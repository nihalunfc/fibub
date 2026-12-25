---
title: "AHP weights recomputed: a five-criteria matrix fails Saaty's 0.10 consistency limit"
summary: "A 2024 AHP paper reports a consistency ratio of 0.0132 and calls its judgements acceptable. Its own consistency index, divided by the published random index, gives 0.132. We recompute the weights, the eigenvalue and the ratio, and find the one judgement that would repair them."
tools: [ahp-weights, eigen-visualiser, decision-matrix, matrix-console]
updated: 2026-12-08
sources:
  - "Jayapriya, J., Selvakumari, K. and Kavitha, S. (2024), On Solving Multi-Attribute Decision Making Problem Using AHP, E3S Web of Conferences 491: 04013, doi:10.1051/e3sconf/202449104013. Licence: 'This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0', quoted from the article PDF, checked 2026-12-08. Values used here: the 5x5 criteria pairwise comparison matrix for m1 to m5; its printed Sum row 3.78, 20, 10.3, 22, 1.95; the printed criteria weights 0.2591, 0.0473, 0.1859, 0.0504, 0.4573; lambda max 5.5924; consistency index 0.1481; the step 'C. R. = 0.01481 / 1.12 = 0.0132 < 0.1'; and the random index row giving RI = 1.12 for n = 5."
  - "Saaty, T. L. (1980), The Analytic Hierarchy Process, McGraw-Hill: the 0.10 rule for the consistency ratio, and the random index table reproduced as RI_SAATY in fibub's src/lib/sci/ahp.ts."
paper:
  title: "On Solving Multi-Attribute Decision Making Problem Using AHP"
  authors: "Jayapriya J, Selvakumari K, Kavitha S"
  journal: "E3S Web of Conferences"
  year: 2024
  doi: "10.1051/e3sconf/202449104013"
  url: "https://www.e3s-conferences.org/articles/e3sconf/full_html/2024/21/e3sconf_icecs2024_04013/e3sconf_icecs2024_04013.html"
  licence: "CC BY 4.0"
  reviewed: true
---

The Analytic Hierarchy Process (AHP) turns a set of "which of these two matters more?" answers into numerical weights, and it comes with a built-in alarm: the **consistency ratio**, which says whether the answers contradict each other too much to be used. A 2024 paper in *E3S Web of Conferences* applies AHP to a five-criteria choice, prints its comparison matrix in full, and reports a consistency ratio of 0.0132, comfortably inside the usual 0.10 limit. Recomputing from the paper's own published matrix with the [[ahp-weights]] tool gives a ratio between 0.128 and 0.133, depending on how the eigenvalue is found: every route puts it **above** the limit, and the paper's own consistency index says so too. Before you trust any weighting like this, it is worth seeing the eigenvector behind it with the [[eigen-visualiser]], laying the criteria out with the [[decision-matrix]], and checking the arithmetic with the [[matrix-console]].

## The paper in brief

The authors set up a multi-attribute decision problem with five criteria, which they label m1 to m5, and a handful of alternatives scored on each. The AHP part asks the decision-maker to compare the criteria in pairs on Saaty's 1-to-9 scale, where 1 means "equally important", 5 means "strongly more important" and 1/5 means the column criterion wins by that much. Ten such answers fill the upper triangle of a 5x5 matrix; the lower triangle is their reciprocals and the diagonal is all ones.

From that matrix the paper normalises each column by its sum, averages the rows of the normalised matrix to get the weights, and reports m5 as the most important criterion (weight 0.4573), then m1 (0.2591), m3 (0.1859), m4 (0.0504) and m2 (0.0473). It then reports the principal eigenvalue as 5.5924, the consistency index as 0.1481, the random index for five items as 1.12, and the consistency ratio as 0.0132, with the verdict that the judgements are acceptable.

Everything in that list except the last two steps checks out. The trouble is that 0.1481 divided by 1.12 is not 0.0132.

## Checked with the tools

**Step 1: the matrix reads correctly.** The paper prints a Sum row under its matrix. The ten independent judgements we read off give column sums of 3.7833, 20, 10.2917, 22 and 1.9540, against the printed 3.78, 20, 10.3, 22 and 1.95 — a match in every column at the precision printed. The tool's `inspect` also reports the reciprocity error as exactly zero, so the matrix is a proper reciprocal matrix with no typing slip in the lower triangle.

**Step 2: the published weights are column averages, not the eigenvector.** The AHP weights tool shows three recipes side by side. Its column-average weights come out as 0.2590, 0.0475, 0.1858, 0.0505 and 0.4571: the largest gap from the paper's printed weights is 0.00023, which is rounding. The principal eigenvector, the weights Saaty's method actually asks for, is 0.2771, 0.0428, 0.1712, 0.0455 and 0.4635 — up to 0.018 away, nearly eighty times further. The row geometric means give a third answer again (0.2640, 0.0459, 0.1593, 0.0456, 0.4853).

<!-- fig:weights -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="The five criteria weights from the principal eigenvector, from the column averages and from the row geometric means. The column averages sit on the paper's printed weights; the eigenvector does not." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Five criteria: three ways to read the same matrix</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Five criteria: three ways to read the same matrix</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="168.2" y2="168.2" style="stroke:var(--line)"/><text x="52" y="172.2" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="94.3" y2="94.3" style="stroke:var(--line)"/><text x="52" y="98.3" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="98.7" x2="98.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="98.7" y="259" text-anchor="middle" style="fill:var(--muted)">m1</text><line x1="200.3" x2="200.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="200.3" y="259" text-anchor="middle" style="fill:var(--muted)">m2</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">m3</text><line x1="403.7" x2="403.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="403.7" y="259" text-anchor="middle" style="fill:var(--muted)">m4</text><line x1="505.3" x2="505.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="505.3" y="259" text-anchor="middle" style="fill:var(--muted)">m5</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Criterion</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weight</text><circle cx="98.7" cy="139.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="200.3" cy="226.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="178.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="403.7" cy="225.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="505.3" cy="70.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="98.7" cy="146.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="200.3" cy="224.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="173.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="403.7" cy="223.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="505.3" cy="73.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="98.7" cy="144.5" r="4" style="fill:var(--ink);opacity:1"/><circle cx="200.3" cy="225.1" r="4" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="183.2" r="4" style="fill:var(--ink);opacity:1"/><circle cx="403.7" cy="225.2" r="4" style="fill:var(--ink);opacity:1"/><circle cx="505.3" cy="62.8" r="4" style="fill:var(--ink);opacity:1"/><circle cx="98.7" cy="146.3" r="7.5" style="fill:var(--ink);opacity:0.25"/><circle cx="200.3" cy="224.5" r="7.5" style="fill:var(--ink);opacity:0.25"/><circle cx="302" cy="173.4" r="7.5" style="fill:var(--ink);opacity:0.25"/><circle cx="403.7" cy="223.4" r="7.5" style="fill:var(--ink);opacity:0.25"/><circle cx="505.3" cy="73.2" r="7.5" style="fill:var(--ink);opacity:0.25"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Eigenvector</text><circle cx="168.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="179.2" y="40" style="fill:var(--muted)">Columns</text><circle cx="244.6" cy="36" r="4" style="fill:var(--ink)"/><text x="255.6" y="40" style="fill:var(--muted)">Geometric</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The five criteria weights by the three recipes the AHP weights tool shows side by side. The large pale circles are the weights printed in the paper; they sit on the column averages, not on the principal eigenvector. Recomputed from the paper's published matrix.</figcaption></figure>
<!-- /fig:weights -->

This matters less than it looks. The eigenvector and the column averages put the five criteria in exactly the same order (m5, m1, m3, m4, m2), so the paper's conclusion about which criterion dominates is safe. The geometric means swap the bottom two, m2 and m4 — but those two differ by 0.0003 in weight, a tie for last place by any reading. The headline is robust; the exact numbers are not the ones the method prescribes.

**Step 3: three eigenvalues, one verdict.** There are three numbers in circulation for the principal eigenvalue of this matrix:

| How lambda max is found | lambda max | Consistency index | Consistency ratio (RI = 1.12) |
|---|---|---|---|
| True principal eigenvalue (power method, the tool's `principal`) | 5.5724 | 0.1431 | **0.1278** |
| Mean of the consistency vector from the column-average weights | 5.5973 | 0.1493 | **0.1333** |
| The paper's printed value | 5.5924 | 0.1481 (printed) | **0.1322** |

The paper's 5.5924 sits between the other two, which is what intermediate rounding in the textbook shortcut does. Its consistency index of 0.1481 is exactly right for that eigenvalue: (5.5924 - 5) / 4 = 0.1481. The last step is where it goes wrong. The paper's own working line reads "C. R. = 0.01481 / 1.12 = 0.0132", using a value ten times smaller than the index it had just printed. Put the printed index back and the ratio is 0.1322. **Whichever of the three eigenvalues you use, the consistency ratio lands between 0.128 and 0.133, and all three exceed the 0.10 limit the paper itself quotes two sections earlier.**

**Step 4: where the inconsistency lives.** In a perfectly consistent matrix, going the long way round must agree with going direct: a(i,j) x a(j,k) should equal a(i,k) for every triple. Over the sixty ordered triples of this matrix the worst offender is m1-m3-m4, where the product is **10.7 times** what it should be. Read it out loud and the contradiction is plain: the matrix says m3 beats m4 by 8, but it also says m1 beats m3 by 4 and m1 beats m4 by only 3, which makes m3 slightly *weaker* than m4. One of those three answers has to give.

**Step 5: the single judgement that would fix it.** We asked the tool, for each of the ten independent judgements in turn, which value on Saaty's scale would give the lowest consistency ratio with everything else left alone. Three judgements can carry the matrix under 0.10 on their own:

| Judgement | As published | Best single value | Consistency ratio | Order of the criteria afterwards |
|---|---|---|---|---|
| m1 vs m3 | 4 | 1 | 0.0642 | m5, m3, m1, m4, m2 |
| m3 vs m4 | 8 | 2 | 0.0715 | m5, m1, m3, m4, m2 |
| m1 vs m4 | 3 | 9 | 0.0898 | m5, m1, m3, m2, m4 |
| m2 vs m3 | 1/6 | 1/3 | 0.1073 | still above the limit |

<!-- fig:cr -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="The consistency ratio of the paper's matrix as the single judgement m1 against m3 is swept from 1/9 to 9, everything else unchanged. The published value of 4 sits well above the 0.10 limit; the ratio only falls below it near 1." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Consistency ratio as one judgement moves</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Consistency ratio as one judgement moves</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="167.5" y2="167.5" style="stroke:var(--line)"/><text x="52" y="171.5" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="111.1" y2="111.1" style="stroke:var(--line)"/><text x="52" y="115.1" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="54.6" y2="54.6" style="stroke:var(--line)"/><text x="52" y="58.6" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="58" x2="58" y1="224" y2="228" style="stroke:var(--muted)"/><text x="58" y="241" text-anchor="middle" style="fill:var(--muted)">1/9</text><line x1="123.3" x2="123.3" y1="224" y2="228" style="stroke:var(--muted)"/><text x="123.3" y="241" text-anchor="middle" style="fill:var(--muted)">1/5</text><line x1="180" x2="180" y1="224" y2="228" style="stroke:var(--muted)"/><text x="180" y="241" text-anchor="middle" style="fill:var(--muted)">1/3</text><line x1="302" x2="302" y1="224" y2="228" style="stroke:var(--muted)"/><text x="302" y="241" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="424" x2="424" y1="224" y2="228" style="stroke:var(--muted)"/><text x="424" y="241" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="480.7" x2="480.7" y1="224" y2="228" style="stroke:var(--muted)"/><text x="480.7" y="241" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="224" y2="228" style="stroke:var(--muted)"/><text x="546" y="241" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Judgement m1 vs m3 (log scale)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Consistency ratio</text><line x1="58" x2="546" y1="167.5" y2="167.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="162.5" text-anchor="end" style="fill:var(--muted)">Saaty's 0.10 limit</text><line x1="456" x2="456" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="460" y="44" text-anchor="start" style="fill:var(--muted)">as published (4)</text><path d="M58 103.2L62.1 106.3L66.1 109.5L70.2 112.5L74.3 115.5L78.3 118.4L82.4 121.2L86.5 124L90.5 126.7L94.6 129.3L98.7 131.8L102.7 134.4L106.8 136.8L110.9 139.1L114.9 141.4L119 143.6L123.1 145.8L127.1 147.9L131.2 149.9L135.3 151.9L139.3 153.8L143.4 155.7L147.5 157.4L151.5 159.2L155.6 160.9L159.7 162.4L163.7 164L167.8 165.6L171.9 167L175.9 168.4L180 169.7L184.1 171L188.1 172.3L192.2 173.5L196.3 174.6L200.3 175.7L204.4 176.7L208.5 177.7L212.5 178.7L216.6 179.5L220.7 180.3L224.7 181.1L228.8 181.9L232.9 182.6L236.9 183.3L241 183.8L245.1 184.4L249.1 185L253.2 185.4L257.3 185.9L261.3 186.2L265.4 186.6L269.5 186.9L273.5 187.1L277.6 187.4L281.7 187.5L285.7 187.6L289.8 187.7L293.9 187.8L297.9 187.7L302 187.7L306.1 187.6L310.1 187.5L314.2 187.4L318.3 187.1L322.3 186.8L326.4 186.6L330.5 186.2L334.5 185.8L338.6 185.4L342.7 184.9L346.7 184.4L350.8 183.8L354.9 183.2L358.9 182.5L363 181.8L367.1 181L371.1 180.2L375.2 179.4L379.3 178.5L383.3 177.6L387.4 176.6L391.5 175.5L395.5 174.4L399.6 173.3L403.7 172.1L407.7 170.9L411.8 169.6L415.9 168.2L419.9 166.8L424 165.3L428.1 163.8L432.1 162.2L436.2 160.6L440.3 158.9L444.3 157.1L448.4 155.3L452.5 153.5L456.5 151.5L460.6 149.6L464.7 147.5L468.7 145.4L472.8 143.2L476.9 141L480.9 138.7L485 136.4L489.1 133.9L493.1 131.4L497.2 128.8L501.3 126.2L505.3 123.5L509.4 120.7L513.5 117.8L517.5 114.9L521.6 111.9L525.7 108.9L529.7 105.7L533.8 102.5L537.9 99.1L541.9 95.8L546 92.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The consistency ratio of the paper's matrix as the one judgement "m1 against m3" is swept from 1/9 to 9, with everything else left as published. The dashed line is Saaty's 0.10 limit.</figcaption></figure>
<!-- /fig:cr -->

All three repairs are in the m1-m3-m4 triangle, which is the triangle the triple test singled out. Two of the three also reorder the criteria, which is exactly why a consistency ratio has to be checked before the weights are used and not patched afterwards: the cheapest way to make the judgements consistent changes the answer.

**Step 6: how safe is the winner?** The tool's sensitivity sweep moves one judgement at a time across the whole scale and watches which criterion comes out on top. Sweeping "m1 versus m5", published as 1/2, m5 keeps first place until that judgement reaches **1.971** — nearly a factor of four above its published value. So m5's win does not hang on a single answer, even though the matrix as a whole is too inconsistent to use.

| Check | Paper | Tool |
|---|---|---|
| Column sums of the matrix | 3.78, 20, 10.3, 22, 1.95 | 3.7833, 20, 10.2917, 22, 1.9540 |
| Criteria weights | 0.2591, 0.0473, 0.1859, 0.0504, 0.4573 | column averages 0.2590, 0.0475, 0.1858, 0.0505, 0.4571 (eigenvector 0.2771, 0.0428, 0.1712, 0.0455, 0.4635) |
| lambda max | 5.5924 | 5.5724 (true eigenvalue) |
| Consistency index | 0.1481 | 0.1431 from the true eigenvalue |
| Consistency ratio | 0.0132, "acceptable" | 0.1278 to 0.1333; above the 0.10 limit |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/ahp-five-criteria-consistency-ratio-above-saaty-limit.mjs` in fibub's public code. It imports `src/lib/sci/ahp.ts`, the maths behind the AHP weights tool, and calls `analyse` (which runs `principal`, `geometricMean`, `columnAverage`, `ranks` and `consistency`), `inspect` for the reciprocity check, `withJudgement` for the repair search over `SAATY_SCALE`, and `sweep` for the sensitivity figure. The random index 1.12 for five items is `randomIndex(5)` from Saaty's published table.

The only inputs are the ten independent judgements of the paper's criteria matrix, read from the published PDF, plus the paper's own printed weights, Sum row, eigenvalue, index and ratio for comparison. There is no simulation and nothing fitted. The triple test is plain arithmetic on the same ten numbers.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/ahp-weights.mjs`, which pins the AHP maths to results that cannot drift:

- For a matrix built as a(i,j) = w(i)/w(j) from a known weight vector, the principal eigenvalue must come back as exactly the number of items, the consistency index and ratio must be zero, and all three weight recipes must return the original weights.
- Every 2x2 reciprocal matrix is consistent, so a matrix with the single judgement 7 must give a ratio of exactly 0 and weights of exactly 7/8 and 1/8.
- New with this article: the paper's own 5x5 matrix must give lambda max 5.5724, consistency index 0.1431 and consistency ratio 0.1278 (and must fail the 0.10 test); its column averages must reproduce the paper's printed weights to better than 0.0005 while the eigenvector stays at least 0.017 away; the eigenvector and column averages must rank the criteria the same and the geometric means must swap the bottom two; `consistency(5.5924, 5)` must give 0.1481 and 0.1481/1.12, so the step the paper got wrong is itself a test case; and the sweep must put the single flip of the top criterion at 1.97.

## Check it yourself

On the [[ahp-weights]] tool:

1. Press **Paste a matrix**.
2. In *Pairwise comparison matrix, one row per line*, paste these five lines (fractions are fine):
   `m1, 1, 5, 4, 3, 1/2`
   `m2, 1/5, 1, 1/6, 1, 1/7`
   `m3, 1/4, 6, 1, 8, 1/5`
   `m4, 1/3, 1, 1/8, 1, 1/9`
   `m5, 2, 7, 5, 9, 1`
3. The **Consistency** card shows lambda max **5.5724**, consistency index **0.1431**, random index **1.12** and consistency ratio **0.1278**, with the verdict in red: the judgements are too inconsistent.
4. The **Weights** card shows the three recipes. Read down the *Columns* column: **0.2590, 0.0475, 0.1858, 0.0505, 0.4571** — the paper's printed weights. The *Eigenvector* column is **0.2771, 0.0428, 0.1712, 0.0455, 0.4635**.
5. In **What if one judgement changed?**, set *Row item* to **m1** and *Column item* to **m3**. The consistency-ratio curve dips under 0.10 near 1, and the weight curves show m1 and m3 crossing.
6. Set *Row item* to **m1** and *Column item* to **m5** instead. The sweep reports that the top criterion changes only when that judgement passes about **1.97**.

## What researchers can use it for

- **Audit a published AHP table before citing its weights.** Paste the matrix, read lambda max and the consistency ratio, and see at once whether the weights were the eigenvector, the column averages or the geometric means.
- **Report which recipe you used.** The three recipes agreed on the order here but differed by 0.018 in weight; in a closer contest that is enough to change a ranking, so name the recipe in the paper.
- **Find the judgement to revisit** when a matrix fails the 0.10 test, instead of nudging numbers at random: the repair search names the one answer that carries the most of the inconsistency.
- **Test whether a conclusion is judgement-proof** with the sensitivity sweep, and quote the factor by which a single answer would have to move before the winner changes.
- **Teach the consistency ratio** with a matrix that fails it. A consistent matrix gives a ratio of exactly zero, which makes a poor demonstration; this one does not.

## The fine print

- The ten judgements are read from the paper's printed matrix. The printed Sum row and the printed weights both reproduce from that reading, which is why we are confident in it, but we did not see the authors' spreadsheet.
- We do not know what the five criteria m1 to m5 stand for in the authors' problem, so nothing here says whether the judgements are *sensible* — only whether they are mutually consistent.
- The 0.10 limit is a convention from Saaty's own simulations, not a law. Other authors published different random-index tables, which move the ratio by a few per cent; none of them move 0.13 below 0.10.
- The paper's alternatives (its laptop scores) are a separate table and are not touched here. Only the criteria matrix is recomputed.
- The consistency ratio says the answers contradict each other, not that the chosen winner is wrong. Step 6 suggests the winner survives; the weights behind it do not.
