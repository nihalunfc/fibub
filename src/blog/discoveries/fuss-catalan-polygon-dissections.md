---
title: "Polygon dissections: the Fuss-Catalan count checked object by object"
summary: "A 2025 paper says its ballot sequences and polygon dissections each number a Fuss-Catalan number. We built every object in the small cases and counted them."
tools: [catalan-objects, number-patterns, recurrence-explorer, integer-partitions]
updated: 2026-12-08
sources:
  - "Selim, A., Saracevic, M., Stosic, L., Aydin, O. and Zajmovic, M. (2025), Bidirectional Algorithms for Polygon Triangulations and (m + 2)-Angulations via Fuss-Catalan Numbers, Mathematics 13(23): 3837, doi:10.3390/math13233837. Licence CC BY 4.0, taken from the Crossref record on 2026-12-08 (the MDPI page's own rights metadata says CC BY 3.0, which for this article is wrong). Values used here, all from the paper's running text: the Fuss-Catalan number C(m, n) = binom((m+1)n, n) / (mn + 1); the claim (its Theorem 3) that the class of m-Dyck ballot sequences and the class of (m+2)-angulations each have that size; and the paper's description of generating all (m+2)-angulations by backtracking on (m+1)-ary trees. The paper prints no numeric tables."
  - "Catalan numbers: OEIS A000108; Narayana numbers: OEIS A001263. Stanley, R. P. (2015), Catalan Numbers (Cambridge University Press) for the families counted by them, and Euler's 1751 count of polygon triangulations."
  - "The asymptotic C(n) ~ 4^n / (n^(3/2) sqrt(pi)) with the correction 1 - 9/(8n) + 145/(128 n^2): Flajolet, P. and Sedgewick, R. (2009), Analytic Combinatorics, section VI.1."
paper:
  title: "Bidirectional Algorithms for Polygon Triangulations and (m + 2)-Angulations via Fuss-Catalan Numbers"
  authors: "Selim A, Saracevic M, Stosic L, Aydin O, Zajmovic M"
  journal: "Mathematics"
  year: 2025
  doi: "10.3390/math13233837"
  url: "https://www.mdpi.com/2227-7390/13/23/3837"
  licence: "CC BY 4.0"
  reviewed: true
---

Cut a convex polygon into triangles using only straight lines between corners, and the number of ways you can do it is a Catalan number. Cut it into quadrilaterals instead, or pentagons, and the count becomes a **Fuss-Catalan** number. A 2025 paper in *Mathematics* gives algorithms that walk both ways between those dissections and a string of brackets, and states that each class has exactly Fuss-Catalan many members. The paper prints no tables, so we used the [[catalan-objects]] tool to build every object in the small cases and count them one at a time. The counts agree, and the tool adds a refinement the paper does not use. For the sequences involved see [[number-patterns]] and the [[recurrence-explorer]]; for the other great family of counting problems, [[integer-partitions]].

## The paper in brief

A **triangulation** of a convex polygon is a way of adding diagonals until every piece is a triangle. An **(m+2)-angulation** is the same idea with bigger pieces: every piece has m + 2 sides. For n pieces the polygon must have **mn + 2** corners, so triangulations (m = 1) cut an (n+2)-gon and quadrangulations (m = 2) cut a (2n+2)-gon.

A **ballot sequence**, or Dyck word, is a string of n up-steps and n down-steps that never dips below where it started — the bracket strings that always balance. The paper's **m-Dyck** version allows one up-step for every m down-steps.

The paper's algorithms are **bidirectional**: Algorithm 1 turns a ballot sequence into an (m+2)-angulation, Algorithm 2 turns an (m+2)-angulation back into a ballot sequence, and Algorithm 3 generates them all by backtracking over (m+1)-ary trees. Its Theorem 3 says both classes have the same size, the Fuss-Catalan number

> C(m, n) = binom((m+1)n, n) / (mn + 1).

That formula is the one claim in the paper a tool can test directly, and the bijection it rests on is the one a tool can test exhaustively.

## Checked with the tools

The Catalan objects tool already holds the m = 1 chain in full: it lists every Dyck word for n up to 8, turns each into a binary tree, turns the tree into a triangulation, and reads off the diagonals. So for m = 1 we can check the paper's theorem not by counting with a formula but by building all the objects.

