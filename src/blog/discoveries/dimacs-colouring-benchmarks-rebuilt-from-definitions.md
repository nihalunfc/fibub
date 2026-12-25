---
title: "DIMACS colouring benchmarks rebuilt, and their exact chromatic numbers"
summary: "A 2024 ETASR paper compares five graph-colouring metaheuristics on 25 DIMACS instances. Eight of those graphs are defined by their names, so we rebuilt them, matched every vertex and edge count, and proved the chromatic number of seven."
tools: [graph-colouring, graph-algorithms, combinatorics-calculator, graph-spectra, ramsey-theory]
updated: 2026-12-08
sources:
  - "Chemaa, S., Kout, A., Djelloul, H. and Harrag, N. (2024), Parallel Discrete Harmony Search Algorithm for the Graph Coloring Problem, Engineering, Technology & Applied Science Research 14(5): 17317-17323, doi:10.48084/etasr.8565. Licence CC BY 4.0, from the verbatim line on the article page (\"Licensed under a CC-BY 4.0 license | Copyright (c) by the authors\"); no retraction or correction notice; checked 2026-12-08."
  - "Values used here, all from the paper's Table I: the vertex count, edge count, listed chromatic number and the colours each of the five compared methods found, for the rows myciel3, myciel4, myciel5, myciel6, queen5_5, queen6_6, queen7_7 and queen8_8."
  - "Mycielski, J. (1955), Sur le coloriage des graphes, Colloquium Mathematicum 3: 161-162 (the construction that turns a graph into a triangle-free graph with one more colour). Brélaz, D. (1979), New methods to color the vertices of a graph, Communications of the ACM 22(4): the DSatur ordering. Brooks, R. L. (1941), On colouring the nodes of a network: the maximum-degree bound."
  - "The DIMACS graph-colouring instance set (Second DIMACS Implementation Challenge, 1992-93) supplies the names myciel3-6 and queen5_5 to queen8_8; the graphs themselves are rebuilt here from the published definitions of the Mycielski construction and the queen graph, not downloaded."
paper:
  title: "Parallel Discrete Harmony Search Algorithm for the Graph Coloring Problem"
  authors: "Chemaa S, Kout A, Djelloul H, Harrag N"
  journal: "Engineering, Technology & Applied Science Research"
  year: 2024
  doi: "10.48084/etasr.8565"
  url: "https://etasr.com/index.php/ETASR/article/download/8565/4129/35156"
  licence: "CC BY 4.0"
  reviewed: true
---

Almost every paper on graph colouring ends with the same kind of table: a list of DIMACS benchmark graphs, how many vertices and edges each has, the chromatic number everyone agrees on, and how many colours each competing method managed. The table is usually impossible for a reader to check, because the graphs live in files. But some of those graphs are defined entirely by their names. `myciel5` is the Mycielski construction applied five times; `queen8_8` is the squares of a chessboard joined when a queen can move between them. Build them from the definition and the whole row becomes checkable — and once the graph is in hand, so is the chromatic number itself. That is what the [[graph-colouring]] tool does, and it settled seven of the eight rows exactly. For the structure of the same graphs as graphs, see [[graph-algorithms]]; for their eigenvalues, [[graph-spectra]]; for the counting side, [[combinatorics-calculator]].

## The paper in brief

The paper introduces PDHSCol, a parallel version of discrete harmony search for colouring graphs, and compares it against four published methods (BCSCol, BBCol, FWOA and GGCADFS) on 25 DIMACS instances. Table I lists, for each instance, the vertices, the edges, the chromatic number taken as known, and the best colouring each method found.

The eight rows we can rebuild are:

- **myciel3 to myciel6.** The Mycielski construction takes a graph *G* on *n* vertices and *m* edges and builds a graph on 2*n* + 1 vertices and 3*m* + *n* edges: keep *G*, add a twin *uᵢ* for each vertex *vᵢ* joined to all the *neighbours* of *vᵢ*, then add one apex *w* joined to every twin. It raises the chromatic number by exactly one and never creates a triangle, which is how you get triangle-free graphs needing many colours. Starting from the 5-cycle gives the DIMACS family.
- **queen5_5 to queen8_8.** One vertex per square of an *n* × *n* board, with an edge whenever two squares share a row, a column or a diagonal. Colouring it properly means placing *n*² queens of *k* colours so no two of the same colour attack each other.

