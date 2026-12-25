---
title: "A delivery-route study finds a 47.3 km route for five stops; the distance table confirms it is the shortest, but its totals disagree"
summary: "A 2023 case study uses Clarke and Wright savings to shorten delivery routes. We solve its printed 5-stop distance table exactly and check the saving it reports."
tools: [vehicle-routing, graph-algorithms, transportation-assignment]
updated: 2026-11-30
sources:
  - "Nurcahyo, R., Irawan, D. A. and Kristanti, F. (2023), The Effectiveness of the Clarke & Wright Savings Algorithm in Determining Logistics Distribution Routes (case study PT.XYZ), E3S Web of Conferences 426: 01107, doi:10.1051/e3sconf/202342601107 (published 15 September 2023). Licence CC BY 4.0 (the paper's own licence line and the Crossref record, both checked on 2026-11-30). No retraction or correction in the Crossref record (no update-to field) and no retraction mark in the PDF."
  - "Values used from the paper's text (facts only): its Table 1 distances in km between the depot A0 and stops A1 to A4 in one West Jakarta area; the route A0, A2, A1, A4, A3, A0 of 47.3 km; and the per-area route lengths printed in its Tables 2, 4 and 8 (before and after), with the total saving of 97.9 km and the 62.9 km per area it quotes."
  - "The paper prints no stop demands or vehicle capacity for the five-stop area; we assume one unit per stop and a vehicle that holds them all (our assumption)."
  - "The paper is older than the 2024 to 2026 papers we usually pick; it is used because it prints a complete distance table that a routing tool can solve exactly."
paper:
  title: "The Effectiveness of the Clarke & Wright Savings Algorithm in Determining Logistics Distribution Routes (case study PT.XYZ)"
  authors: "Nurcahyo R, Irawan DA, Kristanti F"
  journal: "E3S Web of Conferences"
  year: 2023
  doi: "10.1051/e3sconf/202342601107"
  url: "https://doi.org/10.1051/e3sconf/202342601107"
  licence: "CC BY 4.0"
  reviewed: true
---

A delivery company that sends one vehicle to several customers wants the shortest loop that visits them all and returns to the depot. A 2023 conference paper in *E3S Web of Conferences* reports how the Clarke and Wright savings algorithm, a classic way of merging single-stop trips into longer routes, shortened the daily routes of a logistics firm across six areas of Jakarta, saving 97.9 km. Its first area comes with a complete five-point distance table, so the route can be checked exactly. We solve it with the [[vehicle-routing]] tool, then add up the paper's own totals. Related questions about shortest paths and networks are in [[graph-algorithms]], and when goods go from several sources to several destinations the [[transportation-assignment]] solver takes over.

## The paper in brief

The company serves six areas, each from a depot, and the authors compare the drivers' habitual routes with routes found by a routing solver and by the savings algorithm. For the first area (West Jakarta) they print the distance in kilometres between the depot (A0) and four customers (A1 to A4): for example A0 to A1 is 19, A0 to A2 is 15.7, A1 to A4 is 3.4. The route they recommend is A0, A2, A1, A4, A3 and back to A0, which they give as **47.3 km**, and they say it saves 10 km against the original. Across all six areas they report total distance falling from **472.4 km** to **374.5 km**, a saving of **97.9 km** per working day.

## Checked with the tools

**Step 1: is 47.3 km right?** Adding the legs of the paper's route from its own table gives 15.7 + 8.8 + 3.4 + 5.3 + 14.1 = **47.3 km**. The legs are correct.

**Step 2: is it the shortest?** With four stops there are only 24 orders to try, and the tool's exact method (a dynamic programme over every subset of stops) agrees with trying all of them. The shortest loop is **47.3 km**, reached by the paper's order and its reverse and nothing else. The next best are 52.6 km and 53.1 km, and the longest order is 67.7 km. So the route in the paper is optimal for this table, not just a good one.

<!-- fig:orders -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Lengths of all 24 visiting orders of the four stops, from 47.3 km up to 67.7 km. Only the order the paper chose, and its reverse, reaches 47.3 km." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Length of every order of the four stops</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Length of every order of the four stops</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">70</text><line x1="77.5" x2="77.5" y1="254" y2="258" style="stroke:var(--muted)"/><text x="77.5" y="271" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="155.6" y="271" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="253.2" x2="253.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="253.2" y="271" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="350.8" x2="350.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="350.8" y="271" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="448.4" x2="448.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="448.4" y="271" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="526.5" x2="526.5" y1="254" y2="258" style="stroke:var(--muted)"/><text x="526.5" y="271" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Order, shortest to longest (24 in all)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Route length (km)</text><line x1="58" x2="546" y1="200" y2="200" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="195" text-anchor="end" style="fill:var(--muted)">optimum 47.3 km</text><circle cx="77.5" cy="200" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="97" cy="200" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="116.6" cy="160.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="136.1" cy="160.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="157.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="175.1" cy="157.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="194.6" cy="145.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="214.2" cy="145.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="233.7" cy="138.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="138.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="272.7" cy="137.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="292.2" cy="137.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="311.8" cy="111.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="331.3" cy="111.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="110.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="370.3" cy="110.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="389.8" cy="103.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="409.4" cy="103.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="428.9" cy="91.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="91.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="467.9" cy="88.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="487.4" cy="88.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="507" cy="49" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="526.5" cy="49" r="3.5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Length of all 24 orders of the four stops, from the vehicle routing tool's distance table. The dashed line is the shortest.</figcaption></figure>
<!-- /fig:orders -->

