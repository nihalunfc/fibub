---
name: Persistent homology
num: 3430
shelf: science
code: T1364
section: geometry-and-topology
title: "Persistent homology: barcodes and persistence diagrams of point clouds online"
summary: "Compute Vietoris-Rips persistent homology (H0 to H3) of a point cloud, distance matrix or graph edge list, with persistence diagram, barcode, Betti curves, representative loops, landscapes, persistence images and bottleneck and Wasserstein distances."
status: live
ads: false
order: 3430
icon: curve
works: offline
updated: 2026-12-08
related: [cluster-heatmap, network-metrics, polyhedron-viewer, knot-braid-drawer, poincare-disk]
sources:
  - "Edelsbrunner, H., Letscher, D. and Zomorodian, A. (2002), Topological persistence and simplification, Discrete and Computational Geometry 28, 511-533; Zomorodian, A. and Carlsson, G. (2005), Computing persistent homology, Discrete and Computational Geometry 33, 249-274 (the reduction algorithm)."
  - "Bauer, U. (2021), Ripser: efficient computation of Vietoris-Rips persistence barcodes, Journal of Applied and Computational Topology 5, 391-423 (cohomology, clearing, implicit matrix, enclosing radius)."
  - "Cohen-Steiner, D., Edelsbrunner, H. and Harer, J. (2007), Stability of persistence diagrams, Discrete and Computational Geometry 37, 103-120 (bottleneck distance); Bubenik, P. (2015), Statistical topological data analysis using persistence landscapes, JMLR 16, 77-102; Adams, H. et al. (2017), Persistence images, JMLR 18, 1-35."
  - "Checked against an independent Python implementation (plain boundary-matrix reduction of the whole Rips complex over Z/2) on small clouds including H2 and H3 and graph metrics against scipy shortest paths, a brute-force bottleneck distance, scipy.optimize.linear_sum_assignment for Wasserstein distances, and exact geometric facts (the circle's H1 bar dies at the equilateral-triangle scale; the flat torus has Betti numbers 1, 2, 1)."
flow:
  - { icon: table, label: "Points" }
  - { icon: sliders, label: "Scale" }
  - { icon: chart, label: "Barcode" }
  - { icon: sigma, label: "Distances" }
---

## What it does

Persistent homology finds the shape hiding in a cloud of points. Imagine growing a ball around every point: at first they are separate, then they touch and join up, loops appear when a ring of points closes, and the loops fill in when the balls get big enough. The scale at which a feature appears (birth) and disappears (death) is recorded as a bar; features with long bars are real, short bars are noise. This page does that for the Vietoris-Rips complex, as the everyday jobs people open Ripser or GUDHI for: H0 (separate pieces), H1 (loops) and, for small clouds, H2 (voids) and H3 (3-dimensional cavities).

You can paste points (two, three or more coordinates) or a distance matrix, open a CSV file, or make a test cloud (circle, two circles, figure eight, three clusters, sphere, torus, random square) with noise and a seed. You get the barcode, the persistence diagram, Betti curves, a point-cloud view with a scale slider and a representative loop for any H1 bar, a persistence landscape and persistence image, and bottleneck and Wasserstein distances to a second diagram.

Group the pieces first with [[cluster-heatmap]], or look at a graph's structure with [[network-metrics]].

## How to use it

1. Choose an example or paste your data. The first example, a noisy circle, has already been computed: one long H1 bar is the circle's loop.
2. Move the scale slider to see which edges exist at each scale and the Betti numbers there. Click a bar in the table to see a representative loop drawn on the cloud.
3. Pick a second data set under "Compare two diagrams" to get bottleneck and Wasserstein distances between the diagrams.
4. Download the bars as CSV, the diagram as SVG, or a report.

## What each setting does

- **Source, points, noise, seed**: the example shape, how many points, how much Gaussian noise to add and the random seed (the same seed gives the same cloud).
- **Highest dimension**: H0 and H1 are fast (up to 400 points). H2 finds voids (a sphere's hollow) and is limited to 150 points; H3 (cavities that H2 cannot see, for example the nine 3-spheres of the 4-cube) is limited to 60 points.
- **My own graph (edge list)**: one edge per line, "a b" or "a b 2.5" with a length. The distance between two vertices is the shortest path, so a polytope, lattice or network needs no matrix. Two components give two infinite H0 bars.
- **Largest scale**: leave blank. The scale automatically stops at the enclosing radius, beyond which nothing new can happen; type a smaller value to ignore large-scale structure and run faster.
- **Read as**: for pasted text, points or a distance matrix (automatic picks a matrix if the numbers form a square symmetric table with zeros on the diagonal).
- **Scale ε**: the slider that draws edges shorter than ε and counts the bars alive at that scale.
- **Summary dimension and image blur**: which dimension the landscape and image show, and how blurred the image is.

## Method

Distances come from Euclidean coordinates or your matrix. The filtration is by simplex diameter, the largest pairwise distance in the simplex, so a loop of points on a circle of radius r closes at the equilateral-triangle scale √3·r. H0 uses union-find over edges sorted by length. H1, H2 and H3 (4-simplices) reduce the coboundary matrix over Z/2 with clearing and an implicit reduction matrix as in Ripser. Representative loops use an explicit homology reduction of the triangles up to the bar's death. Bottleneck distance is found exactly by bisection over candidate distances with a bipartite matching; Wasserstein distances use the Hungarian algorithm; both use the largest-coordinate (l-infinity) ground metric and allow matching to the diagonal.

## Worked example

Take 120 evenly spaced points on a unit circle (use the circle example with noise 0, then raise the points). The diagram has one long H1 bar that is born at the spacing between neighbours, about 0.05, and dies at 1.732 = √3. The flat torus example (a 6 × 6 grid with wrap-around and the largest-coordinate distance) has Betti numbers (1, 2, 1) at scale 1 and isolated points below it. Higher classes: the 4-cube's graph metric (type its 16 vertices' edges as an edge list) has nine H3 classes at scale 2 and the 5-cube 49, as published for hypercubes (Galetto et al. 2026, arXiv 2606.20784); both are checked by the tests. All of these are checked by the page's tests, along with all bars of four small clouds against an independent Python implementation.

## Limits

Only Vietoris-Rips complexes over Z/2 are built: no alpha, Čech or witness complexes, no other coefficient fields and no cubical or zigzag persistence. Ripser handles thousands of points in C++; this page stops at 400 points (150 for H2, 60 for H3; H3 clouds of 60 points take a few seconds). Representative loops are shown for finite H1 bars of clouds up to 160 points, and only for points with coordinates. Bottleneck and Wasserstein distances need fewer than 250 finite bars per dimension.

## FAQs

**Why does the infinite H0 bar exist?** One connected piece always remains, so one H0 bar never dies.

**What do short bars near the diagonal mean?** Usually sampling noise. Rather than a hard cutoff, compare their persistence with the longest bars.

**Why does the circle's bar die at 1.732?** At that scale three points 120 degrees apart (side √3 for radius 1) join into a triangle that fills the loop.

**Is my data uploaded?** No. Files are read in your browser and the computation runs in a worker on your device.