The paper's own figures for these eight rows are what we check.

## Checked with the tools

**All sixteen counts match.** Rebuilding from the definitions and counting:

| instance | vertices (paper) | edges (paper) |
|---|---|---|
| myciel3 | 11 (11) | 20 (20) |
| myciel4 | 23 (23) | 71 (71) |
| myciel5 | 47 (47) | 236 (236) |
| myciel6 | 95 (95) | 755 (755) |
| queen5_5 | 25 (25) | 160 (160) |
| queen6_6 | 36 (36) | 290 (290) |
| queen7_7 | 49 (49) | 476 (476) |
| queen8_8 | 64 (64) | 728 (728) |

The Mycielski rule 2*n* + 1 and 3*m* + *n*, started at the 5-cycle (5 vertices, 5 edges), gives 11/20, 23/71, 47/236, 95/755 — the paper's four rows in order, which also pins down that the family starts at *C*₅ rather than anywhere else. The queen counts come out of the board with no graph at all: *n* rows and *n* columns each contribute C(*n*,2) edges, and the two diagonal directions contribute 2·Σ C(*L*,2) over the diagonal lengths *L*, with the main diagonal counted once. For *n* = 8 that is 224 + 224 + 280 = 728.

That is a passing audit, and it is worth saying what it buys: it means the paper's Table I is a faithful copy of the standard instances, so its comparison columns can be trusted to be about the same graphs everybody else used.

**The exact chromatic numbers agree with the paper's listed values on every row we could settle.**

<!-- fig:chi -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="For each rebuilt benchmark: the colours DSatur uses, the exact chromatic number proved by the tool, the value the paper lists as known, and the clique number." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Colours needed: the paper's value, the tool's proof, and DSatur alone</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Colours needed: the paper's value, the tool's proof, and DSatur alone</text><line x1="58" x2="546" y1="263.1" y2="263.1" style="stroke:var(--line)"/><text x="52" y="267.1" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="192.1" y2="192.1" style="stroke:var(--line)"/><text x="52" y="196.1" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="156.6" y2="156.6" style="stroke:var(--line)"/><text x="52" y="160.6" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="121" y2="121" style="stroke:var(--line)"/><text x="52" y="125" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="85.5" y2="85.5" style="stroke:var(--line)"/><text x="52" y="89.5" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">14</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">m3</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">m4</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">m5</text><line x1="267.1" x2="267.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="267.1" y="289" text-anchor="middle" style="fill:var(--muted)">m6</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">q5</text><line x1="406.6" x2="406.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="406.6" y="289" text-anchor="middle" style="fill:var(--muted)">q6</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">q7</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">q8</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">benchmark (m = Mycielski, q = queen)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">colours</text><circle cx="58" cy="227.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="127.7" cy="209.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="197.4" cy="192.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="267.1" cy="174.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="336.9" cy="209.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="406.6" cy="138.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="476.3" cy="121" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="67.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><path d="M58 227.6L127.7 209.8L197.4 192.1L336.9 209.8L406.6 174.3L476.3 174.3L546 138.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="227.6" r="2" style="fill:var(--ink);opacity:1"/><circle cx="127.7" cy="209.8" r="2" style="fill:var(--ink);opacity:1"/><circle cx="197.4" cy="192.1" r="2" style="fill:var(--ink);opacity:1"/><circle cx="267.1" cy="174.3" r="2" style="fill:var(--ink);opacity:1"/><circle cx="336.9" cy="209.8" r="2" style="fill:var(--ink);opacity:1"/><circle cx="406.6" cy="174.3" r="2" style="fill:var(--ink);opacity:1"/><circle cx="476.3" cy="174.3" r="2" style="fill:var(--ink);opacity:1"/><circle cx="546" cy="138.8" r="2" style="fill:var(--ink);opacity:1"/><path d="M58 263.1L127.7 263.1L197.4 263.1L267.1 263.1L336.9 209.8L406.6 192.1L476.3 174.3L546 156.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 3"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">DSatur</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">exact</text><circle cx="194.2" cy="36" r="4" style="fill:var(--ink)"/><text x="205.2" y="40" style="fill:var(--muted)">paper</text><line x1="251.2" x2="263.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 3"/><text x="267.2" y="40" style="fill:var(--muted)">clique</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The exact chromatic number (solid) sits on the paper’s listed value at every benchmark we could settle. DSatur on its own is right on the Mycielski graphs and up to four colours too high on the queen graphs, which is what a search method is for. The clique number (dashed) is a useless lower bound on the Mycielski family: they are triangle-free, so it is 2 whatever the chromatic number.</figcaption></figure>
<!-- /fig:chi -->

