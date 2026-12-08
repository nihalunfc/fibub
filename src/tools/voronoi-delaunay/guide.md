---
name: Voronoi diagrams
num: 3916
shelf: science
code: T1629
section: geometry-and-topology
title: "Voronoi diagram maker: Delaunay triangles, empty circles, Lloyd relaxation and power diagrams (free)"
summary: "Tap points and see the Voronoi cells, the Delaunay triangulation and its empty circles, relax the points with Lloyd's method, switch to taxicab or chessboard distance, draw a weighted power diagram and compare the nearest-neighbour graph with the minimum spanning tree."
seoTitle: "Voronoi diagram generator with Delaunay triangulation"
status: live
ads: false
order: 3916
icon: target
works: offline
updated: 2026-12-08
related: [poincare-disk, polyhedron-viewer, graph-algorithms, network-metrics, equation-atlas, graph-spectra, convex-hull, spatial-trees]
sources:
  - "Voronoi (1908) and Delaunay (1934): the cell of a point is everything nearer to it than to any other point, and its dual is the triangulation whose circumcircles are empty. Bowyer (1981) and Watson (1981) for the incremental construction used here."
  - "Lloyd, Least squares quantization in PCM (1982, written 1957): moving each point to the centre of mass of its cell never raises the energy. Aurenhammer (1987): power diagrams. Euler's relation for a triangulation: 2n - 2 - h triangles and 3n - 3 - h edges for n points with h on the convex hull."
  - "Nearest-neighbour graph is inside the Euclidean minimum spanning tree, which is inside the Delaunay triangulation (standard results, see de Berg et al., Computational Geometry). Checked on 40 random sets in tests/eqviz2/voronoi-delaunay.mjs."
flow:
  - { icon: pointer, label: "Tap points" }
  - { icon: target, label: "Cells" }
  - { icon: sliders, label: "Relax" }
  - { icon: check, label: "Check" }
---

## What it does

Put dots on a map and colour every spot by its nearest dot. The regions you get are the **Voronoi diagram**: it tells you which shop, tower or tree a place belongs to. Join the dots whose regions touch and you get the **Delaunay triangulation**, the triangle mesh with the nicest shape of all (it makes the smallest angle as big as it can be). The two pictures are twins: every Voronoi corner is the centre of a circle through three dots, and Delaunay's rule is that no other dot may sit inside such a circle.

Tap to add points, drag to move them, and watch both pictures follow. The tool also relaxes the points by **Lloyd's method** (each point moves to the centre of its cell), changes the distance to taxicab or chessboard, draws **power diagrams** where each point has a circle of its own size, and shows the **nearest-neighbour graph** and **minimum spanning tree** as parts of the triangulation. For networks and graphs on their own, see [[graph-algorithms]] and [[network-metrics]]; for another kind of tiling geometry, the [[poincare-disk]].

## How to use it

1. Pick an example, or tap the picture to add points. Press Random points for 8 to 250.
2. Tick or untick the layers: cells, triangles, empty circles, the two graphs.
3. Press Lloyd step, or Run Lloyd, to even the cells out. The chart shows the energy falling.
4. Change the distance, or tick Power diagram and choose "Change a circle size" to drag a circle bigger or smaller.
5. Hover over the picture to see which cell any spot belongs to.

## What each setting does

- **Distance**: straight line is the usual one. Taxicab counts blocks walked (across plus up). Chessboard takes the larger of the two steps. With these the borders bend and two points can tie over a whole region.
- **Empty circles**: draws the circle through each triangle's three corners. Circles that pass through four or more points are drawn red, because those are the ties.
- **Power diagram**: each point has a circle; a larger circle claims more room. The border between two points moves towards the smaller circle.
- **Other insertion order**: builds the triangulation again, adding the points in a different order. When the points are in general position nothing changes; when some are on one circle the diagonals can swap.
- **Lloyd step / Run Lloyd**: one step, or thirty steps, of moving every point to the centre of its cell.

## Worked example

Take one random set of 40 points in a unit square (every set follows the same rules; this one has 10 points on its hull). The triangulation has 68 triangles: with 10 points on the hull, Euler's formula gives 2 × 40 − 2 − 10 = 68. Every one of the 68 circles is empty. The minimum spanning tree has length 4.343, and every nearest-neighbour edge is in it. Press Run Lloyd: after 30 steps the energy has dropped from 0.00753 to 0.00424 and the cells look like soft hexagons, because a hexagonal pattern is the most economical way to share out the plane.

## Broken examples

A square grid has four points on every small circle, so the triangulation has a choice of diagonal in every square: "not unique", and the red circles show it. Ten points on a circle all tie. Points in a line make no triangle at all. And in a power diagram a point inside a big circle gets no cell, so a "diagram" can lose a point completely.

## FAQs

**What can it not do?** It does not draw the regular triangulation that is dual to a power diagram, or the Delaunay triangulation for taxicab or chessboard distance, or Voronoi diagrams on a sphere or in three dimensions. Cells are cut off at the edge of the square.

**Is the construction exact?** The cells are cut by half-planes in floating point and the triangulation is Bowyer-Watson with a tiny tolerance for ties, so very nearly cocircular points are treated as ties. Points closer than 1e-9 are counted as the same point.

**Why is the minimum spanning tree inside the Delaunay triangulation?** Any edge of the tree has an empty circle with the edge as diameter, and so is a Delaunay edge. That lets software find a spanning tree from about 3n edges instead of n² ones.

**Is anything sent anywhere?** No. Everything is computed in your browser.
