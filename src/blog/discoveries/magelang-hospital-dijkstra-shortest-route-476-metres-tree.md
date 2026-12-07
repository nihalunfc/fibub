---
title: "A 476 m hospital route rechecked: the roads Dijkstra never uses"
summary: "A 2024 case study routes an ambulance trip in Magelang, Indonesia with Dijkstra's algorithm and reports 0.476 km. Rebuilding its road network in fibub's graph tool reproduces that exactly, shows which printed road no shortest route touches, and shows how far the answer is from changing."
tools: [graph-algorithms, network-metrics, vehicle-routing]
updated: 2026-12-07
sources:
  - "Kurniawan, F., Widyanto, R. A. and Sukmasetya, P. (2024), Dijkstra Algorithm Implementation to Determine the Shortest Route to Hospital: A Case Study in Magelang District Indonesia, E3S Web of Conferences 500: 01004 (INTERCONNECTS 2023), doi:10.1051/e3sconf/202450001004. Licence: the article page states it is 'distributed under the terms of the Creative Commons Attribution License 4.0' (CC BY 4.0), checked on e3s-conferences.org, 2026-12-07. Values used here: the six road lengths stated in its text (A-B 0.133, B-C 0.182, C-D 0.183, D-E 0.082, B-E 0.245, E-H 0.098 km), the reported route A - B - E - H and its total of 0.476 km, and the sentence that gives the E-H road as 0.98 km."
  - "Dijkstra, E. W. (1959), A note on two problems in connexion with graphs, Numerische Mathematik 1: 269-271 (the algorithm itself); Kruskal, J. B. (1956), Proc. Amer. Math. Soc. 7: 48-50 (the minimum spanning tree). Standard methods, not taken from the paper."
paper:
  title: "Dijkstra Algorithm Implementation to Determine the Shortest Route to Hospital: A Case Study in Magelang District Indonesia"
  authors: "Kurniawan F, Widyanto RA, Sukmasetya P"
  journal: "E3S Web of Conferences"
  year: 2024
  doi: "10.1051/e3sconf/202450001004"
  url: "https://doi.org/10.1051/e3sconf/202450001004"
  licence: "CC BY 4.0"
  reviewed: true
---

Getting to a hospital quickly is a shortest-path problem, and shortest-path problems have an exact answer: Dijkstra's algorithm finds the true minimum, not an estimate, whenever no road has a negative length. That makes any published routing result checkable by anyone who has the road lengths. A 2024 case study from Magelang District in Indonesia prints six of them and reports a 0.476 km route to the hospital. Rebuilding that network in [[graph-algorithms]] reproduces the number exactly — and then says three further things the paper does not: which printed road no shortest route from the start ever uses, how much longer the cheapest road network to *build* would be to *travel*, and how far the published answer sits from flipping to the other route. For centrality measures on the same network see [[network-metrics]], and for the multi-stop version of the problem, [[vehicle-routing]].

## The paper in brief

The study treats a corner of the Magelang road network as a graph: junctions are nodes, lettered A onwards, and roads are edges whose weights are their lengths in kilometres. The starting point is A and the hospital is H. The text gives six road lengths: A–B 0.133, B–C 0.182, C–D 0.183, D–E 0.082, B–E 0.245 and E–H 0.098 km. It also mentions a road from A to F as an option, but prints no length for it.

Dijkstra's algorithm is then run and the answer reported is **A → B → E → H, 0.476 km**, with the paper's own table showing it as 0.133 + 0.245 + 0.098.

One sentence in the body gives the E–H road as **0.98 km** instead of 0.098. The table and the conclusion both use 0.098, so one of the two is a slip of a decimal point, and the first thing worth doing is settling which.

## Checked with the tools

[[graph-algorithms]] takes an edge list — one road per line, as `from to weight` — builds the graph and runs Dijkstra from any node to any other, printing not only the winning route but the distance label of every node and the road each label came through. That table is the algorithm's actual working, and it is where the extra findings are.

