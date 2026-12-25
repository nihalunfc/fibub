---
name: Convex hull
num: 4261
shelf: science
code: T1961
section: geometry-and-topology
title: "Convex hull: gift wrapping, Graham scan, quickhull and Chan, step by step"
summary: "Tap points or make random ones and watch five convex hull algorithms wrap them, with orientation-test counts against n log n and n times h, expected hull size, onion layers, diameter and smallest rectangle."
seoTitle: "Convex hull visualiser: Graham, Jarvis, quickhull, Chan"
status: live
ads: false
order: 4261
icon: sliders
works: offline
updated: 2026-12-08
related: [voronoi-delaunay, algorithm-visualiser, big-o-plotter, graph-algorithms, spatial-trees, projective-geometry, travelling-salesman, raster-graphics]
sources:
  - "R. L. Graham, An efficient algorithm for determining the convex hull of a finite planar set, Information Processing Letters 1 (1972), 132-133. R. A. Jarvis, On the identification of the convex hull of a finite set of points in the plane, Information Processing Letters 2 (1973), 18-21. A. M. Andrew, Another efficient algorithm for convex hulls in two dimensions, Information Processing Letters 9 (1979), 216-219."
  - "T. M. Chan, Optimal output-sensitive convex hull algorithms in two and three dimensions, Discrete and Computational Geometry 16 (1996), 361-368. C. B. Barber, D. P. Dobkin and H. Huhdanpaa, The Quickhull algorithm for convex hulls, ACM Transactions on Mathematical Software 22 (1996), 469-483."
  - "A. Renyi and R. Sulanke, Ueber die konvexe Huelle von n zufaellig gewaehlten Punkten, Zeitschrift fuer Wahrscheinlichkeitstheorie 2 (1963), 75-84: the expected number of corners, (8/3) ln n in a square and about 3.4 n^(1/3) in a disc. The disc constant (2 pi)^(2/3) and the Gaussian term 2 sqrt(2 pi ln n) are leading terms; the page's simulation agrees with them to within a few percent at n = 1,000 to 10,000."
  - "H. Freeman and R. Shapira, Determining the minimum-area encasing rectangle for an arbitrary closed curve, Communications of the ACM 18 (1975), 409-413. L. Kettner, K. Mehlhorn, S. Pion, S. Schirra and C. Yap, Classroom examples of robustness problems in geometric computations, Computational Geometry 40 (2008), 61-78: the near-collinear example used on this page."
flow:
  - { icon: pencil, label: "Add points" }
  - { icon: play, label: "Wrap them" }
  - { icon: curve, label: "Compare" }
  - { icon: check, label: "Measure" }
---

## What it does

The convex hull of a set of points is the tightest convex shape around them: imagine a rubber band snapped around nails in a board. Its corners are the only points you need to know the shape, the area, the farthest pair of points or the smallest box that holds everything. Hulls turn up in collision detection, mapping, robotics, statistics (the outline of a data cloud), and as a building block inside other geometry algorithms.

Tap the picture to place your own points, or make random ones in a square, a disc, a bell-shaped cloud, on a circle or on a line. Pick one of five algorithms and step through it: gift wrapping (Jarvis march), Graham scan, monotone chain, quickhull and Chan's algorithm. Under the picture a table counts the orientation tests (is this a left turn?) each algorithm needed on exactly your points, next to n log n and n times h. For the next step in geometry, see the dual picture in [[voronoi-delaunay]], compare running times in [[big-o-plotter]], or watch other algorithms in [[algorithm-visualiser]].

## How to use it

1. Choose a ready-made example, or pick a kind of points and a count, or tap to place your own.
2. Choose an algorithm and press Play, or use the arrows and the slider to move one step at a time. Dashed orange marks the edge or turn being tested.
3. Read the table: how many tests did each algorithm use? Press "Grow n" to see 100, 400 and 1,600 points side by side.
4. Tick Onion layers, Diameter or Smallest rectangle to see more about the shape.
5. Press Simulate to compare the average number of corners of random sets with the theory.
6. Download the picture as a PNG.

## What each setting does

- **Gift wrapping**: start at the lowest point and repeatedly pick the point that has all the others on its left. Each corner costs a look at every point, so about n × h tests.
- **Graham scan**: sort the points by angle around the lowest point, then walk round keeping only left turns. The sort costs n log n.
- **Monotone chain**: the same idea with the points sorted left to right, building a lower and an upper chain. Simple and robust.
- **Quickhull**: take the farthest point from an edge (it must be a corner), split, and repeat. Fast on random points, slow when many points are corners.
- **Chan's algorithm**: hull small groups, then gift-wrap using a quick tangent search per group, guessing the number of corners h and squaring the guess when it fails. It takes about n log h tests: the best possible in terms of both n and h.
- **Onion layers**: take the hull, remove its corners, repeat. The number of layers measures how deep the cloud is.
- **Diameter**: the farthest pair, found by rotating calipers round the hull. **Smallest rectangle**: the smallest-area box has one side along a hull edge, so it is enough to try each edge.

## Worked example

Take the six points (0,0), (4,0), (4,3), (0,3), (2,1) and (1,2). The hull is the four corners of the 4 × 3 rectangle: area 12, perimeter 14, diameter 5 (the diagonal, a 3-4-5 triangle) and smallest rectangle area 12. The two inner points never become corners. On these six points the monotone chain needs 8 orientation tests, Graham scan 12, gift wrapping 16 and quickhull 24: with so few points the constants matter more than n log n.

For many random points the story changes. In a square, the expected number of corners grows only like (8/3) ln n: 1,000 points give about 18 corners and 100,000 points only about 31. In a disc it grows like 3.4 n^(1/3): 1,000 points give about 34 corners. On 3,000 disc points (43 corners in the example on this page), gift wrapping needs about 129,000 tests, Chan's algorithm about 84,000 and the monotone chain only about 12,000: Chan's n log h is the best possible growth rate, but its constant factor is large, so the plain sorting methods win until n is enormous.

## What goes wrong

- **All points on a line**: the hull has two corners and no area. Code that expects a polygon can divide by zero.
- **Repeated points**: zero-length edges and turns of exactly zero. Careful code removes repeats first.
- **Points exactly on an edge**: a scan that only drops a point on a right turn keeps them as extra "corners". The page shows the count a careless scan would report.
- **Near-collinear points in floating point**: the usual turn test (a product difference) can return the wrong sign when three points are almost on a line. The last card draws the famous example: each red cell is a wrong answer, and wrong signs can make an algorithm return a shape that is not convex. Robust libraries use exact or adaptive arithmetic; this page uses big integers for the picture.
- **Points on a circle**: every point is a corner, so gift wrapping degrades to n² tests.

This page covers points in the plane. In three dimensions the hull is a polyhedron (faces instead of edges) and the same ideas carry over, with quickhull the usual choice; that is not drawn here.

## FAQs

**Which algorithm is fastest?** For small sets the monotone chain or Graham scan, because their constants are small. Chan's algorithm has the best growth rate (n log h) but a big constant, so it pays off only for very large n with small h. Gift wrapping wins only when h is tiny.

**Why count orientation tests?** Every hull algorithm is built from the question "does a, b, c turn left?". Counting it gives a number that does not depend on your phone's speed.

**Can the hull of n points have fewer than n log n work?** No algorithm can beat n log n in the worst case when h can be as large as n, but with h small (output-sensitive) Chan's n log h is possible. For related searching structures, see [[spatial-trees]].

**Is the animation limited?** Steps are recorded for up to 400 points; above that you see the finished hull and the counts.
