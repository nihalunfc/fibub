---
name: Random graphs
num: 4106
shelf: science
code: T1806
section: complex-systems-and-network-science
title: "Random graphs: giant component, small world and scale-free networks (free)"
summary: "Grow random graphs and watch a giant component appear at mean degree 1, see small-world and scale-free networks form, and compare every number with the theory."
seoTitle: "Random graph generator: Erdős-Rényi, small world"
status: live
ads: false
order: 4106
icon: sliders
works: offline
updated: 2026-12-08
related: [graph-spectra, graph-algorithms, percolation-simulator, branching-processes, sandpile-model, graph-colouring, number-patterns]
sources:
  - "Erdős and Rényi, On the evolution of random graphs (1960); the connectivity limit exp(-e^-x) is from Erdős and Rényi, On random graphs I (1959)."
  - "Watts and Strogatz, Collective dynamics of small-world networks, Nature 393 (1998); clustering formula 3(k-2)/(4(k-1)) and the (1-β)³ approximation from Barrat and Weigt (2000)."
  - "Barabási and Albert, Emergence of scaling in random networks, Science 286 (1999); exact degree law 2m(m+1)/(k(k+1)(k+2)) from Bollobás, Riordan, Spencer and Tusnády (2001)."
  - "Molloy and Reed (1995) for the giant-component test; Newman, Strogatz and Watts (2001) for the predicted size; exponent fit by maximum likelihood, Clauset, Shalizi and Newman (2009). Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick model" }
  - { icon: curve, label: "Set values" }
  - { icon: search, label: "See graph" }
  - { icon: check, label: "Check theory" }
---

## What it does

A random graph is a network built by chance: some vertices, and edges that appear by a random rule. This tool builds four kinds and checks each against the theory. **Random (G(n, p))** puts each possible edge in with the same chance p; slide the mean degree c = np through 1 and a giant connected piece appears. **Small world** starts from a ring where everyone knows their nearest neighbours and rewires a few links at random. **Rich get richer** adds vertices one by one, each linking to old vertices in proportion to how many links they already have. **Chosen degrees** (the configuration model) fixes how many links each vertex has and wires them at random.

For up to 400 vertices the graph is drawn and you can tap a vertex; larger graphs (up to 20,000) show numbers and curves only. Every number sits beside its prediction: giant size against S = 1 − e^(−cS), isolated vertices and triangles against their expected counts, clustering against the formula, the fitted degree exponent against 3. Use it with [[percolation-simulator]] for the same switch-on seen on a grid, [[graph-spectra]] for what the eigenvalues of these graphs look like, and [[branching-processes]] for why c = 1 is the tipping point.

## How to use it

1. Pick an example, or choose a model and type the number of vertices n.
2. Move the setting for that model: mean degree c, neighbours k and rewiring chance β, links per newcomer m, or the degree rule.
3. Read the picture, the numbers and the verdict line. Press New random graph to draw another sample from the same rule.
4. Under the numbers a curve shows the whole behaviour at once. For the random graph you can also run two experiments: the largest piece against n at c = 0.5, 1 and 2, and the chance of being connected near p = ln n / n.
5. Download the graph or chart as PNG, the chart data as CSV, or copy the result.

## What each setting does

- **Mean degree c**: the average number of edges per vertex, so p = c / (n − 1). Dragging it keeps the same random numbers, so the graph only gains edges.
- **Neighbours k and rewiring β**: k is how many ring neighbours each vertex starts with; β is the chance each edge is moved to a random vertex. The slider is on a log scale because the interesting part is between 0.0001 and 0.1.
- **Links per newcomer m**: how many edges each new vertex adds; every vertex ends up with at least m.
- **Degrees**: Poisson (the same as G(n, p)), all equal, a power law with a chosen exponent γ and smallest degree, or a list you type. Loops and repeated edges made by the random wiring are erased and counted.

## Worked example

Take n = 300 and c = 3. The formula S = 1 − e^(−3S) gives S = 0.9405, so about 282 of 300 vertices should be in the giant piece; the page shows the simulated size next to 94.05%. At c = 0.5 the theory says there is no giant, and the biggest piece has only a handful of vertices. For connectivity, p = ln n / n corresponds to c = ln n, where the chance of one single piece is e^(−1) = 36.8%. For a ring with k = 6 the clustering is 3(6 − 2) / (4 × 5) = 0.6 exactly, which you can see at β = 0.

## Where it breaks

At exactly c = 1 the largest piece is about n^(2/3) and varies enormously between graphs; the example runs the scaling experiment to show it. A small graph does not follow the large-n curves, a power-law fit on 100 vertices is unreliable, an all-degree-2 configuration graph has no giant, and a heavy-tailed degree list cannot be wired without loops and repeats. All are ready-made examples with a one-line reason.

## FAQs

**Is the giant component size exact?** No. S is the limit as n grows; the sample differs by a small random amount, and by a lot near c = 1.

**Why does the small-world curve use a log axis?** A handful of shortcuts (β near 0.01) already cut the path length by more than half, so the action happens at small β.

**Does BA really give slope −3?** The tail does, but the approach is slow, and the tool shows the exact finite formula as well.

**Is anything uploaded?** No. Everything is computed in your browser with a seeded generator, so the same seed gives the same graph.