**Step 1: the formula collapses correctly.** Worked out with the tool's exact binomial coefficients, C(1, n) equals the Catalan number C(n) at every n from 0 to 40 — 1, 1, 2, 5, 14, 42, 132, 429, 1430, and so on. So the paper's formula contains Euler's 1751 triangulation count as its m = 1 case, as it should.

**Step 2: the m = 1 class, built object by object.** For each n from 1 to 9 we generated every Dyck word, turned each into a triangulation, and checked it really tiles the polygon (n triangles, every side used once, every diagonal used twice).

| n | polygon | Dyck words | valid triangulations | distinct diagonal sets | diagonals each | C(n) |
|---|---|---|---|---|---|---|
| 4 | 6-gon | 14 | 14 | 14 | 3 | 14 |
| 6 | 8-gon | 132 | 132 | 132 | 5 | 132 |
| 8 | 10-gon | 1430 | 1430 | 1430 | 7 | 1430 |
| 9 | 11-gon | 4862 | 4862 | 4862 | 8 | 4862 |

Every word gave a valid triangulation, no two words gave the same set of diagonals, and the number of distinct dissections is exactly C(n) at all nine values of n. That is the paper's Theorem 3, for m = 1, verified rather than argued — 7,117 objects in all. The chord picture passes too: for every word the matched pairs never cross, which is what makes the dissection planar.

**Step 3: the general m, checked against an independent count.** For m = 2 and m = 3 the tool has no object generator, so we counted the paper's own backtracking objects — rooted (m+1)-ary trees with n internal nodes — by brute-force recursion, with no Fuss-Catalan formula anywhere in the code, and compared:

| m | n = 1, 2, 3, 4, 5, 6 counted by recursion | the paper's formula |
|---|---|---|
| 2 (quadrangulations) | 1, 3, 12, 55, 273, 1428 | 1, 3, 12, 55, 273, 1428 |
| 3 (pentangulations) | 1, 4, 22, 140, 969, 7084 | 1, 4, 22, 140, 969, 7084 |

**Step 4: how big these classes get.** The counts grow like ((m+1)^(m+1) / m^m)^n: base 4 for triangulations, 6.75 for quadrangulations, 9.48 for pentangulations, 12.21 for hexangulations.

<!-- fig:growth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="The number of ways to cut a polygon into n pieces of m + 2 sides each, for m = 1 to 4 and n up to 14, on a log scale. Each line is close to a straight line, with slope log10 of (m+1)^(m+1)/m^m." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many dissections there are</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many dissections there are</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">1e0</text><line x1="58" x2="546" y1="182" y2="182" style="stroke:var(--line)"/><text x="52" y="186" text-anchor="end" style="fill:var(--muted)">1e5</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">1e10</text><line x1="58" x2="546" y1="62" y2="62" style="stroke:var(--line)"/><text x="52" y="66" text-anchor="end" style="fill:var(--muted)">1e15</text><line x1="114.3" x2="114.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="114.3" y="259" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="208.2" x2="208.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="208.2" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="395.8" x2="395.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="395.8" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="489.7" x2="489.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="489.7" y="259" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">n (number of pieces)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">number of dissections (log scale)</text><path d="M58 242L95.5 238.4L133.1 233.6L170.6 228.2L208.2 222.5L245.7 216.5L283.2 210.4L320.8 204.1L358.3 197.8L395.8 191.3L433.4 184.8L470.9 178.2L508.5 171.5L546 164.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L95.5 236.3L133.1 229.1L170.6 221.1L208.2 212.8L245.7 204.1L283.2 195.3L320.8 186.4L358.3 177.3L395.8 168.1L433.4 158.9L470.9 149.6L508.5 140.3L546 130.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L95.5 234.8L133.1 225.9L170.6 216.2L208.2 206.2L245.7 195.8L283.2 185.2L320.8 174.5L358.3 163.7L395.8 152.8L433.4 141.8L470.9 130.7L508.5 119.6L546 108.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L95.5 233.6L133.1 223.5L170.6 212.5L208.2 201.2L245.7 189.5L283.2 177.6L320.8 165.6L358.3 153.5L395.8 141.2L433.4 128.9L470.9 116.5L508.5 104.1L546 91.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">m = 1</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">m = 2</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">m = 3</text><line x1="244" x2="256" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="260" y="40" style="fill:var(--muted)">m = 4</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The size of each class, from the paper's Fuss-Catalan formula worked out with the Catalan objects tool's exact binomial coefficients. m = 1 is triangulations, m = 2 quadrangulations, m = 3 pentangulations, m = 4 hexangulations. The polygon has mn + 2 corners, so the lines are not comparable at equal n: they compare equal numbers of pieces.</figcaption></figure>
<!-- /fig:growth -->

