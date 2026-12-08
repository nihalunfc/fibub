---
name: Percolation simulator
num: 3339
shelf: science
code: T1316
section: thermodynamics-and-statistical-physics
title: "Percolation simulator: site and bond percolation threshold on square, triangular and honeycomb lattices"
summary: "Run site and bond percolation on square, triangular, honeycomb and cubic lattices. Find the threshold from spanning probabilities, collapse the curves with nu, see clusters, their size distribution and fractal dimension."
status: live
ads: true
order: 3339
icon: sliders
works: offline
related: [ising-model, random-walk-diffusion, fractal-explorer, cellular-automata, partition-function, random-matrices, lattice-monte-carlo, sandpile-model, dla-growth, rg-flows, random-graphs, surface-growth]
updated: 2026-12-08
sources:
  - "Method: Newman and Ziff (2000), Phys. Rev. Lett. 85, 4104 and (2001), Phys. Rev. E 64, 016706 (one sweep for all p, union-find with path compression); Stauffer and Aharony, Introduction to Percolation Theory (1994) for the exponents; Kesten (1980), Commun. Math. Phys. 74, 41 (bond square, p_c = 1/2); Sykes and Essam (1964), J. Math. Phys. 5, 1117 (triangular and honeycomb thresholds). Checked against exact enumeration of small lattices."
flow:
  - { icon: flask, label: "Pick lattice" }
  - { icon: sliders, label: "Sizes, runs" }
  - { icon: curve, label: "Find p_c" }
  - { icon: eye, label: "See clusters" }
---

## What it does

This tool does the usual percolation experiments that people otherwise code by hand in Python or C. Take a lattice, occupy its sites (site percolation) or open its links (bond percolation) at random with probability p, and ask when a cluster first spans the lattice from top to bottom. It handles the square, triangular and honeycomb lattices in 2D and the simple cubic lattice in 3D. It uses the Newman-Ziff algorithm: add sites or bonds one at a time in a random order, keep clusters with a union-find structure, and turn the result into curves for every p at once with binomial weights. That makes a sweep over three sizes take about a second.

You get the spanning probability against p for several sizes, the crossing point of the curves as an estimate of the threshold p_c next to the exact or literature value, the share of sites in the largest cluster, the mean size of the finite clusters, and a finite-size scaling collapse with an adjustable exponent nu. A second card draws the clusters at one p, fits the cluster-size distribution n_s ~ s^-tau and measures the fractal dimension of the spanning cluster by box counting. For related pictures, see the [[ising-model]], the [[random-walk-diffusion]] simulator and the [[fractal-explorer]].

## How to use it

1. Pick an example, or a lattice and a kind (site or bond). Keep three sizes such as 16, 32, 64 and a few hundred runs.
2. Press Run. The headline gives the crossing estimate of p_c. Compare it with the exact value in the facts.
3. Move the nu slider (or press Find the best nu) and watch the curves fall on one line.
4. In the second card, leave p at p_c and draw clusters; tick the box for the fractal dimension (two estimates are shown, the mass-radius one is the better).
5. Download the curves as CSV or the report as an image, PDF or Word file.

## What each setting does

- **Lattice and kind**: where the randomness lives. Site means sites are occupied with probability p; bond means links are open with probability p.
- **Sizes L**: the side lengths to compare, separated by commas. Crossings between neighbouring sizes give the threshold.
- **Runs per size**: how many random orderings are averaged. The error falls like one over the square root of the runs.
- **Seed**: makes a run repeatable.
- **Exponent nu and threshold used**: the collapse plots spanning probability against (p - p_c) L^(1/nu). In 2D, nu = 4/3.
- **Probability p, side, lattices (second card)**: the single-p picture and the statistics averaged over that many lattices.

## How it works

For each run the sites or bonds are put in a random order. After the n-th one is added the sweep records whether a cluster touches both the top and the bottom layer, the size of the largest cluster, and the sum of squares of cluster sizes (for the mean size of finite clusters). Averaging over runs gives canonical values Q(n); the value at probability p is the sum over n of Binomial(M, n, p) Q(n). The threshold is read from where the spanning curves of neighbouring sizes cross, which converges much faster than the point where one curve reaches one half. Exact thresholds are: square bond 1/2, triangular site 1/2, triangular bond 2 sin(pi/18) = 0.3473, honeycomb bond 1 - 2 sin(pi/18) = 0.6527. Box counting covers the spanning cluster with boxes of size b = 2, 4, 8, ... and fits the count against 1/b.

## Worked example

Square bond percolation with L = 16, 32, 64 and 400 runs finds crossings near 0.4995, within 0.002 of the exact 1/2. Triangular site percolation gives about 0.498 (exact 1/2), honeycomb bond about 0.655 (exact 0.6527), and square site about 0.594 (the accepted value 0.5927). A 3 x 3 square lattice with bonds open at p = 1/2 spans with probability exactly 0.671875, which the sweep reproduces with 40 000 runs to within 0.005. At p_c on a 256 x 256 site lattice the spanning cluster has box-counting dimension about 1.80 to 1.85, a little under 91/48 = 1.896 because of finite size.

## Fractal dimension: mass-radius and box counting

At p_c the spanning cluster is a fractal whose mass grows as r^d_f, with d_f = 91/48 = 1.896 in two dimensions. The page measures it two ways. **Mass-radius** (the first row) takes many random sites of the spanning cluster, counts the cluster sites inside squares of radius r around each (a summed-area table makes every box instant), averages over the centres and over the lattices that span, and fits log mass against log (2r + 1) for r from 4 to L/16, where the lattice and the sample edge do not distort it. It reads 1.88 to 1.89 on 512 x 512 lattices (error bar about 0.004 from blocks of runs; the small remaining deficit is the usual correction to scaling), within 0.015 of 91/48 on the square site, square bond and triangular site lattices. **Box counting** (the second row) counts the boxes of side b that touch the cluster; it reads about 4 % low on lattices of this size because the smallest and largest boxes bend the curve, so use it as a picture and the mass-radius number as the result. Both need p = p_c: away from it the page says so or the numbers drift.

## How the maths was checked

The test script recovers the exact thresholds, the square site and cubic values, compares the sweep with exact enumeration of 3 x 3 and 4 x 4 lattices computed by an independent Python script, checks the limits at p = 0 and 1 and the binomial weights, and measures tau, the fractal dimension (box sums against numpy slicing; mass-radius 91/48 within 0.03 on three lattices) and nu.

## Limits

- No continuum percolation, correlated or directed percolation, invasion percolation or forest-fire demo, and no periodic boundaries, so small lattices have strong edge effects. Research codes use lattices of 10^4 to 10^6 sites per side with many more runs.
- Spanning is top to bottom only; the triangular and honeycomb lattices are drawn as sheared square grids, which does not change thresholds but does change finite-size shapes.
- The fractal dimension and tau need a lattice at p_c and are rough on small ones (error 0.05 to 0.1). Both fractal-dimension methods are for 2D only; the mass-radius one needs at least 32 x 32 and a lattice at p_c with some runs that span (about half of them do).
- The threshold values for the square site and cubic lattices are literature numbers, not formulas.

## FAQs

**Why do the curves cross instead of all passing through one point?** Corrections to scaling shift each crossing slightly; the shift shrinks as the lattices grow.

**What is the difference between site and bond percolation?** Bond percolation opens links and always has the lower threshold on the same lattice.

**Why is nu 4/3?** It is the exact 2D value of the exponent of the correlation length; the collapse looks best near it.

**Is anything stored or uploaded?** No. Everything runs in your browser.
