---
title: "Symmetry-reduced grid labelling: the saving is 5.02 of a possible 8, not 8"
summary: "A 2026 paper in Symmetry reduces grid-based clustering by the hyperoctahedral group, quoting its orders 8, 48 and 384. We rebuild the group action on 9 and 27 cells with fibub's Symmetry counting tool and work out the exact saving Burnside's lemma allows."
tools: [burnside-counting, group-explorer, integer-partitions, number-patterns]
updated: 2026-12-08
sources:
  - "Sriphum, W. and Chomsiri, T. (2026), Symmetry-Reduced Enumeration and Canonical Forms for Grid-Based Density Clustering Under the Hyperoctahedral Group, Symmetry 18(9): 1454, doi:10.3390/sym18091454. Licence CC BY 4.0, taken from Crossref (the MDPI page's own rights metadata says CC BY 3.0, which it reports for CC BY 4.0 articles); no update-to record in Crossref; checked 2026-12-08. Values used here: the group B_d of signed coordinate permutations, order 2^d d!; the quoted orders 8 for d = 2 (the dihedral group of the square), 48 for d = 3 (the full octahedral group) and 384 for d = 4; the canonical-form cost described as 'a fixed constant (8, 48, 384 for d = 2, 3, 4)'; a grid of m^d bins carrying q^(m^d) occupancy functions; the cycle-index expression that becomes (1/|H|) sum over sigma of q^(number of cycles) when every variable is set to q; and the DR Code group of order 72 acting on a constrained set of 2592 layouts."
  - "Burnside's lemma (the Cauchy-Frobenius lemma) and Polya's cycle index: Polya, G. (1937), Kombinatorische Anzahlbestimmungen fuer Gruppen, Graphen und chemische Verbindungen, Acta Mathematica 68, 145-254. The count 102 for black-and-white 3 by 3 boards up to the eight symmetries of the square is a standard value, pinned in fibub's own tests."
paper:
  title: "Symmetry-Reduced Enumeration and Canonical Forms for Grid-Based Density Clustering Under the Hyperoctahedral Group"
  authors: "Sriphum W, Chomsiri T"
  journal: "Symmetry"
  year: 2026
  doi: "10.3390/sym18091454"
  url: "https://www.mdpi.com/2073-8994/18/9/1454"
  licence: "CC BY 4.0"
  reviewed: true
---

If you chop space into a grid of boxes and label each box — empty, sparse, dense — then rotating or reflecting the whole grid gives a different list of labels describing the same picture. A 2026 paper in *Symmetry* uses that to cut the work in grid-based clustering: it puts every labelling into a **canonical form** under the **hyperoctahedral group**, the group of all ways to permute the coordinate axes and flip any of them. The paper quotes the group's size and the cycle-index formula for counting labellings up to symmetry. That formula is exactly what the [[burnside-counting]] tool computes, so the saving can be worked out exactly instead of estimated. For the groups themselves see the [[group-explorer]]; for the counting partitions that sit behind cycle indices, the [[integer-partitions]] tool.

## The paper in brief

The setting is a *d*-dimensional grid with *m* boxes along each side, so m^d boxes in all, each carrying one of *q* labels: q^(m^d) labellings before any symmetry. The symmetry group is B_d, every signed permutation of the *d* coordinates — pick a new order for the axes, then choose for each axis whether to reverse it. Its order is 2^d · d!, which the paper quotes as **8 for d = 2** (the dihedral group of the square), **48 for d = 3** (the full octahedral group of the cube) and **384 for d = 4**, and it describes the cost of reducing one grid to canonical form as "a fixed constant (8, 48, 384 for d = 2, 3, 4)".

For the count of genuinely different labellings the paper writes down Pólya's cycle index and says that setting every variable to *q* turns it into (1/|H|) · Σ q^(number of cycles of σ). That is Burnside's lemma. The paper also uses a worked case it calls the DR Code, where a group of order 72 acts on a constrained set of **2592 layouts**.

The paper's own tables are published as images and its results section was not readable in our fetch, so we did not take any count from it. Everything below is computed here.

## Checked with the tools

