---
title: "A 2026 transportation-problem method reaches the optimum cost of 1780 on its 4 by 5 example, and the solver confirms it"
summary: "A new starting rule for the transportation problem is shown on one 4 by 5 example, where it lands on 1780. We re-solve that table, compare the classic starts and find a missing term in the printed sum."
tools: [transportation-assignment, lp-solver, hypothesis-tests]
updated: 2026-11-30
sources:
  - "Bunyamin, R. F., Amaliah, B. and Saikhu, A. (2026), A Cost Supply Method for Finding an Initial Basic Feasible Solution of the Transportation Problem, Engineering, Technology & Applied Science Research 16(2): 33024-33030, doi:10.48084/etasr.16468 (published 23 March 2026). Licence CC BY 4.0 (the article page states it and the Crossref record carries it, both checked on 2026-11-30). No retraction or correction in the Crossref record (no update-to field)."
  - "Values used from the paper's text (facts only): its balanced 4 by 5 example (benchmark case N32 from its reference 20) with the unit costs, supplies and demands recomputed here, the claimed optimum and Cost-Supply-Method start of 1780, a competing start of 1820, the Table VI allocation, and the summary figures over 42 test cases (78.57 % optimal starts against 52.38 % for Vogel's method; mean deviation 0.87 % against 4.21 %)."
  - "The per-case table of the 42 test cases is not printed in the paper (it points to an outside data page we could not read), so only the one worked example is rechecked here."
paper:
  title: "A Cost Supply Method for Finding an Initial Basic Feasible Solution of the Transportation Problem"
  authors: "Bunyamin RF, Amaliah B, Saikhu A"
  journal: "Engineering, Technology & Applied Science Research"
  year: 2026
  doi: "10.48084/etasr.16468"
  url: "https://etasr.com/index.php/ETASR/article/view/16468"
  licence: "CC BY 4.0"
  reviewed: true
---

A transportation problem asks how to ship goods from several sources to several destinations at the lowest total cost, given what each source can send and each destination needs. Every solution method starts from some feasible plan and improves it, and a better starting plan saves steps. A 2026 paper in *Engineering, Technology & Applied Science Research* proposes a new starting rule, the Cost-Supply Method, and reports that over 42 test cases it begins at the optimum 78.57 % of the time, against 52.38 % for the classic Vogel's method. Here we re-solve the one example the paper prints in full and check its numbers. The [[transportation-assignment]] solver does the arithmetic, the [[lp-solver]] solves the same problem as a linear programme, and the [[hypothesis-tests]] page can test whether a gap between two such success rates is bigger than chance.

## The paper in brief

