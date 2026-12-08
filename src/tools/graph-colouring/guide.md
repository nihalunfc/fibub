---
name: Graph colouring
num: 3981
shelf: science
code: T1681
section: pure-mathematics
title: "Graph colouring: greedy, DSatur, chromatic number and polynomial, maps and timetables (free)"
summary: "Type or draw a graph and colour it: compare greedy orders and DSatur, find the exact chromatic number, see the chromatic polynomial, the Brooks bound, the bipartite test, planar maps and timetable or interval examples."
seoTitle: "Graph colouring calculator: chromatic number"
status: live
ads: false
order: 3981
icon: sigma
works: offline
updated: 2026-12-08
related: [graph-algorithms, graph-spectra, combinatorics-calculator, number-theory-toolkit, equation-atlas, ramsey-theory, backtracking, quantum-annealing]
sources:
  - "Methods: greedy colouring and Welsh-Powell ordering; smallest-last (degeneracy) ordering; DSatur (Brélaz, 1979); exact branch and bound; chromatic polynomial by deletion and contraction (Birkhoff, 1912); Brooks’ theorem (1941); the four colour theorem (Appel and Haken, 1976)."
  - "Checked in tests/eqviz2/graph-colouring.mjs against known values: chi of K5, odd and even cycles, the Petersen graph (3) and the Grötzsch graph (4, triangle-free), the chromatic polynomials of trees, complete graphs and cycles, and P(Petersen, 3) = 120."
flow:
  - { icon: pencil, label: "Type graph" }
  - { icon: sliders, label: "Pick method" }
  - { icon: check, label: "Compare" }
  - { icon: target, label: "Break it" }
---
## What it does

Graph colouring asks: give each vertex a colour so that vertices joined by an edge never share one, using as few colours as possible. It is the maths behind exam timetables (exams are vertices, a shared student is an edge, colours are time slots), radio-frequency assignment, register allocation in compilers and, as the four colour theorem, map colouring. Type a graph, draw one by tapping, or pick an example. The tool colours it with greedy methods and DSatur, finds the exact minimum (the chromatic number), counts the proper colourings with the chromatic polynomial, and explains each result in plain words: the clique lower bound, Brooks' bound, whether the graph is bipartite (with an odd cycle as proof if not), and an Euler test for planar maps.

You can also colour by hand and see clashes in red. Several examples are marked "Broken": greedy on a crown graph wastes many colours, greedy on a path wastes one, a vertex joined to itself cannot be coloured, and K5 and Petersen show where the four colour theorem and the planar test stop. For the graph itself see [[graph-algorithms]]; for the eigenvalues of a graph see [[graph-spectra]]; for counting see [[combinatorics-calculator]].

## How to use it

1. Pick an example or type your graph. Write edges like `a-b, b-c, c-a`; a chain like `1-2-3-1` is allowed; a lone name declares a vertex and fixes the order.
2. For a timetable, write one line per exam such as `Maths: Ann, Bo`. Two exams are joined when they share a person. For talks, write `Talk: 9-10.5` and overlapping times are joined.
3. Choose the greedy order and what to show. The table lists the colours each method used.
4. Use the buttons under the picture: Move, Colour by hand, Join, Add, Remove. Tap a vertex to read it.
5. Read the reasons below the table, the polynomial, and the groups (time slots) at the end.

## What each setting does

- **Greedy order**: greedy gives each vertex in turn the smallest colour not used by its neighbours. The order changes the result: as typed, biggest degree first, smallest-last, or a random shuffle.
- **Show**: which colouring to draw. DSatur colours the most constrained vertex next. Exact search tries all possibilities with pruning and proves the minimum (it says when it gave up).
- **Colour by hand**: tap a vertex to step through colours. Neighbours with the same colour make red edges.
- **k for P(G, k)**: counts the proper colourings with k colours. The smallest k that gives more than 0 is the chromatic number.

## Worked example

The map of Australia, with Tasmania joined to nothing: WA touches NT and SA, NT touches SA and Queensland, SA touches Queensland, NSW and Victoria, Queensland touches NSW, NSW touches Victoria. It has a triangle (WA, NT, SA), so at least 3 colours; the exact search finds 3 are enough. The chromatic polynomial is k^7 - 9k^6 + 32k^5 - 56k^4 + 48k^3 - 16k^2, and at k = 3 it gives 18: six colourings of the mainland times three for Tasmania. The crown graph on 10 vertices (a1, b1, a2, b2 and so on, a_i joined to every b_j with j not equal to i) has 2 colours as its minimum, but greedy in that order uses 5.

## FAQs

**What is the chromatic number?** The fewest colours that colour the graph properly, written as the Greek letter chi. It is at least the size of the largest clique and at most the largest degree plus one.

**What does Brooks' theorem say?** A connected graph that is not complete and not an odd cycle needs at most as many colours as its largest degree. Complete graphs and odd cycles need one more.

**Is the four colour theorem proved?** Yes: every planar graph (every map) can be coloured with 4 colours, proved by Appel and Haken in 1976 with a computer. The tool's planar test only checks the edge count (at most 3n - 6), which can show a graph is not planar but never that it is.

**Why can the exact search stop?** Finding the chromatic number is NP-hard. For about 60 vertices or fewer it usually finishes at once, but a search limit prevents the page from freezing, and the tool then tells you the answer is only an upper bound.

**Is anything stored?** No. Everything stays in the page and nothing is sent anywhere.
