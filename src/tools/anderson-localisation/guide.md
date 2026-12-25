---
name: Anderson localisation
num: 4040
shelf: science
code: T1740
section: condensed-matter-physics
title: "Anderson localisation: localisation length, IPR, level statistics and kicked rotor online"
seoTitle: "Anderson localisation calculator: xi, IPR, level stats"
summary: "Disordered tight-binding chains, squares and cubes: localisation length from transfer matrices, participation ratios, level-spacing statistics and the 3D metal-insulator transition, plus the Aubry-Andre quasi-periodic chain and the quantum kicked rotor, in your browser."
status: live
ads: true
order: 4040
icon: wave
works: offline
updated: 2026-12-08
related: [random-matrices, quantum-transport, spin-chains, hubbard-model, topological-bands, quantum-dynamics]
sources:
  - "Anderson, P. W. (1958), Phys. Rev. 109, 1492: absence of diffusion in certain random lattices. Abrahams, Anderson, Licciardello and Ramakrishnan (1979), Phys. Rev. Lett. 42, 673: scaling theory."
  - "Transfer-matrix Lyapunov exponent and the weak-disorder formula: Thouless (1979), in Ill-Condensed Matter; Kappus and Wegner (1981), Z. Phys. B 45, 15 for the band-centre anomaly; Kramer and MacKinnon (1993), Rep. Prog. Phys. 56, 1469."
  - "Aubry and Andre (1980), Ann. Israel Phys. Soc. 3, 133: self-dual quasi-periodic model, Lyapunov exponent ln(V/2)."
  - "Level-spacing ratio: Oganesyan and Huse (2007), Phys. Rev. B 75, 155111; Atas, Bogomolny, Giraud and Roux (2013), Phys. Rev. Lett. 110, 084101. 3D critical disorder W_c = 16.54 (box distribution): Slevin and Ohtsuki (1999), Phys. Rev. Lett. 82, 382, and later work."
  - "Kicked rotor: Casati, Chirikov, Izrailev and Ford (1979), Lecture Notes in Physics 93, 334; Fishman, Grempel and Prange (1982), Phys. Rev. Lett. 49, 509; Shepelyansky (1987), Physica D 28, 103."
  - "Eigenvalue routines: EISPACK tred2 and tql2 (Smith et al.), as in JAMA. Checked against numpy dense diagonalisation and scipy Bessel functions."
flow:
  - { icon: flask, label: "Pick lattice" }
  - { icon: sliders, label: "Disorder" }
  - { icon: wave, label: "States" }
  - { icon: chart, label: "Statistics" }
---

## What it does

A wave in a perfect crystal spreads out freely. Add random energy shifts on the sites and, as Philip Anderson showed in 1958, the waves can stop spreading: the states shrink to a finite size and the material turns from a metal into an insulator without any change in electron number. This page lets you build that model and measure the effect: a tight-binding chain, square lattice or cubic lattice with random on-site energies (box, Gaussian or binary), or a chain with a quasi-periodic potential (the Aubry-Andre model). It is a free, in-browser stand-in for the everyday jobs people write transfer-matrix and exact-diagonalisation codes for: the Lyapunov exponent and localisation length at each energy, the inverse participation ratio, the level-spacing ratio, one eigenstate in a picture, and a scan over the disorder to see the 3D metal-insulator transition. A separate card runs the quantum kicked rotor, where the same physics shows up as dynamical localisation in momentum. Read [[random-matrices]] for the level statistics, then see [[quantum-transport]] and [[spin-chains]] for related transport and many-body problems.

## How to use it

1. Pick an example from the list or choose the lattice yourself.
2. Set the disorder W (the full width of the random energy box, in units of the hopping) and the size L. Random samples averages several disorder realisations; the seed makes a run repeatable.
3. Read the headline: the mean level-spacing ratio and whether it looks metal-like or insulator-like. In 1D and Aubry-Andre mode a transfer-matrix curve of gamma(E) is added.
4. Use Scan the disorder to sweep W and see the ratio fall from 0.53 to 0.39.
5. Download the numbers as CSV, a plot as SVG, or the whole report as an image, PDF or Word file.

## What each setting does