Typing the six roads in and running **Shortest path (Dijkstra)** from A to H gives:

| Node | Shortest distance from A (km) | Reached through | Route |
| --- | --- | --- | --- |
| A | 0.000 | — | A |
| B | 0.133 | A | A → B |
| C | 0.315 | B | A → B → C |
| E | 0.378 | B | A → B → E |
| D | 0.460 | E | A → B → E → D |
| H | **0.476** | E | **A → B → E → H** |

The headline figure reproduces exactly: **0.476 km by the route the paper reports**, so the paper's arithmetic and its conclusion both stand. The slip is in the body sentence: with E–H at 0.98 km the same route is still the best one, but the total becomes 1.358 km, which contradicts the paper's own table and conclusion, and 0.98 km would also make that one road longer than the other five put together (0.825 km). 0.098 km is the right reading, and it fits the scale of the rest (82 to 245 m between junctions).

### Only two routes exist, and the gap between them is large

<!-- fig:routes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Cumulative distance along the two possible routes from the start to the hospital. The published route reaches the hospital after three roads and 0.476 km; the only alternative takes five roads and 0.678 km." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The only two routes the printed roads allow</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The only two routes the printed roads allow</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="188.7" y2="188.7" style="stroke:var(--line)"/><text x="52" y="192.7" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="135.3" y2="135.3" style="stroke:var(--line)"/><text x="52" y="139.3" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="82" y2="82" style="stroke:var(--line)"/><text x="52" y="86" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="155.6" y="259" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="253.2" x2="253.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="253.2" y="259" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="350.8" x2="350.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="350.8" y="259" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="448.4" x2="448.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="448.4" y="259" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Roads travelled</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Distance from the start (km)</text><path d="M58 242L155.6 206.5L253.2 141.2L350.8 115.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L155.6 206.5L253.2 158L350.8 109.2L448.4 87.3L546 61.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">A – B – E – H (0.476 km)</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="272.8" y="40" style="fill:var(--muted)">A – B – C – D – E – H (0.678 km)</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Cumulative distance along the two routes the printed road lengths allow. The published route reaches the hospital after three roads and 0.476 km; the only alternative needs five roads and 0.678 km, 42.4 % further.</figcaption></figure>
<!-- /fig:routes -->

With these six roads there are exactly two ways from A to H: the published three-road route, and the five-road detour A → B → C → D → E → H at **0.678 km**, which is **42.4 % further**. The published answer is not a close call.

### One printed road is used by no shortest route at all

Look at the "reached through" column. Node D is reached through E, not through C — because A → B → E → D is 0.460 km while A → B → C → D is 0.498 km. So the **C–D road (0.183 km) appears in no shortest route from A to anywhere**. A reader of the paper's table cannot tell this, because the table lists only the winning path's own road lengths. If the question is purely "how do people get from A to the hospital", that road could be closed without changing a single answer.

That is not the same as saying the road is useless, and the contrast is the interesting part:

| Network | Total length (km) | Roads left out |
| --- | --- | --- |
| All six printed roads | 0.923 | — |
| Shortest-path tree from A | 0.740 | C–D |
| Minimum spanning tree (Kruskal) | **0.678** | B–E |

The cheapest set of roads that still connects all six junctions is 0.678 km and it **drops B–E** — the very road that makes the fast route fast. Travel A to H on the spanning tree alone and the trip is 0.678 km, 42.4 % longer. The network that is cheapest to build and the network that is quickest to travel differ by one road and disagree about which one to keep. That is a standard but badly under-appreciated point in infrastructure planning, and here it falls straight out of two runs of the same tool.

### How far the answer is from changing

