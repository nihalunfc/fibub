---
name: Lattice Monte Carlo
num: 3602
shelf: science
code: T1378
section: thermodynamics-and-statistical-physics
title: "Lattice Monte Carlo: Ising, Potts, XY and Heisenberg simulations with Wolff and Binder cumulant online"
summary: "Simulate the Ising, Potts, XY and Heisenberg models on square, triangular and cubic lattices with Metropolis, heat bath, Wolff and Swendsen-Wang updates, with jackknife errors, autocorrelation times and Binder crossings, all in your browser."
status: live
ads: false
order: 3602
icon: sliders
works: offline
updated: 2026-12-08
related: [ising-model, percolation-simulator, spin-chains, mcmc-fitter, partition-function, path-integral-mc, kinetic-monte-carlo, classical-dft, spin-glass]
sources:
  - "Metropolis, N., Rosenbluth, A. W., Rosenbluth, M. N., Teller, A. H. and Teller, E. (1953), J. Chem. Phys. 21, 1087; Swendsen, R. H. and Wang, J.-S. (1987), Phys. Rev. Lett. 58, 86; Wolff, U. (1989), Phys. Rev. Lett. 62, 361; Binder, K. (1981), Z. Phys. B 43, 119 (cumulant); Ferrenberg, A. M. and Swendsen, R. H. (1988), Phys. Rev. Lett. 61, 2635 (reweighting)."
  - "Exact results: Onsager (1944), Phys. Rev. 65, 117; Yang (1952), Phys. Rev. 85, 808; Houtappel (1950), Physica 16, 425; Wu (1982), Rev. Mod. Phys. 54, 235. Critical points: Hasenbusch (2005), J. Phys. A 38, 5869 (XY BKT); Campostrini et al. (2002), Phys. Rev. B 65, 144520 (Heisenberg). Checked against scipy and numpy in tests/research2/lattice-monte-carlo.mjs."
flow:
  - { icon: sliders, label: "Set model" }
  - { icon: curve, label: "Sweep T" }
  - { icon: check, label: "Read Tc" }

---

## What it does

This tool does the everyday jobs people write a small Monte Carlo program for: simulate a classical spin model on a lattice, sweep the temperature, and read off the energy, magnetisation, specific heat, susceptibility and Binder cumulant with honest error bars. You can choose the Ising, Potts (q = 2 to 12), XY or Heisenberg model, on a square, triangular or cubic lattice, and update it with Metropolis, heat bath, Wolff cluster or Swendsen-Wang moves. Several lattice sizes run one after the other in a background thread, so the page stays responsive and a Stop button ends the run after the current temperature.

Near a continuous transition single-spin updates slow down badly (critical slowing down), which is why the cluster moves are there: the tool measures the integrated autocorrelation time tau for you, so you can see Wolff beat Metropolis with your own eyes. The 2D Ising example is exactly solvable, so the energy and magnetisation curves are drawn on top of Onsager's and Yang's closed forms and the Binder curves of different sizes cross at the known critical temperature. For the next step, [[ising-model]] lets you watch a single Ising lattice flip live, [[percolation-simulator]] shows the geometric side of the same clusters, and [[spin-chains]] solves the quantum version exactly.

## How to use it

1. Pick an example (2D Ising, 3-state and 5-state Potts, the 2D XY model with vortices, 3D Heisenberg, triangular Ising, 3D Ising, Ising in a field) or set the model, lattice, update rule, coupling J and field h yourself.
2. Type the lattice sizes (for example 8, 16, 32), the temperature range and number of points, the warm-up and measured sweeps. Press Run; results appear point by point.
3. Read the Binder crossing line, then the energy, magnetisation, specific heat, susceptibility and Binder plots. The table shows every value with its error, the autocorrelation times and the acceptance rate.
4. Download the table as CSV, the plots as PNG or SVG, or a report as image, PDF or Word.

## What each setting does

- **Update**: Metropolis flips one spin at a time and works everywhere; heat bath draws a spin from its exact local distribution (Ising, Potts, Heisenberg); Wolff grows and flips one cluster at a time (all models, no field); Swendsen-Wang flips all clusters at once (Ising and Potts, no field).
- **Sizes**: the Binder cumulant crossing needs at least two sizes. Larger lattices cost L^d per sweep.
- **Warm-up and measured sweeps**: warm-up sweeps are thrown away so the system forgets its start; each temperature starts from the previous configuration. Errors are jackknife errors over 20 blocks, so they stay honest when samples are correlated, as long as a block is much longer than tau.
- **Sweeps between samples**: thins the series; it does not change the physics, only how often a value is recorded.
- **Seed**: the same seed and settings give the same numbers.

## The method

For the Ising model E = -J sum s_i s_j - h sum s_i, with Boltzmann weight exp(-E/T). Metropolis accepts a flip with probability min(1, exp(-dE/T)). The Wolff algorithm adds each aligned neighbour to a cluster with probability 1 - exp(-2J/T) (for Potts 1 - exp(-J/T); for XY and Heisenberg the spin is reflected about a random axis with p = 1 - exp(-2 J (s.r)(s'.r)/T)), then flips the cluster. Per-site quantities are e = <E>/N, m = <|M|>/N, C = N (<e^2> - <e>^2) / T^2, chi = N (<m^2> - <m>^2) / T and the Binder cumulant U = 1 - <m^4> / (g <m^2>^2), with g = 3 for Ising and Potts, 2 for XY and 5/3 for Heisenberg. The XY helicity modulus is the stiffness against a twist of the boundary, and vortices are counted from the winding around each plaquette. Errors come from the jackknife, and tau from a windowed sum of the autocorrelation function.

## Worked example

2D Ising, L = 32, Wolff updates, 400 warm-up and 3000 measured sweeps, seed 11. At T = 3.0 the tool gives e = -0.8168 +- 0.0014 and the exact (Onsager) value is -0.8173, so they agree within one error bar; at T = 1.5 it gives e = -1.9508 +- 0.0005 against exact -1.9511, and |m| = 0.9864 against Yang's 0.9865. The critical temperature is T_c = 2J / ln(1 + sqrt 2) = 2.2692 J, and the Binder curves of L = 8 and L = 24 cross there within a few hundredths. These values, and 40 more checks against exact results, scipy elliptic integrals and numpy statistics, are run by tests/research2/lattice-monte-carlo.mjs.

## Limits

Research codes also do quantum Monte Carlo, continuous-time and worm algorithms, parallel tempering, multicanonical runs, disordered couplings, antiferromagnets on frustrated lattices (negative J is not supported here), more lattices and tens of millions of sites. This tool is for ferromagnetic models up to 70,000 sites, in your browser tab. Histogram reweighting is in the library used for the checks, but there is no reweighting control on the page yet. The BKT transition of the XY model has only logarithmic size dependence, so crossings are shifted upward at small L.

## FAQs

**How long should I run?** Measured sweeps should be at least 50 times tau for the largest size; the table shows tau.

**Why do the Binder curves not cross at one point?** Corrections to scaling shift the crossing for small sizes; use larger L and compare pairs.

**Why is Swendsen-Wang refused for the XY model?** Its cluster rule here is for discrete spins. Use Wolff.

**Why does the 5-state Potts curve dip instead of crossing?** That transition is weakly first order with a very long correlation length.

**Is anything uploaded?** No. The simulation runs in your browser and nothing leaves the page.