The new rule scores each source row by a "cost-supply" value that mixes its costs with how much it can supply, then fills the highest-impact rows first, and finally repairs the plan with a move or two. The authors compare it with several published starting rules (Vogel's method and others) on 42 balanced test cases: 32 benchmark problems, 5 synthetic and 5 from real settings. The summary numbers are the 78.57 % optimal starts and 0.87 % average cost deviation from the optimum for the new rule, against 52.38 % and 4.21 % for Vogel's method.

The only worked example in the text is a balanced table of 4 sources and 5 destinations. Supplies are 100, 90, 80 and 70, demands are 60, 40, 90, 70 and 80 (340 units either way), and the unit costs are 4, 4, 9, 10, 13 for source 1; 7, 9, 8, 10, 4 for source 2; 9, 3, 7, 10, 6 for source 3; and 11, 4, 10, 6, 9 for source 4. The paper says the new rule's starting plan costs **1780**, which it states is the optimum, and that a competing rule gives 1820. Its final allocation (its Table VI) sends 60 and 40 units from source 1 to destinations 1 and 2, 10 and 80 units from source 2 to destinations 3 and 5, 80 units from source 3 to destination 3 and 70 units from source 4 to destination 4.

## Checked with the tools

**Step 1: the optimum.** We typed the table into the Transportation solver. Whatever start we choose, the improvement stage ends at a total cost of **1780**, so the paper's claimed optimum is right. The plan the solver ends with is exactly the one in the paper's Table VI, and that plan costs 60 × 4 + 40 × 4 + 10 × 8 + 80 × 4 + 80 × 7 + 70 × 6 = 1780. At that plan every unused route has a reduced cost of at least zero, which is the proof of optimality used by the MODI method.

**Step 2: the classic starting plans.** The three classic starts from the tool cost different amounts: northwest corner **2510**, least cost **1820** and Vogel's approximation **1820**. So the "competing" 1820 in the paper is the cost of both of those two rules here, and the new rule's 1780 is 40 below them and already optimal. From the northwest-corner start the MODI method needs 5 steps (three of them move nothing, a sign of a degenerate plan), and from least cost and Vogel it needs 1 step. The paper does not print Vogel's cost for this example, so the 1820 for Vogel is our own recomputation.

<!-- fig:starts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Starting-plan costs for the paper's 4 by 5 example: northwest corner 2510, least cost 1820 and Vogel 1820, against the optimum of 1780." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cost of the starting plan, example N32</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cost of the starting plan, example N32</text><line x1="58" x2="546" y1="223.7" y2="223.7" style="stroke:var(--line)"/><text x="52" y="227.7" text-anchor="end" style="fill:var(--muted)">1.75e+3</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">2.25e+3</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">2.5e+3</text><line x1="139.3" x2="139.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="139.3" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="464.7" x2="464.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="464.7" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Start rule (0 northwest corner, 1 least cost, 2 Vogel)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total cost</text><line x1="58" x2="546" y1="217.7" y2="217.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="212.7" text-anchor="end" style="fill:var(--muted)">optimum 1780</text><circle cx="139.3" cy="70.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="209.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="209.6" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Cost of the plan each classic starting rule gives for the paper's example, worked out by the transportation solver.</figcaption></figure>
<!-- /fig:starts -->

<!-- fig:steps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Total cost after each MODI step from the northwest-corner start: 2510, 2510, 2510, 2020, 2020, 1780." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Northwest corner start, improved step by step</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Northwest corner start, improved step by step</text><line x1="58" x2="546" y1="223.7" y2="223.7" style="stroke:var(--line)"/><text x="52" y="227.7" text-anchor="end" style="fill:var(--muted)">1.75e+3</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">2.25e+3</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">2.5e+3</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="155.6" y="271" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="253.2" x2="253.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="253.2" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="350.8" x2="350.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="350.8" y="271" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="448.4" x2="448.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="448.4" y="271" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">MODI step</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total cost</text><line x1="58" x2="546" y1="217.7" y2="217.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="212.7" text-anchor="end" style="fill:var(--muted)">optimum 1780</text><path d="M58 70.3L155.6 70.3L253.2 70.3L350.8 169.2L448.4 169.2L546 217.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="70.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="70.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="70.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="169.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="169.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="217.7" r="4" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Starting from the northwest corner, five MODI steps (three of them move no goods and leave the cost unchanged) reach the optimum.</figcaption></figure>
<!-- /fig:steps -->

**Step 3: a missing term in the printed total.** The paper writes the final cost as (4 × 60) + (4 × 40) + (8 × 10) + (7 × 80) + (6 × 70) = 1780. Adding those five products gives **1460**, not 1780. The difference, **320**, is exactly 4 × 80, the 80 units sent from source 2 to destination 5 at unit cost 4, which the table lists but the written sum leaves out. The allocation table and the total are both right; only the line of arithmetic dropped a term. It does not change any conclusion, but it is the kind of slip a recomputation catches at once.

**Step 4: is the plan the only optimum?** At the optimal plan the unused route from source 2 to destination 4 has a reduced cost of exactly zero. That usually means another plan of the same cost exists, so "the optimal plan" can be one of several ties, while "the optimal cost" of 1780 is unique. The paper's claim concerns the cost, so it stands.

## How we made the graphs

The script `scripts/blog-figures/transportation-cost-supply-method-4x5-example-optimum-1780.mjs` calls `solveTransport` (with the northwest, least-cost and Vogel starts) and `potentials` from `src/lib/sci/transport.ts`, the maths of the [[transportation-assignment]] solver. The costs, supplies and demands are the paper's printed example; everything else is computed.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/transportation-assignment.mjs` on every change; it checks the starts, the MODI steps and the optima of a made-up example against scipy's linear programming. New with this article: the paper's 4 by 5 table must give starting costs of 2510, 1820 and 1820, an optimum of 1780 from all three, steps of 5, 1 and 1, the allocation of the paper's Table VI, and a reduced cost of zero on the route from source 2 to destination 4.

## Check it yourself

On the [[transportation-assignment]] page, choose the transportation problem and enter this table (supply in the last column, demand in the last row):

| | D1 | D2 | D3 | D4 | D5 | Supply |
|---|---|---|---|---|---|---|
| S1 | 4 | 4 | 9 | 10 | 13 | 100 |
| S2 | 7 | 9 | 8 | 10 | 4 | 90 |
| S3 | 9 | 3 | 7 | 10 | 6 | 80 |
| S4 | 11 | 4 | 10 | 6 | 9 | 70 |
| Demand | 60 | 40 | 90 | 70 | 80 | |

1. Pick **Northwest corner** as the starting plan: the starting cost is **2510** and the optimum reached is **1780** after 5 steps.
2. Pick **Least cost**, then **Vogel**: both start at **1820** and need 1 step to reach **1780**.
3. Read the final allocation: S1 sends 60 to D1 and 40 to D2, S2 sends 10 to D3 and 80 to D5, S3 sends 80 to D3, S4 sends 70 to D4.

## What researchers can use it for

- **Audit a new heuristic**: a method that claims a good starting plan can be checked cell by cell against the exact optimum.
- **Teach the cost of a bad start**: the same table needs 5 improvement steps from one start and 1 from another.
- **Catch slips in written arithmetic**: re-adding a printed total costs seconds and found a dropped term here.
- **Compare success rates**: the 78.57 % against 52.38 % comes from 42 cases, so [[hypothesis-tests]] can show how large a gap that sample size supports.

## The fine print

- We rechecked one example out of the paper's 42. Its headline numbers (78.57 %, 0.87 %) rest on a per-case table that is not printed in the paper, so we neither confirm nor dispute them.
- The summary tables in the paper show small count inconsistencies of their own (for example group counts adding to 43 for a 42-case study); we mention it but did not investigate.
- One worked example cannot show that a method is better on average. It shows only that the arithmetic of this case is right.
- The optimal plan may not be unique, as Step 4 shows; the cost is.