| instance | paper lists | tool proves | search nodes |
|---|---|---|---|
| myciel3 | 4 | 4 | 27 |
| myciel4 | 5 | 5 | 849 |
| myciel5 | 6 | 6 | 377,373 |
| myciel6 | 7 | — (not settled) | — |
| queen5_5 | 5 | 5 | 0 |
| queen6_6 | 7 | 7 | 2,857 |
| queen7_7 | 7 | 7 | 5,597 |
| queen8_8 | 9 | 9 | 8,105,293 |

queen5_5 takes no search at all: a row of the board is a clique of 5, so five colours are needed, and the tool's DSatur pass finds a 5-colouring, so the lower and upper bounds meet before the branch and bound starts. queen8_8 is the other extreme: 8.1 million nodes and about three minutes.

**Where the easy bounds help and where they do not.** The two families fail in opposite directions, which is why a benchmark set contains both.

| instance | clique number | max degree | Brooks bound | degeneracy + 1 | χ |
|---|---|---|---|---|---|
| myciel3 | 2 | 5 | 5 | 4 | 4 |
| myciel4 | 2 | 11 | 11 | 6 | 5 |
| myciel5 | 2 | 23 | 23 | 9 | 6 |
| myciel6 | 2 | 47 | 47 | 13 | 7 |
| queen6_6 | 6 | 19 | 19 | 16 | 7 |
| queen8_8 | 8 | 27 | 27 | 22 | 9 |

The Mycielski graphs are triangle-free, so the clique number is 2 for all four however many colours they need: the standard lower bound is worthless, and the Brooks upper bound is far too generous. On the queen graphs the clique number is exactly *n* — a row of the board — and lands one short on the two even boards. So every row of this benchmark family is a graph where neither cheap bound decides the answer, which is the point of it.

**DSatur alone is right on one family and badly wrong on the other.** DSatur, the standard greedy order that always colours the most-constrained vertex next, gives 4, 5, 6 and 7 on the Mycielski graphs — the exact answers. On the queens it gives 5, 9, 10 and 13 against the true 5, 7, 7 and 9: up to four colours too many. That gap is exactly the room a metaheuristic like the paper's has to work in, and it says something useful about the benchmark set: a method can look excellent on the myciel rows while doing nothing a greedy order would not.

**The exact answers adjudicate the paper's own comparison.** With the chromatic numbers proved rather than quoted, the "best found" columns become verdicts:

- on **queen6_6** the paper's PDHSCol reaches 7, which we can now say is optimal, while all four comparison methods report 8;
- on **queen7_7** PDHSCol and FWOA reach the optimal 7; GGCADFS reports 10, three above optimal;
- on **queen8_8** only FWOA reaches the optimal 9. PDHSCol and BCSCol report 10, BBCol and GGCADFS 11. So this is the one rebuildable row where the paper's own method does not find the best colouring — and the value it reports, 10, is exactly what the colouring tool returns when its search budget runs out.

**The tool's first benchmark row is already one of its presets.** myciel3 is the Grötzsch graph. The tool ships it as an example, and its built-in version has 11 vertices, 20 edges and the same chromatic polynomial as the graph we built from the Mycielski rule — the same graph, in other words. That polynomial is

> P(G, k) = k¹¹ − 20k¹⁰ + 190k⁹ − 1130k⁸ + 4644k⁷ − 13693k⁶ + 29080k⁵ − 43455k⁴ + 43185k³ − 25402k² + 6600k

and it gives P(G, 3) = 0 (three colours are impossible), P(G, 4) = 12,480 and P(G, 5) = 574,200. The count of 4-colourings is a much stronger statement than "χ = 4", and no benchmark table carries it.