**The group orders reproduce, and our construction is validated against the tool's own.** We built B_d as permutations of the grid's cells: for d = 2 with m = 3 that is 8 permutations of 9 cells, for d = 3 with m = 3 it is 48 permutations of 27 cells. Both match 2^d·d! and so match the paper's 8 and 48; the formula gives the paper's 384 for d = 4 as well.

The important check is that our hand-built group is the right one. fibub's tool already has a *Square board* object with the eight symmetries of the square, and it is pinned in fibub's tests to the standard count of **102** black-and-white 3×3 boards. Our construction gives the same group order (8) and the same count (**102**), so the machinery we then point at three dimensions is sound.

**The cycle index of B_3 on 27 cells**, which the paper writes down in general but never evaluates:

> Z = (1/48)(x₁²⁷ + 9 x₁⁹x₂⁹ + 9 x₁³x₂¹² + x₁x₂¹³ + 8 x₁³x₃⁸ + 6 x₁³x₄⁶ + 6 x₁x₂x₄⁶ + 8 x₁x₂x₆⁴)

Read it as a census of the 48 symmetries by how they cut the 27 cells into cycles. Note that every term contains x₁: every symmetry of a 3×3×3 grid fixes the centre cell, which is why no term is purely made of longer cycles.

**The exact saving, which is not the group order.** Burnside's lemma gives the number of labellings up to symmetry. Divide the raw total by it and you get what the symmetry reduction actually buys:

| grid | labels q | total labellings | distinct up to symmetry | labellings per orbit | group order |
|---|---|---|---|---|---|
| 3×3 (d=2) | 2 | 512 | 102 | 5.0196 | 8 |
| 3×3 (d=2) | 3 | 19,683 | 2,862 | 6.8774 | 8 |
| 3×3 (d=2) | 10 | 10⁹ | 125,512,750 | 7.9673 | 8 |
| 3×3×3 (d=3) | 2 | 134,217,728 | 2,852,288 | 47.0562 | 48 |
| 3×3×3 (d=3) | 3 | 7,625,597,484,987 | 158,942,078,604 | 47.9772 | 48 |

At two labels on a 3×3 grid the saving is **5.02 of a possible 8** — 37 % short. In three dimensions with two labels it is **47.06 of 48**, within 2 %. The reason is exact and legible: the labellings-per-orbit equals the group order multiplied by the identity's share of the Burnside sum. For d = 3, m = 3, q = 2 the sum is 136,909,824, of which the identity contributes 134,217,728, or **98.034 %** — and 48 × 0.98034 = 47.056, the factor in the table. The nine reflections that fix a coordinate plane contribute 1.723 % between them and everything else under 0.25 %.

So the rule of thumb is: the saving approaches the group order from below, and it is far from it exactly when the number of labels is small and the grid is small — which is the regime a density-clustering grid usually lives in.

<!-- fig:saving -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Total labellings divided by the exact number of orbits, against the number of labels. The saving rises towards the group order from below, and at two labels on a 3 by 3 grid it is only 5.02 out of a possible 8." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What symmetry really saves, against the number of labels</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What symmetry really saves, against the number of labels</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="183.5" y2="183.5" style="stroke:var(--line)"/><text x="52" y="187.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="105" y2="105" style="stroke:var(--line)"/><text x="52" y="109" text-anchor="end" style="fill:var(--muted)">40</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="274.9" x2="274.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="274.9" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="410.4" x2="410.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="410.4" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">number of labels q</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">labellings per orbit</text><line x1="58" x2="546" y1="230.6" y2="230.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="225.6" text-anchor="end" style="fill:var(--muted)">|B2| = 8</text><line x1="58" x2="546" y1="73.6" y2="73.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="68.6" text-anchor="end" style="fill:var(--muted)">|B3| = 48</text><path d="M58 242.3L85.1 235L112.2 232.6L139.3 231.6L166.4 231.2L220.7 230.8L274.9 230.7L329.1 230.7L437.6 230.6L546 230.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 231.9L85.1 230.7L112.2 230.6L139.3 230.6L166.4 230.6L220.7 230.6L274.9 230.6L329.1 230.6L437.6 230.6L546 230.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 77.3L85.1 73.6L112.2 73.6L139.3 73.6L166.4 73.6L220.7 73.6L274.9 73.6L329.1 73.6L437.6 73.6L546 73.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">d=2 m=3</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">d=2 m=4</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="226.8" y="40" style="fill:var(--muted)">d=3 m=3</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Exact labellings-per-orbit from Burnside’s lemma, against the number of labels. The dashed lines are the group orders 8 and 48, which the saving can approach but never reach. Our construction of the group, the tool’s counting.</figcaption></figure>
<!-- /fig:saving -->

