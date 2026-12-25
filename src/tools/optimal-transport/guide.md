---
name: Optimal transport
num: 3914
shelf: science
code: T1627
section: applied-mathematics
title: "Optimal transport: Wasserstein distance, Hungarian and Sinkhorn visualiser (free)"
summary: "Move one cloud of points or histogram onto another at least cost: exact plan (Hungarian), blurred Sinkhorn plan with an epsilon slider, Wasserstein-1 and 2 distances, and displacement interpolation against a plain blend."
status: live
ads: false
order: 3914
icon: sliders
works: offline
updated: 2026-12-08
related: [lp-solver, transportation-assignment, distribution-explorer, matrix-calculator, graph-algorithms, numerical-methods]
sources:
  - "Kantorovich's formulation of optimal transport (1942); the Hungarian method of Kuhn (1955) and Munkres (1957); successive shortest paths for min-cost flow; Sinkhorn's matrix scaling (1967) and its use for entropic transport by Cuturi, Sinkhorn Distances (NeurIPS 2013); displacement interpolation by McCann (1997). Standard methods, written by fibub; see Peyre and Cuturi, Computational Optimal Transport (2019)."
  - "Checked in the site's tests against a hand-solved 3 x 3 assignment (optimum 5), brute force over all permutations, closed forms in one dimension (a shift by d moves W1 and W2 by exactly d), and by comparing the Hungarian method with the min-cost flow on random problems. Drawings are fibub's own."
flow:
  - { icon: pointer, label: "Place A, B" }
  - { icon: sliders, label: "Set blur" }
  - { icon: curve, label: "See plan" }
  - { icon: copy, label: "Copy W" }
---

## What it does

Optimal transport asks a simple question: if you have one pile of sand and want to shape it into another pile, what is the cheapest way to carry the grains? The cost of moving a grain is its mass times a function of the distance. The cheapest total is a distance between the two piles, the **Wasserstein distance**, which is used to compare images, probability distributions and the output of machine learning models because it understands that a bump shifted a little is close to the original (something plain subtraction does not).

This tool lets you place two clouds of points (A in blue circles, B in orange squares) or draw two histograms, and shows the best plan as lines whose thickness is the mass sent. It solves the problem three ways: exactly with the Hungarian method when both clouds have the same number of equal-mass points, exactly with a min-cost flow when they do not, and approximately with **Sinkhorn's** blurred method that data scientists use because it is fast. A slider moves you from a blurred plan towards the exact one. For the step-by-step table version, see [[transportation-assignment]]; for the linear programme underneath, see [[lp-solver]]; for the probability side, see [[distribution-explorer]].

## How to use it

1. Pick an example, or tap the picture to add points: choose "Tap adds to A", "Tap adds to B" or "Tap removes". In Histograms mode, drag in the top half to draw A and in the bottom half to draw B.
2. Have a cost table instead of points? Choose **Cost matrix** and paste it (see below). Otherwise choose the cost: **Distance (W1)** or **Distance squared (W2)**.
3. Choose which plan to draw: exact or Sinkhorn. Move the epsilon slider to see the blur.
4. Read the facts under the picture: exact W1 and W2, the Sinkhorn cost, and how many links the plan has.
5. Slide time t, or press Play, to compare the **displacement** interpolation (mass travels) with the **linear blend** (mass fades).
6. Copy result for a one-line summary, PNG for the picture, CSV for the plan.

## What each setting does

- **Distance (W1) or squared (W2)**: W1 charges the distance moved, so a mass may be moved in several equally good ways. W2 charges the square, which punishes long moves and makes the best plan unique, with straight non-crossing paths.
- **Exact plan / Sinkhorn plan**: which plan the picture and the interpolation use.
- **Blur epsilon**: how much entropy is added. Large epsilon spreads each point over many partners and the cost is a little above the exact one; small epsilon approaches the exact plan, but needs many more sweeps.
- **Log-domain**: the same method computed with logarithms. It avoids the underflow of the plain version at small epsilon.
- **Cost matrix**: switch to this mode to use costs you already have (a price table, a distance table) instead of points. Paste one row per line, one number per column, separated by spaces, commas, semicolons or tabs. Add supplies (one per row) and demands (one per column) if the amounts differ; leave them blank for equal amounts. The plan comes back as a table in your own units, and the least total cost is shown. The matrix must be rectangular, every cost 0 or more, and at most 50 by 50. If the supplies and demands add to different totals, the demands are scaled to match the supplies and a note shows the factor, so check it is what you meant. The blur slider then works relative to your largest cost.
- **Extra mass on the first point of A**: makes the masses unequal, so one point must send mass to several partners.

## Worked example

Choose "Slide a row sideways". Ten points on a line at height 0.3 must reach ten points at height 0.7. The best plan matches each point with the one straight above it, so every link has length 0.4, and the tool shows exact W1 = 0.4 and W2 = 0.4. With Sinkhorn at epsilon 0.05 the cost is 0.4214, about 5% above exact, because the blur sends a little mass sideways, which costs extra. Choose "Histograms: one bump slides right": the two bumps are the same shape 0.45 apart and exact W1 is 0.4499, which also equals the area between the two cumulative curves.

Choose "A published cost matrix". It is a 4 by 4 transport problem from a published paper: costs 4 5 5 7 / 8 7 5 4 / 9 6 4 5 / 3 2 9 3, stocks 100, 120, 150 and 130, needs 140, 130, 90 and 140. The tool shows a least total cost of 1880, the paper's own answer (also reached by a separate hand check), and a plan table in which the third row sends 40, 90 and 20 to columns 2, 3 and 4. Now try "supplies and demands that do not match": supplies 30 and 20 against demands 10, 10 and 10. The demands are scaled up by 50 / 30 so that everything can move, and the note says so.

## Where the method breaks

- **Epsilon too small.** The plain Sinkhorn method computes exp(-cost / epsilon). When cost / epsilon is about 700 or more this rounds to zero and the method divides by zero. The tool says so; tick Log-domain and it works.
- **Slow, even when stable.** The number of sweeps needed grows roughly like 1 / epsilon, so the plan after the allowed sweeps may still miss the row and column totals. The tool reports "not converged" and the size of the error.
- **Unequal totals.** Optimal transport needs both piles to weigh the same. A histogram that weighs four times the other is rescaled to total 1 first, so you are comparing different problems. Unbalanced optimal transport is not covered.
- **Unequal masses and counts.** The Hungarian method needs the same number of equal masses. Otherwise mass has to split, and the min-cost flow is used.

## FAQs

**Is the exact solution really exact?** Yes up to rounding, for up to 40 points per cloud. The two exact methods are checked against each other and against closed forms in the test suite.

**Why is the Sinkhorn cost above the exact cost?** Because the blurred plan is a valid plan that is not the cheapest one, so it can only cost more.

**What does this not cover?** Continuous densities in two or more dimensions, unbalanced and partial transport, barycentres and Gromov-Wasserstein distances. Nothing leaves your browser and it works offline once the page has loaded.

**What is the difference between the two pictures at the bottom?** Linear blending averages the pictures, so halfway you see both the old and the new bump at half strength. Displacement interpolation moves the bump itself and gives a bump in the middle. That is why transport is used to morph shapes and to average distributions.
