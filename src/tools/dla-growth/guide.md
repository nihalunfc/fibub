---
name: Fractal growth
num: 3924
shelf: science
code: T1600
section: applied-mathematics
title: "Fractal growth: diffusion-limited aggregation, Eden growth and dielectric breakdown with fractal dimension (free)"
summary: "Grow fractal clusters from random walkers (diffusion-limited aggregation), from random edge sites (Eden) or from a Laplace field (dielectric breakdown with a power eta), and measure their fractal dimension by mass-radius and box counting. Runs in your browser."
status: live
ads: false
order: 3924
icon: curve
works: offline
updated: 2026-12-08
related: [fractal-explorer, percolation-simulator, random-walk-diffusion, pde-explorer, cellular-automata, surface-growth]
sources:
  - "Models: Witten and Sander, Diffusion-limited aggregation, a kinetic critical phenomenon, Physical Review Letters 47 (1981); Eden, A two-dimensional growth process (1961); Niemeyer, Pietronero and Wiesmann, Fractal dimension of dielectric breakdown, Physical Review Letters 52 (1984)."
  - "Checks: box counting gives log 8 / log 3 = 1.8928 for the Sierpinski carpet and 1 and 2 for a line and a filled square; DLA dimension about 1.71 (Meakin 1983 and later); Eden clusters are compact (dimension 2). Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick model" }
  - { icon: play, label: "Grow it" }
  - { icon: ruler, label: "Measure" }
---

## What it does

Some of the most intricate shapes in nature, such as lightning, frost on glass, mineral dendrites, electrodeposited metal and the fingers of water pushed into a thick liquid, grow by a very simple rule. This tool grows three kinds of cluster on a square grid and measures how fractal they are.

**Diffusion-limited aggregation (DLA)** releases a random walker far from the cluster. It wanders until it touches the cluster, and then it sticks. Walkers rarely reach the narrow gaps between branches, because the tips catch them first, so the arms grow and the gaps stay empty. **Eden growth** fills a random empty site next to the cluster with equal chance for all of them; nothing favours tips, so it stays a compact blob. The **dielectric breakdown model** solves Laplace's equation for a field that is 0 on the cluster and 1 on a far circle, and fills an edge site with a chance proportional to the field to the power eta. Eta = 1 gives the same statistics as DLA, eta = 0 gives Eden, and larger eta gives thinner, straighter bolts. Laplacian growth like this is also what drives Saffman-Taylor fingers, when a thin liquid is pushed into a thicker one between two plates. Related tools: [[fractal-explorer]] for fractals made by iterating a formula, [[random-walk-diffusion]] for the walkers themselves and [[percolation-simulator]] for another critical cluster.

## How to use it

1. Choose an example or set the model and sliders yourself, then press **Grow**.
2. Watch the cluster build. Colour shows when each particle joined: dark blue early, yellow late.
3. Read the **fractal dimension** by mass-radius and by box counting under the picture; the log-log charts show the fit.
4. Tap the cluster to read when a particle joined and how far it is from the seed. Download a PNG or the particle coordinates as a CSV file.

## What each setting does

- **Particles to grow**: how many sites the cluster gets before it stops. More particles give a better dimension estimate but take longer (DLA uses random walks, so it slows as the cluster grows).
- **Sticking chance** (DLA): the chance a walker sticks when it touches the cluster. Below 1 it can slip into gaps first, so the cluster is denser.
- **Hits needed to stick** (DLA): noise reduction. A site joins after that many walkers have touched it, which smooths the randomness and brings out the grid's own four-fold symmetry.
- **Eta** (dielectric breakdown): the power of the field. It is a growth bias towards the tips: 0 none, 1 DLA, 2 and more stronger.

## Worked example

Run **DLA, 3000 particles**. The cluster spans a radius of about 60 to 80 sites yet fills under 15 per cent of the disc that encloses it. The mass-radius chart gives a slope of about 1.6 to 1.7: the number of particles inside radius r grows like r to the power 1.7, not r squared as for a solid disc. Switch to **Eden growth** with the same number: the slope is 2.0 and about two thirds of the disc is filled. The only difference between the two models is whether the tips are favoured.

## Where it breaks

- **Lattice anisotropy**: on a square grid, large DLA clusters grow preferentially along the axes. The effect is visible when you use noise reduction (hits 8); the anisotropy number rises from about 0.1 to 0.8. Continuum DLA has no preferred direction.
- **Too few particles**: the dimension needs many scales. With 200 particles the fit is meaningless.
- **A large eta** makes a needle that hits the outer boundary of the field solver after a few hundred sites; the model then stops.

## FAQs

**Is the dimension exactly 1.71?** Large careful simulations with off-lattice walkers give about 1.71. Small clusters on a lattice, like the ones here, usually give 1.6 to 1.75 by mass-radius and a little less by box counting.

**Why does the cluster look different every time?** The walkers are random. The statistics (dimension, density) repeat; the picture does not.

**Why are the field solver clusters smaller?** Solving Laplace's equation after every added site costs far more than a random walk, so the dielectric breakdown clusters are limited to 1500 sites.

**Does anything leave my device?** No. The simulation runs in your browser and works offline once the page has loaded.