**Two rows are out of the tool page's reach, and it is worth being precise about why.** The page accepts up to 60 vertices, which rules out queen8_8 (64) and myciel6 (95). And the page gives the exact search a budget of 300,000 nodes, while myciel5 needs 377,373: on the page, myciel5 comes back as 6 colours *not proved optimal*, and only the library's own default budget of 3 million settles it.

<!-- fig:nodes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Branch-and-bound nodes used to prove each chromatic number optimal, against the number of vertices, with the tool page and library search budgets marked." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Search nodes needed to prove the answer optimal</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Search nodes needed to prove the answer optimal</text><line x1="58" x2="546" y1="248.2" y2="248.2" style="stroke:var(--line)"/><text x="52" y="252.2" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="218.9" y2="218.9" style="stroke:var(--line)"/><text x="52" y="222.9" text-anchor="end" style="fill:var(--muted)">10¹</text><line x1="58" x2="546" y1="189.7" y2="189.7" style="stroke:var(--line)"/><text x="52" y="193.7" text-anchor="end" style="fill:var(--muted)">10²</text><line x1="58" x2="546" y1="160.5" y2="160.5" style="stroke:var(--line)"/><text x="52" y="164.5" text-anchor="end" style="fill:var(--muted)">10³</text><line x1="58" x2="546" y1="131.3" y2="131.3" style="stroke:var(--line)"/><text x="52" y="135.3" text-anchor="end" style="fill:var(--muted)">10⁴</text><line x1="58" x2="546" y1="102.1" y2="102.1" style="stroke:var(--line)"/><text x="52" y="106.1" text-anchor="end" style="fill:var(--muted)">10⁵</text><line x1="58" x2="546" y1="72.9" y2="72.9" style="stroke:var(--line)"/><text x="52" y="76.9" text-anchor="end" style="fill:var(--muted)">10⁶</text><line x1="58" x2="546" y1="43.7" y2="43.7" style="stroke:var(--line)"/><text x="52" y="47.7" text-anchor="end" style="fill:var(--muted)">10⁷</text><line x1="140.9" x2="140.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="140.9" y="271" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="232.9" x2="232.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="232.9" y="271" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="325" x2="325" y1="254" y2="258" style="stroke:var(--muted)"/><text x="325" y="271" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="417.1" x2="417.1" y1="254" y2="258" style="stroke:var(--muted)"/><text x="417.1" y="271" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="509.2" x2="509.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="509.2" y="271" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">vertices</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">search nodes, log scale</text><line x1="58" x2="546" y1="88.2" y2="88.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="83.2" text-anchor="end" style="fill:var(--muted)">tool page budget</text><line x1="58" x2="546" y1="59" y2="59" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="54" text-anchor="end" style="fill:var(--muted)">library default</text><line x1="509.2" x2="509.2" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="505.2" y="44" text-anchor="end" style="fill:var(--muted)">60-vertex limit</text><circle cx="58" cy="206.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="168.5" cy="162.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="389.5" cy="85.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="186.9" cy="248.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="288.2" cy="147.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="407.9" cy="138.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="46.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Nodes of the branch-and-bound search needed to prove each answer optimal. Three of these cost almost nothing; myciel5 needs 377,373, just past what the tool page allows, and queen8_8 needs 8.1 million and 64 vertices, past both limits.</figcaption></figure>
<!-- /fig:nodes -->

myciel6 we could not settle at all within a reasonable run; the paper's 7 is consistent with everything we can see (DSatur reaches 7, and the Mycielski rule says χ must be one more than myciel5's proved 6), but we have not proved it with the tool and we do not claim it.

## How we made the graphs

The script is `scripts/blog-figures/dimacs-colouring-benchmarks-rebuilt-from-definitions.mjs`. It imports `makeGraph`, `edgesOf`, `maxDegree`, `degeneracy`, `brooks`, `dsatur`, `colourCount`, `chromatic`, `cliqueNumber`, `chromaticPolynomial`, `polyText`, `evalPoly`, `parseGraph`, `grotzschText` and `MAX_VERTICES` from `src/lib/sci/graph-colouring.ts`, which is the maths behind the Graph colouring tool. The two graph families are built in the script from their published definitions — a thirty-line Mycielski step and a four-loop queen-move test — and nothing is read from a DIMACS file.

