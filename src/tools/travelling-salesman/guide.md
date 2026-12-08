---
name: Travelling salesman
num: 4201
shelf: science
code: T1901
section: operations-research
title: "Travelling salesman problem: tours, heuristics, 2-opt and annealing"
summary: "Tap cities or pick random, clustered and circle sets (up to 300) and compare nearest neighbour, greedy edge, insertion, 2-opt, Or-opt, simulated annealing and exact Held-Karp for 13 cities, against a spanning-tree lower bound."
status: live
ads: false
order: 4201
icon: sliders
works: offline
updated: 2026-12-08
seoTitle: "Travelling salesman solver: heuristics, 2-opt, annealing"
related: [graph-algorithms, optimiser-paths, random-graphs, voronoi-delaunay, vehicle-routing, optimisation-solver]
sources:
  - "Held and Karp, A dynamic programming approach to sequencing problems, SIAM Journal 10 (1962), and Held and Karp, The traveling-salesman problem and minimum spanning trees, Operations Research 18 (1970): the exact method and the 1-tree lower bound with its ascent."
  - "Beardwood, Halton and Hammersley, The shortest path through many points, Proc. Cambridge Philos. Soc. 55 (1959): the 0.7124 sqrt(n A) estimate for random points (constant from Johnson, McGeoch and Rothberg, 1996)."
  - "Rosenkrantz, Stearns and Lewis, An analysis of several heuristics for the traveling salesman problem, SIAM J. Computing 6 (1977); Christofides, Worst-case analysis of a new heuristic for the travelling salesman problem (1976); Croes (1958) for 2-opt; Kirkpatrick, Gelatt and Vecchi, Optimization by simulated annealing, Science 220 (1983); Johnson and McGeoch, The traveling salesman problem: a case study in local optimization (1997)."
flow:
  - { icon: pointer, label: "Place cities" }
  - { icon: curve, label: "Build tour" }
  - { icon: sliders, label: "Improve" }
  - { icon: check, label: "Compare" }
---

## What it does

The travelling salesman problem asks for the shortest round trip that visits every city once. It looks innocent, yet the number of round trips through n cities is (n − 1)!/2, which is 239,500,800 for 13 cities and more than the atoms in the universe long before 100. This tool lets you place up to 300 cities (tap the map, or choose random, clustered, circle, grid and line sets) and watch the main ways people attack it: quick constructions (nearest neighbour, greedy edge, cheapest and farthest insertion, a walk round the spanning tree), local improvements (2-opt removes crossings, Or-opt moves short runs of cities) and simulated annealing, which accepts worse tours at first so it can escape dead ends. For up to 13 cities it also finds the exact best tour with the Held-Karp dynamic programme.

Every tour is shown against a lower bound: no round trip can be shorter than the minimum spanning tree, and a better bound (the 1-tree with Held-Karp ascent) is usually within about one per cent of the best tour. So "tour ÷ bound" tells you honestly how far you can still be from the best. For the step before or after, see [[graph-algorithms]] for the graph side, [[optimiser-paths]] for other searches that settle in valleys, and [[vehicle-routing]] for many vehicles.

## How to use it

1. Pick an example or place cities. Press Build to make a tour with the chosen method.
2. Press Play (or Step) to improve it and watch the tour change. Finish now runs to the end.
3. Look at the table of every method so far, and the lower bound under the map.
4. Try Exact on 13 cities or fewer, then add one more to see why it stops.

## What each setting does

- **Nearest neighbour**: always go to the closest unvisited city. Fast, often 20 to 25% above the best on large random sets.
- **Greedy edge**: add the shortest edge that keeps every city at two edges and makes no early loop.
- **Insertion**: grow a loop by adding cities where they cost least (cheapest) or the farthest city first (farthest, usually better).
- **Spanning tree walk**: walk round the minimum spanning tree, skipping repeats. Never more than twice the best tour.
- **2-opt, Or-opt**: repeat any move that shortens the tour until none is left (a local optimum).
- **Annealing**: random 2-opt moves; a worse tour is accepted with probability e^(−extra/T) while the temperature T falls.

## Worked example

Put 24 cities on a circle of radius 0.44 and start from a random order. 2-opt removes every crossing and ends at the regular polygon, of length 2 × 24 × 0.44 × sin(π/24) = 2.757, which is the exact optimum. In the Broken examples, twelve specially placed cities make nearest neighbour 4.341 long against an exact best of 2.484, 75% worse.

## When it breaks

- **Nearest neighbour traps itself**: it strands cities and crosses back at the end. In the worst case it is worse by a factor that grows like log n.
- **Exact search explodes**: the Held-Karp method needs about 2ⁿ n² steps; every extra city doubles the work.
- **The tree bound can be half**: cities on a line have a best tour of twice the tree, so the plain tree bound is 2 times too low there.
- **Local optima**: 2-opt and Or-opt stop at a tour no single move improves, which is not always the best tour. Annealing helps but gives no guarantee.
- **Christofides** guarantees a tour at most 1.5 times the best (not drawn here).

## FAQs

**Is the best tour always found?** Only by Exact, for 13 cities or fewer. Elsewhere the lower bound tells you how far off you could be.

**What is 0.7124 √n?** For n random points in a unit square the best tour is about 0.7124 √n long when n is large (Beardwood, Halton and Hammersley).

**Does anything leave my device?** No, everything runs in your browser.