<!-- fig:switch -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The shortest distance from the start to the hospital as the length of the direct B to E road is varied. It rises with that road until 0.447 km, after which the five-road route takes over and the answer stops changing." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where the answer would change</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where the answer would change</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="156.3" y2="156.3" style="stroke:var(--line)"/><text x="52" y="160.3" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="78.6" y2="78.6" style="stroke:var(--line)"/><text x="52" y="82.6" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="139.3" y="251" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="220.7" x2="220.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="220.7" y="251" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">0.3</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="464.7" x2="464.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="464.7" y="251" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">0.6</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Length of the B–E road (km)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Shortest distance A to H (km)</text><line x1="58" x2="546" y1="48.3" y2="48.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="43.3" text-anchor="end" style="fill:var(--muted)">the long way round</text><line x1="257.3" x2="257.3" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="253.3" y="44" text-anchor="end" style="fill:var(--muted)">as published</text><line x1="421.6" x2="421.6" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="425.6" y="44" text-anchor="start" style="fill:var(--muted)">route switches</text><path d="M58 222L66.1 218.1L74.3 214.2L82.4 210.3L90.5 206.4L98.7 202.5L106.8 198.7L114.9 194.8L123.1 190.9L131.2 187L139.3 183.1L147.5 179.2L155.6 175.3L163.7 171.5L171.9 167.6L180 163.7L188.1 159.8L196.3 155.9L204.4 152L212.5 148.2L220.7 144.3L228.8 140.4L236.9 136.5L245.1 132.6L253.2 128.7L261.3 124.8L269.5 121L277.6 117.1L285.7 113.2L293.9 109.3L302 105.4L310.1 101.5L318.3 97.6L326.4 93.8L334.5 89.9L342.7 86L350.8 82.1L358.9 78.2L367.1 74.3L375.2 70.5L383.3 66.6L391.5 62.7L399.6 58.8L407.7 54.9L415.9 51L424 48.3L432.1 48.3L440.3 48.3L448.4 48.3L456.5 48.3L464.7 48.3L472.8 48.3L480.9 48.3L489.1 48.3L497.2 48.3L505.3 48.3L513.5 48.3L521.6 48.3L529.7 48.3L537.9 48.3L546 48.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. How far the answer is from changing. Lengthening the direct B–E road moves the shortest distance up along the sloping line until 0.447 km, where the five-road route takes over. The published 0.245 km sits 0.202 km inside that margin.</figcaption></figure>
<!-- /fig:switch -->

Re-running Dijkstra with the B–E road set to every length from 0 to 0.6 km shows where the answer would flip. Up to **0.447 km** the published route wins and the total is simply 0.231 + (B–E). Beyond that the five-road detour takes over and the answer sticks at 0.678 km. The published 0.245 km sits 0.202 km — a factor of 1.82 — inside that margin, so a survey error, a one-way restriction or a road-centreline-versus-kerb difference of a few tens of metres cannot change the conclusion.

### What the printed data cannot settle

The paper's claim is that this is the shortest route to the hospital. What the printed numbers support is narrower: it is the shortest route **over the six roads printed**. The text names a road from A to F and gives it no length, and F has no printed connection onward. For the published answer to be optimal over the whole network, every route through F must exceed 0.476 km — and two roads of the average printed length (0.154 km) total 0.308 km, 35 % *below* that. Nothing in the paper rules such a route out. Printing the full edge list, which is four lines of text, would have made the result verifiable; printing only the winning path's lengths does not.

| Paper says | Tool gives | Verdict |
| --- | --- | --- |
| Route A → B → E → H | same route | agrees |
| Total 0.476 km | 0.476 km | agrees |
| E–H = 0.98 km (body text) | makes the total 1.358 km | contradicts its own table |
| E–H = 0.098 km (table, conclusion) | gives 0.476 km | the right reading |
| (not stated) | alternative route 0.678 km, 42.4 % longer | — |
| (not stated) | C–D used by no shortest route from A | — |
| (not stated) | answer flips when B–E exceeds 0.447 km | — |

## How we made the graphs