**Step 3: what the savings algorithm alone gives.** The standard savings merge, followed by no improvement, builds a route of **52.6 km** from this table with our assumed demands. The tool's improvement stage (2-opt, which reverses a stretch of the route when that shortens it, and or-opt, which moves a stop elsewhere) then finds the 47.3 km tour. The paper says its savings route also has 47.3 km; the plain merge depends on tie-breaking and on the demands and capacity, which the paper does not print for this area, so we do not call that a discrepancy.

**Step 4: the "before" route.** In the paper's Table 8, the initial route A0, A1, A2, A3, A4, A0 is listed at 47.3 km. Adding its legs from the same distance table gives 19 + 8.8 + 12.3 + 5.3 + 17 = **62.4 km**. The paper's Table 2 gives this first area's starting distance as 57.3 km, and the text says the saving is 10 km (57.3 minus 47.3). Measured on the order Table 8 lists, the saving from the optimal route would be **15.1 km**, or 24 %. The same table gives three different "before" figures for one area (62.4, 57.3 and 47.3), so the first row of the before-and-after comparison is uncertain.

**Step 5: the six-area totals.** The rows of the paper's tables add up as printed: Table 2's six areas sum to **472.4 km**, Table 8's to **409.5 km**, and the "after" Table 4's to **374.5 km**. But the two "before" totals differ by 62.9 km, and the saving is 97.9 km against one and **35.0 km** against the other. Also, 97.9 km over six areas is **16.3 km** per area; the 62.9 km per area the text quotes matches neither (62.9 is, however, exactly the gap between the two "before" totals). The headline saving therefore depends on which of the two before tables is right, and we cannot tell from the printed numbers.

<!-- fig:totals -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="The before total is 472.4 km in one table and 409.5 km in another; the after total is 374.5 km. The saving is 97.9 km against the first and 35.0 km against the second." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Totals over the six areas as printed (km)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Totals over the six areas as printed (km)</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="198.5" y2="198.5" style="stroke:var(--line)"/><text x="52" y="202.5" text-anchor="end" style="fill:var(--muted)">350</text><line x1="58" x2="546" y1="143" y2="143" style="stroke:var(--line)"/><text x="52" y="147" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="87.5" y2="87.5" style="stroke:var(--line)"/><text x="52" y="91.5" text-anchor="end" style="fill:var(--muted)">450</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">500</text><line x1="139.3" x2="139.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="139.3" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="464.7" x2="464.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="464.7" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Table (0 Table 2 before, 1 Table 8 before, 2 after)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total distance (km)</text><circle cx="139.3" cy="62.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="132.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="171.3" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The three totals the paper prints for the six areas, summed from its own rows.</figcaption></figure>
<!-- /fig:totals -->

## How we made the graphs

The script `scripts/blog-figures/clarke-wright-delivery-routes-west-jakarta-5-node-matrix-47-3-km.mjs` calls `exact`, `heuristic` and `routeLength` from `src/lib/sci/vrp.ts`, the maths of the [[vehicle-routing]] tool, with the paper's distance table. The demands (one unit per stop) and the capacity (enough for all four) are **our assumptions**. The six-area totals are the paper's printed numbers added up by the script.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/vehicle-routing.mjs` on every change; it checks route order against every permutation and the exact plan against an integer programme. New with this article: the paper's 5-point table must give an exact optimum of 47.3 km on the order 3, 4, 1, 2 (the paper's route reversed), a longest order of 67.7 km, and a length of 62.4 km for the order A1, A2, A3, A4.

## Check it yourself

On the [[vehicle-routing]] tool, give the distances as a table (not map coordinates) with the depot first:

| | A0 | A1 | A2 | A3 | A4 |
|---|---|---|---|---|---|
| A0 | 0 | 19 | 15.7 | 14.1 | 17 |
| A1 | 19 | 0 | 8.8 | 6.3 | 3.4 |
| A2 | 15.7 | 8.8 | 0 | 12.3 | 13.1 |
| A3 | 14.1 | 6.3 | 12.3 | 0 | 5.3 |
| A4 | 17 | 3.4 | 13.1 | 5.3 | 0 |

1. Give every stop a demand of 1, a capacity of 100 and 1 vehicle.
2. Read the exact plan: one route of **47.3 km** visiting A3, A4, A1, A2 (the paper's route in reverse).
3. For the "before" order, add the legs by hand from the table: A0-A1-A2-A3-A4-A0 is 19 + 8.8 + 12.3 + 5.3 + 17 = **62.4 km**.

## What researchers can use it for

- **Audit a route claim**: for up to 12 stops the exact answer is instant, so a published "optimal" route can be proved or disproved.
- **Check the baseline**: re-add the legs of the "before" route; a saving is only as good as that starting number.
- **Teach heuristics**: the same five-point table shows a savings merge (52.6 km) and a 2-opt repair (47.3 km).
- **Sum your own tables**: the six-area totals add up row by row, yet two before-tables disagree, which only a cross-check shows.

## The fine print

- Our exact answer is for the five-point table with assumed demands; the paper's other five areas print only their totals, so we could not check them route by route.
- The paper's text refers to a figure for the initial route that we could not see, so our reading of the "before" order comes from its Table 8.
- Distances come from the paper as printed; real road distances can differ by direction, and this table is symmetric.
- This is a case study of one firm, not a claim about the savings algorithm in general.
