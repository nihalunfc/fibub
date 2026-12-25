---
name: Spatial trees
num: 4263
shelf: science
code: T1963
section: computer-science
title: "Spatial trees: quadtree and k-d tree, nearest neighbour and Barnes-Hut"
summary: "Build a quadtree or a k-d tree on tapped or random points and watch nearest-neighbour and range searches skip whole regions, count the work against brute force, try Barnes-Hut force approximation with a θ slider and see Z-order curves."
seoTitle: "Quadtree and k-d tree visualiser, with Barnes-Hut"
status: live
ads: false
order: 4263
icon: sliders
works: offline
updated: 2026-12-08
related: [voronoi-delaunay, algorithm-visualiser, big-o-plotter, graph-algorithms, convex-hull, random-walk-diffusion, space-filling-curves, search-trees]
sources:
  - "R. A. Finkel and J. L. Bentley, Quad trees: a data structure for retrieval on composite keys, Acta Informatica 4 (1974), 1-9. J. L. Bentley, Multidimensional binary search trees used for associative searching, Communications of the ACM 18 (1975), 509-517 (the k-d tree)."
  - "J. Barnes and P. Hut, A hierarchical O(N log N) force-calculation algorithm, Nature 324 (1986), 446-449."
  - "G. M. Morton, A computer oriented geodetic data base and a new technique in file sequencing, IBM technical report (1966): the Z-order or Morton code."
  - "R. Weber, H.-J. Schek and S. Blott, A quantitative analysis and performance study for similarity-search methods in high-dimensional spaces, VLDB 1998: tree indexes lose to a plain scan beyond roughly 10 dimensions. This page measures the effect itself, on random data."
  - "Depths, work counts and errors on this page are measured by running the trees on your points, and a force is softened slightly (a tiny constant added to the squared distance) so two nearby points never divide by zero."
flow:
  - { icon: pencil, label: "Add points" }
  - { icon: curve, label: "Build tree" }
  - { icon: play, label: "Search it" }
  - { icon: check, label: "Count work" }
---

## What it does

A pile of points is hard to search: to find the one nearest to a spot you would measure the distance to every point. A spatial tree cuts the plane into regions so that most of the points can be ignored. A **quadtree** cuts a square into four quarters, and keeps cutting any quarter that holds too many points. A **k-d tree** splits at one point at a time, alternating between a vertical and a horizontal line.

Tap the picture to add points or make random ones (spread out, clustered, on a line, repeated or on a grid), choose the tree, then use the tabs: **Tree** shows the structure and its depth, **Nearest** moves a query point and shows which regions were skipped, **Range** finds all points in a box, **Barnes-Hut** approximates gravity between thousands of bodies, and **Z-order** shows how bit-weaving turns two coordinates into one sortable number. The same ideas sit behind game engines, map search and cosmology codes. For the dual picture of nearest-neighbour regions see [[voronoi-delaunay]], for the outline of a point set see [[convex-hull]], and for running times in general see [[big-o-plotter]].

## How to use it

1. Choose a ready-made example or pick the kind and number of points. Tap the picture to add your own.
2. Pick the tree: quadtree (and how many points a cell holds before it splits), balanced k-d tree, or a k-d tree where points are inserted in the order they arrive.
3. On **Nearest**, tap to move the red cross. The tree reports how many distances it measured against brute force.
4. On **Range**, tap to move the box and use the slider to resize it.
5. On **Barnes-Hut**, tap near a point to choose the body and slide θ. The table lists θ against interactions and error for all bodies.
6. At the bottom, plot depth against n, or measure what happens in many dimensions.

## What each setting does

- **Points per quadtree cell**: how many points a cell may hold before it splits into four. A bigger number gives a shallower tree.
- **Balanced k-d tree**: always split at the middle point, so depth is ceil(log₂(n + 1)).
- **Inserted one by one**: no balancing; each new point goes left or right of those already there. Fine for random order, bad for sorted input.
- **θ in Barnes-Hut**: a box is treated as one lump when its width divided by its distance is less than θ. θ = 0 opens every box and gives the exact answer; larger θ is faster and less accurate.
- **Grid bits in Z-order**: how finely the square is cut, 2 to the power of the bits on each side. The numbers are made by weaving the bits of x and y.

## Worked example

With 1,000 uniform random points in a balanced k-d tree, a nearest-neighbour search typically measures about 17 distances instead of 1,000: nodes whose region is farther than the best point so far are never opened. In the page's Barnes-Hut example (1,000 clustered points, θ = 0.5) a body feels about 90 interactions instead of 999, with an error of about 1%. The balanced depth for 1,000 points is ceil(log₂ 1,001) = 10, a random quadtree with one point per cell reaches depth 10, and a k-d tree built by inserting 1,000 random points one by one reaches about 22.

The Z-order number of the cell (x, y) = (3, 5) is 39: write x = 011 and y = 101 and weave the bits, y above x, to get 100111.

## What goes wrong

- **Repeated or tightly clustered points make a quadtree very deep.** Copies of one point can never be separated, so the quadtree splits until it hits its depth limit (24 here). Two points 2⁻¹⁰ apart force about ten levels.
- **A naive k-d tree fed sorted points becomes a chain.** Points on a diagonal line, inserted in order, give depth n, so search is as slow as a list. A tidy grid fed row by row gives depth about 2√n. Building from the median avoids both.
- **In many dimensions the tree gives up.** A search in 16 dimensions examines almost every point on random data, no better than brute force: regions are too wide to rule out. The last card measures this for 2 to 32 dimensions.
- **Barnes-Hut is only approximate.** At large θ the worst-case error for one body can be tens of percent even when the average is small. Nothing here shows the energy drift that matters in long simulations.
- **Z-order has seams.** Neighbours across the middle of the Z can be far apart in the order.

This page works in two dimensions (the high-dimension measurement uses the same k-d tree in more). It does not delete points, use R-trees or ball trees, or implement the 3D octree used in real cosmology codes.

## FAQs

**Quadtree or k-d tree?** A quadtree divides space, so cells are predictable and easy to combine with neighbours; a k-d tree divides the points, so it is balanced whatever the data. Quadtrees suit images and simulations; k-d trees suit nearest-neighbour search.

**Why does Barnes-Hut need the centre of mass?** A distant crowd pulls like a single body at its centre of mass, to a good approximation. Using one lump instead of many cuts the work from n² to about n log n.

**Is the nearest neighbour always exact?** Yes: the tree skips only regions that cannot hold a closer point, and the page checks the answer against brute force every time.

**Does anything leave my device?** No. Points stay in the page.