- **Lattice**: 1D chain, 2D square or 3D cubic with random energies, or the 1D Aubry-Andre chain with a cosine potential.
- **Disorder W**: random energies are drawn between -W/2 and W/2 (box). Gaussian has the same variance; binary puts each site at plus or minus W/2. For Aubry-Andre this box holds the amplitude V of V cos(2 pi beta n + phase).
- **Size L**: sites along each side (up to 1100 sites in total, so 1D up to 1100, 2D up to 33, 3D up to 10).
- **Edges**: open, or periodic (a ring, torus). Level statistics are usually taken with periodic edges.
- **Random samples and seed**: how many disorder realisations are averaged, and the random-number seed.
- **beta, phase**: frequency and phase of the quasi-periodic cosine. The golden ratio 0.618 is the classic irrational choice.
- **Kick strength K and effective h**: the kicked rotor H = p^2/2 + K cos(theta) summed over unit-time kicks, with momentum p = h n.

## The method

The hopping between neighbours is 1 and hbar = 1. The Hamiltonian is H = sum over neighbours of (|i><j| + |j><i|) + sum of eps_i |i><i|.

- **Lyapunov exponent (1D).** The amplitude obeys psi(n+1) = (E - eps_n) psi(n) - psi(n-1). The page multiplies these transfer matrices along 60000 sites (renormalising each step) in four independent chains and averages ln of the growth; gamma = 1/xi is the inverse localisation length. For weak box disorder the perturbative result is gamma = W^2 / (24 (4 - E^2)), so xi = 96/W^2 at the band centre, where a small known anomaly lowers gamma by about 7% (Kappus and Wegner).
- **Aubry-Andre.** For H = hop + V cos(2 pi beta n) with irrational beta, every energy in the spectrum has gamma = max(0, ln(V/2)), so there is a sharp transition at V = 2 and no mobility edge.
- **Exact diagonalisation.** Tridiagonal (1D, open) or Householder plus QL (the rest) give all eigenvalues and eigenvectors. The inverse participation ratio is IPR = sum |psi|^4. For a state exp(-|x|/xi) one gets IPR near 1/(2 xi) up to a factor of order one, shown as the participation length.
- **Level-spacing ratio.** r = min(s, s')/max(s, s') for consecutive gaps in the middle half of the spectrum needs no unfolding. The mean is 0.386 for independent (Poisson) levels, 0.531 for the orthogonal random-matrix class (GOE) and 0.600 for GUE. In 3D the metal-insulator transition for the box distribution sits at W_c = 16.54.
- **Kicked rotor.** One period is a kick followed by free rotation: psi_n -> exp(-i h n^2/2) sum over m of (-i)^(n-m) J(n-m)(K/h) psi_m, with Bessel functions J. The classical energy grows as K^2/(2 h^2) per kick; the quantum value stops growing after a time of the order of the localisation length.

## Worked example

The default example is a 300-site open chain with W = 2. Theory gives gamma(0) = 4/96 = 0.0417, a localisation length of 24 sites. The transfer matrices (seed 1) give gamma = 0.0392 +/- 0.0006, xi = 25.5 sites, which is the expected 6% below the weak-disorder value. The chain is a Poisson-like insulator: the mean level-spacing ratio of 6 samples is 0.399 +/- 0.014. On the 3D cube of 8 x 8 x 8 sites with periodic edges (20 samples) the mean ratio is 0.533 at W = 8 (GOE, metal), 0.515 at W = 16.5 and 0.440 at W = 30, falling toward the Poisson value. For the Aubry-Andre chain at V = 3 the exponent is ln 1.5 = 0.405 at every energy tried. The kicked rotor with K = 5 and h = 1 starts out diffusing at about K^2/(2h^2) = 12.5 per kick and stops after a few tens of kicks, ending with <n^2> of order 100 (it fluctuates from kick to kick).

## Limits

This is a small-system teaching and exploration tool. It does not do finite-size scaling of the Kramer-MacKinnon quasi-1D strips needed for precise critical exponents, multifractal analysis, non-Hermitian or interacting (many-body localisation) problems, or lattices bigger than about 1100 sites. The level-ratio statistics at one size give the trend, not the exact critical disorder; use curves for several sizes and look for the crossing. Long-range hopping, magnetic fields and spin-orbit coupling are not included.

## FAQs

**Why are all states localised in 1D, even for weak disorder?** Scaling theory says 1D and 2D have no true metal for uncorrelated disorder, only a localisation length that is large when W is small (about 96/W^2 sites in 1D).

**What is a mobility edge?** An energy that separates localised from extended states. The 3D model has them; the Aubry-Andre model does not.

**Why does the level ratio hover between 0.39 and 0.53?** Small samples and a finite size smear the sharp change; try the scan with L = 6, 8 and 10.

**Is anything uploaded?** No. Everything runs in your browser and works offline once loaded.
