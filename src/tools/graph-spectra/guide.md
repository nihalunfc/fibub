---
name: Graph spectra
num: 3616
shelf: science
code: T1392
section: pure-mathematics
title: "Graph spectra: see the eigenvalues of any graph, its Fiedler cut and Cheeger bounds (free)"
summary: "Type an edge list or pick a graph, tap to add or remove edges, and see the adjacency and Laplacian eigenvalues, the Fiedler vector colouring, the spectral cut, Cheeger bounds and heat or random-walk diffusion."
status: live
ads: false
order: 3616
icon: sliders
works: offline
updated: 2026-12-07
related: [graph-algorithms, eigen-visualiser, matrix-calculator, equation-atlas, graph-colouring, random-graphs]
sources:
  - "Laplacian and adjacency spectra, the matrix-tree theorem (Kirchhoff 1847) and the Fiedler vector (Fiedler 1973): Brouwer and Haemers, Spectra of Graphs (Springer 2012)."
  - "Cheeger inequality for graphs: λ2/2 ≤ h ≤ √(λ2 (2 d_max − λ2)) (Mohar 1989; Alon and Milman 1985). The Petersen graph values (adjacency 3, 1, −2; 2000 spanning trees) are standard."
  - "Checked in tests/eqviz2/graph-spectra.mjs: path and cycle eigenvalues from their cosine formulas, Cayley's n^(n−2) for complete graphs, the Petersen spectrum, the Cheeger inequality against a brute-force search of every cut, and conservation of heat and probability."
flow:
  - { icon: pencil, label: "Draw" }
  - { icon: curve, label: "Spectrum" }
  - { icon: scissors, label: "Cut" }
  - { icon: play, label: "Diffuse" }
---

## What it does

A graph is dots (vertices) joined by lines (edges). Two grids of numbers describe it: the adjacency matrix (1 where two vertices are joined) and the Laplacian matrix (degrees on the diagonal, minus the adjacency). Their eigenvalues, the spectrum, hide a surprising amount: how many separate pieces the graph has, how easy it is to cut in two, how fast heat or a wandering walker spreads across it, and how many spanning trees it has.

This tool draws your graph, plots both spectra on number lines and colours the vertices by an eigenvector. The default colouring is the Fiedler vector, the eigenvector of the second-smallest Laplacian eigenvalue (called the algebraic connectivity, λ2). Its two signs split the graph into two tightly knit halves, and cutting where the sign changes gives the "spectral cut". You also get the Cheeger check (is the best cut between the two bounds that λ2 promises?), a spectral layout that puts connected clusters together, and a diffusion animation. It works for simple graphs with up to 60 vertices, no weights and no directions. To find paths and shortest routes in the same graph, use [[graph-algorithms]]; for the eigenvalues of any matrix you type, try [[eigen-visualiser]].

## How to use it

1. Pick a graph from the list (path, ring, complete, star, grid, Petersen, barbell, random) and change its size, or type your own edges into the Edge list box, such as `1-2, 2-3, 3-1, 3-4`.
2. Drag the vertices to tidy the picture. Switch to "Add or remove edges" and tap two vertices to link or unlink them; the edge list updates.
3. Read the numbers: how many pieces, λ2, the number of spanning trees, and the Cheeger line.
4. Change "Colour vertices by" to see other eigenvectors, or "Diffusion" to start heat or a random walker at a vertex and watch it spread.

## What each setting does

- **Size**: how many vertices (or the side of a grid, or the size of each end of the barbell).
- **Colour vertices by**: the Fiedler vector, any Laplacian eigenvector number k (1 is constant, higher numbers wiggle faster), any adjacency eigenvector (1 is the Perron vector, a measure of how central each vertex is), or diffusion.
- **Mark the spectral cut**: draws the cut edges dashed in red. The cut is found by sorting vertices by their Fiedler value and choosing the split with the best ratio of edges cut to size of the smaller side.
- **Spectral layout**: places each vertex at its values in the second and third Laplacian eigenvectors; clusters then appear without any manual drawing.
- **Diffusion**: heat (continuous time) or a lazy random walker (stays put half the time). The curve shows how far the spread is from its long-run state; it falls faster when λ2 is larger.

## Worked example

Take the barbell with two groups of 5 vertices joined by one bridge. Its Laplacian eigenvalues are 0, 0.2984, then 5 (seven times), then 6.7016. The tiny λ2 = 0.2984 says "easy to cut". The Fiedler vector is positive on one clique and negative on the other, and the spectral cut cuts exactly one edge, the bridge, with 5 vertices on each side. The best cut ratio is h = 1/5 = 0.2, and the Cheeger bounds give 0.149 ≤ h ≤ 1.70, so 0.2 sits inside them. The graph also has 15,625 spanning trees (5³ × 5³, one choice of tree inside each clique times the bridge).

## FAQs

**Why does a disconnected graph have λ2 = 0?** The Laplacian has one eigenvalue 0 for every separate piece. Two triangles give 0 twice, so λ2 is 0 and there is no spanning tree. The Fiedler "vector" is then just a label saying which piece each vertex belongs to.

**Can two different graphs have the same spectrum?** Yes. The star with four leaves and a square plus a lone vertex both have adjacency eigenvalues −2, 0, 0, 0, 2. There is also a pair of connected 6-vertex graphs. Both are in the examples, with a switch to flip between the twins. Their Laplacian spectra do differ, but even those can match for larger graphs, so a spectrum is a strong fingerprint, not a perfect one.

**Why is the Fiedler vector sometimes "not unique"?** When λ2 repeats (a ring, for example), any mix of its eigenvectors is equally valid and the colouring you see is just one of them.

**What can it not do?** It does not handle weighted or directed graphs, and exact cut search is only done up to 20 vertices (above that the Cheeger check shows only the bounds and the sweep cut). Nothing is uploaded; everything runs in your browser.