Every number in the article is printed by that script. From the paper we take only Table I's four columns for those eight rows. The rebuilt graphs are **our construction**, and the vertex and edge counts matching the paper is the evidence that the construction is the standard one. The chromatic numbers, clique numbers, degeneracies, DSatur values, node counts and the chromatic polynomial are all the tool's own output.

The first chart puts the paper's listed chromatic number, the tool's proved value, DSatur's value and the clique number side by side. The second plots the branch-and-bound nodes against the vertex count on a log axis, with the tool page's budget, the library default and the 60-vertex limit marked.

## How we test the maths

`graph-colouring` is pinned in two places. `tests/eqviz2/graph-colouring.mjs` has held the long-standing checks: χ(K₅) = 5, χ of odd and even cycles, the Petersen graph at 3, the Grötzsch graph at 4 while triangle-free, the chromatic polynomials of trees, complete graphs and cycles, and P(Petersen, 3) = 120.

New with this article, in `tests/sci-tools/graph-colouring.mjs`: the Mycielski construction from *C*₅ must reproduce the DIMACS counts 11/20, 23/71, 47/236 and 95/755; the queen boards must give 25/160, 36/290, 49/476 and 64/728; the exact search must return χ = 4, 5, 6 for myciel3-5 and 5, 7, 7 for queen5_5, queen6_6 and queen7_7, all flagged `exact`; the Mycielski graphs must have clique number 2; and myciel3's chromatic polynomial must give P(G, 4) = 12,480 with P(G, 3) = 0. Those run on every change.

## Check it yourself

1. Open [[graph-colouring]].
2. In **Example** choose the Grötzsch graph. Under **Numbers** you should see 11 vertices, 20 edges and 4 colours, marked exact, with the note that the graph is triangle-free. That is the paper's myciel3 row.
3. In **Chromatic polynomial**, set *k* = 4. It reports 12,480 proper colourings.
4. Now build queen6_6 yourself. In **Your graph**, type the 290 edges as `1:1-1:2, 1:1-1:3, …` — or, faster, choose an example and then use **Join** on the canvas. The **Numbers** card gives 7 colours, exact, with the clique of 6 as the reason at least 6 are needed.
5. Compare the methods in the same card: **DSatur** reports 9 on queen6_6, **largest-first greedy** more, and only the exact search gets to 7. The paper's Table I lists 7 for this instance.
6. Try myciel5 (47 vertices). The tool gives 6 colours but will not mark them exact, because its page budget stops the proof short. That is a budget limit, not a wrong answer.

## What researchers can use it for

- **Proof-read a benchmark table before you publish it.** Any row whose graph is defined by its name — Mycielski, queen, complete, cycle, insertion, book — can be rebuilt and its vertex and edge counts checked in seconds with [[graph-colouring]]. A transcription slip in a benchmark table silently invalidates a whole comparison column.
- **Turn "known χ" into "proved χ" for the small rows.** Up to about 50 vertices the exact search settles the question, which makes the rest of the comparison meaningful instead of relative.
- **Show students why bounds are not enough.** The Mycielski family has clique number 2 and chromatic number up to 7; the queen family has a tight-looking clique bound that is still one short. Both are a couple of clicks in the tool.
- **Count colourings, not just colours.** The chromatic polynomial gives the number of proper *k*-colourings, which is what you want for counting timetables or frequency plans rather than just checking one exists.
- **Sanity-check a new heuristic cheaply.** If a method cannot match DSatur on the myciel rows, or cannot beat it on the queen rows, the benchmark set is telling you something before you run the big instances.

## The fine print

- The paper is open access under CC BY 4.0; the licence line is printed on the article page itself.
- The graphs here are **our reconstructions** from published definitions, not the DIMACS files. The vertex and edge counts agreeing with the paper on all eight rows is the evidence that they are the same graphs; it is strong evidence, not proof of isomorphism.
- We settled seven of the eight chromatic numbers. myciel6 is not settled here, and we make no claim about it beyond the paper's own value being consistent with what we can prove.
- Search-node counts and timings are from one machine and one implementation. They say something about this tool's limits, not about how hard the instances are in general.
- Nothing here is a judgement of the paper's algorithm. One row of one benchmark table is not a comparison, and the paper reports results on 25 instances of which we could rebuild eight.