Put practically: generating every dissection passes a billion objects at n = 19 for m = 1, n = 14 for m = 2, n = 12 for m = 3 and n = 11 for m = 4, and passes a trillion at n = 24, 18, 15 and 14. A paper offering an exhaustive generator is offering it over that range, and the table says where the range ends.

**Step 5: a refinement the paper does not use.** The paper treats each class as one lump. But a triangulation has a natural statistic: its number of **ears**, triangles that use two sides of the polygon in a row. We counted the ears of all 1,430 triangulations of the 10-gon and got 1, 28, 196, 490, 490, 196, 28, 1 — the Narayana numbers N(8, k), which add back to 1,430.

<!-- fig:narayana -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="The 1430 triangulations of a 10-gon split by how many ears they have: 1, 28, 196, 490, 490, 196, 28, 1. The dots are counted one triangulation at a time and the line is the Narayana formula." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Triangulations of a 10-gon by number of ears</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Triangulations of a 10-gon by number of ears</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="164.6" y2="164.6" style="stroke:var(--line)"/><text x="52" y="168.6" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="97.2" y2="97.2" style="stroke:var(--line)"/><text x="52" y="101.2" text-anchor="end" style="fill:var(--muted)">400</text><line x1="127.7" x2="127.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="127.7" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="267.1" x2="267.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="267.1" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="406.6" x2="406.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="406.6" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">ears (triangles using two sides of the polygon)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">triangulations</text><circle cx="58" cy="231.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="127.7" cy="222.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="197.4" cy="165.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="267.1" cy="66.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="336.9" cy="66.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="406.6" cy="165.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="476.3" cy="222.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="231.7" r="4" style="fill:var(--c-blog);opacity:1"/><path d="M58 231.7L127.7 222.6L197.4 165.9L267.1 66.9L336.9 66.9L406.6 165.9L476.3 222.6L546 231.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">counted one by one</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="229.6" y="40" style="fill:var(--muted)">Narayana formula</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The paper's class for m = 1, n = 8 split by a statistic it does not use. Every one of the 1430 triangulations of the 10-gon was built from its Dyck word and its ears counted; the line is the Narayana formula N(8, k).</figcaption></figure>
<!-- /fig:narayana -->

The same held at n = 4 (1, 6, 6, 1) and n = 6 (1, 15, 50, 50, 15, 1). This is useful for anyone implementing the paper's Algorithm 3: it says how many outputs a backtracking generator will have produced by the time it has passed each shape of dissection, so a run can be split into pieces of known size.

| Check | Paper | Tool gives |
|---|---|---|
| C(m, n) = binom((m+1)n, n)/(mn+1) at m = 1 | should be Catalan | equals C(n) at every n = 0 to 40 |
| class size, m = 1 | C(1, n) | 1, 2, 5, 14, 42, 132, 429, 1430, 4862 distinct dissections, built one at a time |
| every output a real dissection | claimed | all 7,117 pass the tiling test; n - 1 diagonals each |
| class size, m = 2 and 3 | C(m, n) | matches an independent (m+1)-ary tree recursion for n = 1 to 6 |
| split by number of ears | not given | Narayana numbers N(n, k), checked at n = 4, 6, 8 |

Nothing disagreed. Two small notes for anyone building on the code: the tool's `diagonals` and `validTriangulation` take the **number of triangles** n, not the number of polygon corners — pass n + 2 by mistake and every triangulation reads as invalid. And the tool's asymptotic ratio helper returns NaN from n = 520 upward, where the Catalan number stops fitting in a double; the exact bigint count carries on.

## How we made the graphs

The charts and every number come from `scripts/blog-figures/fuss-catalan-polygon-dissections.mjs` in fibub's public code. It calls `binom`, `catalan`, `dyckAll`, `isDyck`, `tree`, `triangulation`, `diagonals`, `validTriangulation`, `narayana`, `peaks`, `chords`, `noCrossing` and `ratio` from `src/lib/sci/catalan-objects.ts`, the maths behind the [[catalan-objects]] tool. The Fuss-Catalan values are the paper's formula written with that module's exact bigint binomial coefficient, so they are exact at every n shown.

