---
name: Self-avoiding walks
num: 4256
shelf: science
code: T1956
section: complex-systems-and-network-science
title: "Self-avoiding walks: pivot algorithm, exact counts, polymer scaling (free)"
summary: "Grow walks that never revisit a site on square, triangular and honeycomb lattices: exact counts, connective constant estimates, the 3/4 scaling law on a log-log plot, and the pivot and Rosenbluth methods for long chains."
seoTitle: "Self-avoiding walk simulator: pivot algorithm, counts"
status: live
ads: false
order: 4256
icon: sliders
works: offline
updated: 2026-12-08
related: [random-walk-diffusion, percolation-simulator, markov-chains, power-laws, lattice-monte-carlo, random-graphs, polymer-chains]
sources:
  - "N. Madras and G. Slade, The Self-Avoiding Walk, Birkhauser (1993): the standard book on the counts, the connective constant and the scaling law."
  - "H. Duminil-Copin and S. Smirnov, The connective constant of the honeycomb lattice equals the square root of 2 + the square root of 2, Annals of Mathematics 175 (2012), 1653-1665."
  - "B. Nienhuis, Exact critical point and critical exponents of O(n) models in two dimensions, Physical Review Letters 49 (1982), 1062-1065: the exponent 3/4 in two dimensions. P. J. Flory, The configuration of real polymer chains, Journal of Chemical Physics 17 (1949), 303-310: the first estimate."
  - "N. Madras and A. D. Sokal, The pivot algorithm: a highly efficient Monte Carlo method for the self-avoiding walk, Journal of Statistical Physics 50 (1988), 109-186. M. N. Rosenbluth and A. W. Rosenbluth, Monte Carlo calculation of the average extension of molecular chains, Journal of Chemical Physics 23 (1955), 356-359."
  - "Square-lattice counts 4, 12, 36, 100, 284 ... are OEIS A001411, triangular A001334, hexagonal A001668; this tool reproduces them by its own enumeration, and its tests compare the pivot algorithm and the Rosenbluth weights with those counts. The connective constants 2.63816 (square) and 4.1508 (triangular) are numerical estimates from series enumerations, not proved values; the honeycomb value is exact."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: play, label: "Grow walk" }
  - { icon: curve, label: "Log-log" }
  - { icon: calculator, label: "Counts" }
---

## What it does

A self-avoiding walk takes steps on a lattice and never visits the same site twice. It is the simplest model of a polymer: a chain of atoms cannot pass through itself. Even though the rule is trivial, almost nothing about it has been proved in two dimensions, and the numbers that matter are strange. The number of walks of n steps, c_n, grows like μ^n for a constant μ that depends on the lattice. The average end-to-end distance grows like n^(3/4), faster than the n^(1/2) of an ordinary random walk, because the chain pushes itself apart.

This tool makes walks three ways: the pivot algorithm for long chains (up to 1,500 steps), Rosenbluth growth with weights, and plain simple sampling, which shows why the first two exist. It counts all walks up to 18 steps on the square lattice, 12 on the triangular lattice and 26 on the honeycomb lattice, plots how fast R² grows with n, and shows where growth methods break. For ordinary random walks see [[random-walk-diffusion]], for another lattice model with a critical point see [[percolation-simulator]], and for the statistics of chain-like processes see [[markov-chains]].

## How to use it

1. Pick a lattice and an example. On the Walks tab choose a method and the number of steps, then press New walk. Blue is the start, orange the end and the dashed line is the end-to-end distance R.
2. Pivot walks have a Shake more button that runs more moves from the same walk.
3. On Counts you get the table of c_n, the ratios c_n / c_(n−1), the corrected estimate of μ and the mean R² for every n up to the limit you set. A chart shows the estimates approaching the true μ.
4. On Size press Run to sample walks of 16 to 1,024 steps by pivots and see the points land on a line of slope 3/2 (for R²), not 1.
5. On Traps press Run both tests to see how naive methods fail.

## What each setting does

- **Lattice**: square (4 neighbours), triangular (6) or honeycomb (3).
- **Pivot algorithm**: pick a site on the walk at random and rotate or reflect everything on one side of it; keep the new walk only if it still never crosses itself. Every walk of the right length is equally likely in the long run, and a move changes a large part of the walk at once.
- **Growth with Rosenbluth weight**: add one site at a time at a random free neighbour. Because some walks are more likely to be grown than others, each carries a weight, the product of the number of free neighbours at each step. The average weight of full walks of n steps equals c_n.
- **Simple sampling**: make an ordinary random walk of n steps and keep it only if it never revisits a site, trying up to 300,000 times.
- **Corrected ratio**: c_n / c_(n−1) is about μ (1 + (γ − 1)/n) with γ = 43/32, so dividing by that factor removes the main error.

## Worked example

On the square lattice c_1 = 4, c_2 = 12 (not 16, since going back is forbidden), c_3 = 36, c_4 = 100, c_5 = 284 and c_10 = 44,100. The mean R² is 1 for one step and 8/3 = 2.667 for two (4 straight walks with R² = 4 and 8 bent walks with R² = 2). On the honeycomb lattice c_6 = 90, not 96, because six of the 96 walks close a hexagon. With 22 steps its corrected ratio is already within about 1% of the exact value √(2 + √2) = 1.84776. On the Size tab the pivot points for n = 16 to 1,024 give a slope near 1.5, so R grows like n^0.75. A 1,000-step chain on the square lattice has R² around 24,000 (R about 155), against R² = 1,000 (R about 32) for a random walk of the same length.

## When it breaks

- **Growth gets trapped.** Choosing a random free neighbour at each step walks into dead ends: on the square lattice half of the growths are stuck by about 60 steps. Trapped growths count for nothing, and surviving ones are not equally likely, which is why the weights are needed.
- **Simple sampling fails for long walks.** The chance that an n-step random walk avoids itself is c_n / 4^n on the square lattice: about 1.9% at 12 steps, 0.08% at 20 and about one in 4 million at 40 (an estimate from the known growth law), so 300,000 tries usually find nothing. The tool shows the last failed attempt.
- **Exact counting stops early.** The number of walks grows by 2.64 times per step on the square lattice, so counting one by one is limited to about 18 steps here. Cleverer methods count much longer walks.
- **Rosenbluth weights vary wildly.** For long chains a few walks carry nearly all the weight, so estimates of c_n get noisy.

## FAQs

**Why 3/4?** Flory's argument balanced the swelling from self-avoidance against the stretching cost and gave 3/4 in two dimensions; later work (Nienhuis, 1982) showed it exact, though not by a full rigorous proof.

**Is μ known?** For the honeycomb lattice μ = √(2 + √2), proved in 2010. For the square lattice only numerical estimates, about 2.63816, are known.

**Does anything leave my device?** No, it all runs in your browser.