**"A fixed constant" is fixed in *d*, not in general.** 2^d·d! is 8, 48 and 384 for d = 2, 3, 4, as the paper says, but the same formula gives 3,840 at d = 5, 645,120 at d = 7 and 10,321,920 at d = 8. Canonicalising by pushing a grid through every group element is therefore cheap for the two- and three-dimensional cases the paper works and prohibitive beyond about six dimensions.

<!-- fig:order -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="Base-ten logarithm of the order of B_d against dimension. The paper quotes 8, 48 and 384 for d = 2, 3 and 4; by d = 8 the same formula gives over ten million." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Order of the hyperoctahedral group B_d</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Order of the hyperoctahedral group B_d</text><line x1="58" x2="546" y1="201.7" y2="201.7" style="stroke:var(--line)"/><text x="52" y="205.7" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="155.9" y2="155.9" style="stroke:var(--line)"/><text x="52" y="159.9" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="110.2" y2="110.2" style="stroke:var(--line)"/><text x="52" y="114.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="64.4" y2="64.4" style="stroke:var(--line)"/><text x="52" y="68.4" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="204" y2="208" style="stroke:var(--muted)"/><text x="58" y="221" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="127.7" x2="127.7" y1="204" y2="208" style="stroke:var(--muted)"/><text x="127.7" y="221" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="197.4" x2="197.4" y1="204" y2="208" style="stroke:var(--muted)"/><text x="197.4" y="221" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="267.1" x2="267.1" y1="204" y2="208" style="stroke:var(--muted)"/><text x="267.1" y="221" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="336.9" x2="336.9" y1="204" y2="208" style="stroke:var(--muted)"/><text x="336.9" y="221" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="406.6" x2="406.6" y1="204" y2="208" style="stroke:var(--muted)"/><text x="406.6" y="221" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="476.3" x2="476.3" y1="204" y2="208" style="stroke:var(--muted)"/><text x="476.3" y="221" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="546" x2="546" y1="204" y2="208" style="stroke:var(--muted)"/><text x="546" y="221" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">dimension d</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">log₁₀ |B_d|</text><path d="M58 194.8L127.7 181L197.4 163.2L267.1 142.5L336.9 119.7L406.6 95L476.3 68.8L546 41.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="127.7" cy="181" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="197.4" cy="163.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="267.1" cy="142.5" r="5" style="fill:var(--c-tools);opacity:1"/><text x="275.1" y="156.5" text-anchor="start" style="fill:var(--ink)">8, 48, 384 (the paper)</text><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The order of B_d is 2^d d!. The paper’s three quoted constants sit on the curve; the "fixed constant" is fixed only once d is.</figcaption></figure>
<!-- /fig:order -->

**The DR Code numbers are internally consistent.** The paper's group there is C₃ × C₃ ⋊ D₄, whose order is 9 × 8 = **72**, as stated. Burnside's lemma gives a free one-sided check on the layout count: the number of orbits is at least (number of layouts) / (group order) = 2592/72 = **36 exactly**, with equality only if no layout at all is fixed by a non-identity symmetry. Since a uniform layout is fixed by the whole group whenever it is in the set, the true number of classes is strictly more than 36. A paper reporting fewer than 36 classes for 2592 layouts under a group of order 72 would be reporting an impossibility; this one is in the clear.

## How we made the graphs

The charts and every number come from `scripts/blog-figures/hyperoctahedral-grid-labellings-burnside.mjs` in fibub's public code. It calls, from `src/lib/sci/burnside-counting.ts` (the maths behind the [[burnside-counting]] tool):