Inputs from the paper: the formula, the relation mn + 2 between pieces and polygon corners, Theorem 3's size claim, and the (m+1)-ary tree object its Algorithm 3 backtracks over. The ranges (n up to 9 for the exhaustive build, n up to 14 for the growth chart, m up to 5), the ear statistic and the billion-and-trillion thresholds are **our choices**. The (m+1)-ary tree recursion used in step 3 is our own few lines, written deliberately without the formula so that the agreement means something. No timings are reproduced: the paper's performance claims are untouched here.

## How we test the maths

`tests/sci-tools/catalan-objects.mjs` pins the tool and `node tests/sci.mjs` runs it on every change. The tool also has an older suite in `tests/eqviz2/catalan-objects.mjs` that pins C(0) to C(10), C(30) = 3,814,986,502,092,304, all six families of objects for n = 1 to 8 with C(n) distinct members each, and the Narayana row 1, 6, 6, 1. New with this article:

- The paper's Fuss-Catalan formula equals the tool's `catalan(n)` at every n from 0 to 40, pinned as an identity rather than to a printed list.
- For n = 1 to 8: every Dyck word turns into a valid triangulation, the dissections are all distinct, there are exactly C(n) of them, and each has n - 1 diagonals.
- The Fuss-Catalan values for m = 2 and m = 3, n up to 6, against the independent (m+1)-ary tree recursion.
- The ear counts of all 1,430 triangulations of the 10-gon against the Narayana numbers, and their sum against C(8).

## Check it yourself

On the [[catalan-objects]] tool page:

1. Set **n** to `4`. The line under the controls reads **C(4) = 14**, and **One object, six pictures** shows the same object drawn six ways: Dyck path, brackets, binary tree, triangulation, handshakes and mountain range.
2. Press **Play**. It lights pair 1, pair 2, pair 3 and pair 4 in all six pictures at once. The triangle that lights with each pair is the paper's Algorithm 1 for m = 1, running one piece at a time, and watching it backwards is Algorithm 2.
3. In **Every object of this kind**, set **Draw them as** to *Triangulations*. You get all 14 triangulations of the hexagon, each with 3 diagonals. Pressing **Previous** and **Next** pages through them.
4. Set **n** to `8` and read **C(8) = 1430**, the number of triangulations of a 10-gon, with all 1,430 still drawable in the gallery. At `n` = `15` the gallery stops and says so: C(15) = 9,694,845 is past the listing limit, which is the practical end of exhaustive generation that the growth chart above measures.
5. Under **The numbers**, the **Ballot problem** boxes give the counts the paper's ballot sequences are named after: **A** = `5`, **B** = `3` counts the orders in which A is always ahead, and gives **14**. Setting **A** = **B** = `4`, where A may tie but never trail, gives 14 as well: C(4), the same 14 objects as step 1.

For the Fuss-Catalan numbers themselves, the formula is one binomial coefficient: for quadrangulations of a 12-gon, m = 2 and n = 5 give binom(15, 5)/11 = 3003/11 = **273**.

## What researchers can use it for

- **Checking a published count before using it.** Any paper claiming a class has a closed-form size can be tested by building the class for the two or three smallest cases. The [[catalan-objects]] tool does that for the Catalan families without writing code.
- **Sizing an exhaustive search.** The growth bases above say how far an enumeration can go. If your object count passes a billion at n = 12, an algorithm paper's "generates all" means n ≤ 11 in practice.
- **Splitting a generator's work.** The Narayana split gives blocks of known size, which is exactly what a parallel backtracking generator needs; the same trick with the [[integer-partitions]] tool's restriction counter does it for partitions.
- **Teaching bijections.** Clicking an object in one panel and watching the matching object light up in another is the fastest way to show that two very different-looking families are the same family.
- **Testing your own encoder.** If you implement the paper's Algorithm 1, run it over all C(n) words for n = 6 and check you get 132 distinct diagonal sets. A duplicate means your encoder is not injective, and the smallest n where it happens tells you where to look.

## The fine print

The exhaustive checks cover m = 1 only, because that is the case the tool holds objects for; m = 2 and m = 3 were checked at the level of counts, against our own recursion, not by building the dissections. We did not run the paper's code or reproduce its runtime and memory claims. The paper prints no numeric tables, so nothing here is a comparison with published numbers; it is a test of a stated formula and a stated bijection. The paper is open access under CC BY 4.0; the licence came from its Crossref record, because the MDPI page's rights metadata reports CC BY 3.0, which does not match. We checked the Crossref record for a retraction or correction on 2026-12-08 and found none.