The script is `scripts/blog-figures/magelang-hospital-dijkstra-shortest-route-476-metres-tree.mjs`, and every number above comes from running it.

- `parseGraph`, `dijkstra`, `pathTo`, `kruskal` and `closeness` from `src/lib/sci/graph.ts` are exactly the functions behind [[graph-algorithms]]: the same parser reads the edge list on the tool page, and the same `dijkstra` fills its distance table. Nothing here is a re-implementation.
- The only inputs are the six road lengths stated in the paper's text and the start and end nodes. The sweep in Figure 2 replaces one of them at a time; everything else is unchanged.
- **Our assumption**, stated plainly: that the six printed roads are the whole network the authors used. The article says where that assumption is load-bearing (the A–F road) rather than hiding it.
- No data is simulated and nothing is fitted. Every distance is a sum of stated road lengths.

## How we test the maths

`tests/sci-tools/graph-algorithms.mjs` pins this tool against worked examples from the literature: Dijkstra's own 1959 example, a textbook spanning-tree instance where Kruskal and Prim must agree on the total, a maximum-flow network where the flow equals the minimum cut, and betweenness and closeness values on small graphs that can be counted by hand.

New with this article, in the same file:

- the paper's six-road network gives distance labels 0.133, 0.315, 0.378, 0.460 and 0.476 km at B, C, E, D and H, with D reached through E;
- its minimum spanning tree weighs 0.678 km and leaves out B–E, while the shortest-path tree from A weighs 0.740 km and leaves out C–D.

`node tests/sci.mjs` runs these on every change.

## Check it yourself

1. Open [[graph-algorithms|the graph algorithms tool]].
2. Set **Example** to **Start empty**, leave **Directed** unticked, and in **Edge list: one edge per line as from to weight** type the six roads:
   `A B 0.133`, `B C 0.182`, `C D 0.183`, `D E 0.082`, `B E 0.245`, `E H 0.098`.
3. Under **Run**, choose **Shortest path (Dijkstra)**, set **Start** to A and **End** to H. The answer line reads **Shortest path A → H: 0.476 (A → B → E → H)**, and the table below gives the distance to every junction, with D reached through E.
4. Change **Run** to **Minimum spanning tree (Kruskal)**: **total weight 0.678, 5 edges**, and B–E is not among them.
5. Now edit the B–E line to `B E 0.5` and run Dijkstra again: the route becomes A → B → C → D → E → H and the distance 0.678 km. Anything below 0.447 keeps the original answer.
6. Edit E–H to 0.98 to see the body text's version: the route is unchanged and the total is 1.358 km.

## What researchers can use it for

- **Check a published route before building on it.** Any paper that prints an edge list and a route can be rechecked in two minutes with [[graph-algorithms]]; the tool shows the distance to every node, which is where disagreements show up first.
- **Report the margin, not just the answer.** Sweeping one weight until the optimal route changes turns "the shortest route is X" into "the shortest route is X unless this road is more than 0.447 km", which is what a planner actually needs.
- **Tell a spanning tree from a shortest-path tree.** For "which roads do we maintain" use Kruskal or Prim; for "how do ambulances travel" use Dijkstra. They can disagree about every road in the network.
- **Find the links that carry the traffic** with the betweenness and closeness measures in [[network-metrics]], which rank junctions rather than routes.
- **Scale up to several stops or several vehicles** with [[vehicle-routing]], where the exact answer stops being cheap and heuristics take over.

## The fine print

The paper is open access under CC BY 4.0; its licence line was read on the publisher's own page. The six road lengths, the reported route and its total are facts taken from the paper's text; the distance labels, the spanning trees, the switch point and the figures are our own recomputation. We have not visited Magelang or checked the road lengths against a map, so this article says nothing about whether those lengths are right — only about what follows from them. The missing A–F length means the paper's optimality claim cannot be verified beyond the roads it prints, and we say so rather than assuming the omission is harmless.