- `burnside(perms, q)` for the exact number of labellings up to symmetry, in big integers, so q^27 and larger are exact;
- `burnsideSum(perms, q)` for the unaveraged sum, which is what lets us split the saving by symmetry;
- `classes(perms, names, q)` for the census by cycle type and the fixed-colouring count of each;
- `cycleIndexText(perms)` for the printed cycle index;
- `naive(n, q, g)` for the q^n/|G| estimate the exact count is compared with;
- `square(m, flips)` for the tool's own 3×3 board, used as the control on our group construction.

The permutation list for B_d acting on the cells of a d-dimensional grid is **ours** (the tool ships rings, cube faces, cube corners, cube edges, square boards and tic-tac-toe, but no m×m×m grid of cells). The group orders, the cycle-index shape, the DR Code's order 72 and its 2592 layouts come from the paper's text.

## How we test the maths

On every change to fibub, `tests/eqviz2/burnside-counting.mjs` pins the counting engine against published sequences: binary necklaces (OEIS A000031), binary bracelets (A000029), cube faces up to rotation 1, 2, 10, 57, 240 (A047780), 23 for cube corners in two colours, 218 for cube edges, and **102** and 140 for 3×3 black-and-white boards with and without flips.

New with this article, `tests/sci-tools/burnside-counting.mjs` pins the hyperoctahedral case:

- the constructed group B_d on the cells of an m^d grid must have order 2^d·d! — 8, 48 and 384 for d = 2, 3, 4 — which is the paper's own list;
- our B_2 on a 3×3 grid must give the same 102 two-colour orbits as the tool's own `square(3, true)`, so the construction is validated, not assumed;
- B_3 on 27 cells with two labels must give exactly 2,852,288 orbits from a Burnside sum of 136,909,824, with the identity's share times 48 reproducing the labellings-per-orbit to one part in 10¹²;
- the saving must stay strictly below the group order for every q, and rise with q, which is the article's point in one line.

## Check it yourself

On the [[burnside-counting]] tool page:

1. Set *Thing to colour* to **Square board**, *Size* to **3** and *Colours* to **2**, and tick **Allow flips of the board**.
2. Read *Patterns (Burnside)* **102**, and the working beside it, **816 / 8**: the Burnside sum over the eight symmetries divided by eight.
3. Read *Turns only* **140** against *Turns and flips* **102** — merging mirror images loses 38 patterns.
4. Divide 512 (which is 2⁹) by 102 to get **5.02**: the real saving, against a group of order 8.
5. Now set *Colours* to **5**. *Patterns (Burnside)* reads **252,375**, and 5⁹/252,375 = **7.74**: closer to 8, exactly as Figure 1 shows.
6. The *Cycles* and *Fixed colourings each* table shows where the sum comes from, one row per cycle type. The three-dimensional grid is not one of the tool's objects, so the 27-cell numbers above came from the same functions run in our script.

## What researchers can use it for

- **Price a symmetry reduction before implementing it**: Burnside's lemma gives the exact saving, and it is always less than the group order ([[burnside-counting]]).
- **Sanity-check a reported class count** against the lower bound (number of objects)/(group order), which costs one division.
- **Read a cycle index as a census** of which symmetries do the work: `classes` shows that in three dimensions nine reflections carry almost all of the non-identity contribution.
- **Decide when canonicalisation stops being cheap**: 2^d·d! passes a million by dimension 8.
- **Teach the gap between "up to symmetry" and "divide by the group"**, which the 3×3 two-colour case makes vivid at 102 instead of 64.

## The fine print

- The paper's tables were published as images and its results section was not readable in our fetch, so **no count here is compared with a count of the paper's**. What we checked is the group order, the cycle-index formula and the internal consistency of the DR Code numbers.
- The permutation action of B_d on grid cells is our construction. Its validation is that it reproduces the tool's own square-board group and the standard count 102.
- The group B_d acts on an m^d grid for any m ≥ 2; for odd *m* the centre cell is fixed by every symmetry, which is visible in the cycle index and slightly raises the orbit count.
- The lower bound 36 for the DR Code is a bound, not the answer. We do not know the paper's layout set, so we cannot compute its orbit count.
- The MDPI page's own rights metadata says CC BY 3.0; Crossref records CC BY 4.0, and MDPI is known to report 3.0 for 4.0 articles. We used the Crossref value.
