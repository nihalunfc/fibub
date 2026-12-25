---
name: Phonon dispersion
num: 3603
shelf: science
code: T1379
section: condensed-matter-physics
title: "Phonon dispersion: bands, density of states and heat capacity of a spring lattice online"
summary: "Build a crystal from masses and springs and get its phonon dispersion along a Brillouin-zone path, density of states, sound speeds and heat capacity with Debye and Einstein fits, all in your browser."
status: live
ads: false
order: 3603
icon: sliders
works: offline
updated: 2026-12-08
related: [band-structure, brillouin-zone, heat-capacity-fitter, spin-chains, dmrg-solver, elastic-tensor, phonon-transport]
sources:
  - "Born, M. and von Karman, T. (1912), Phys. Z. 13, 297; Maradudin, A. A., Montroll, E. W., Weiss, G. H. and Ipatova, I. P. (1971), Theory of Lattice Dynamics in the Harmonic Approximation, Academic Press; Togo, A. and Tanaka, I. (2015), Scr. Mater. 108, 1 (conventions); Debye (1912), Ann. Phys. 39, 789; Einstein (1907), Ann. Phys. 22, 180. Checked against a brute-force numpy dynamical matrix, the analytic diatomic chain and scipy quadrature."
flow:
  - { icon: flask, label: "Build" }
  - { icon: curve, label: "Bands" }
  - { icon: check, label: "C(T)" }

---

## What it does

This tool does the everyday jobs people open phonopy for when the force constants are simple: build a crystal out of masses and springs, get the dynamical matrix, and plot the phonon dispersion along a path through the Brillouin zone, the density of states and the heat capacity. Type the lattice vectors, the atoms in the cell and the spring constant of each neighbour shell (a central constant k, and an optional transverse constant kt for shear and out-of-plane motion), or load a preset: monatomic and diatomic chains, square and triangular sheets, a graphene-like honeycomb, and simple cubic, body-centred and face-centred cubic crystals. It works in 1, 2 or 3 dimensions with up to 6 atoms per cell.

The bands come from diagonalising the dynamical matrix D(q) at every point of the path, the density of states from a fine mesh of wave vectors, and the heat capacity from summing the Einstein function over every mode. The tool then fits Debye and Einstein models to that curve so you can see how far a real band structure is from the textbook pictures, and reports sound speeds from the slope at Gamma and the group velocity at any q you type. It is not an ab initio code: you supply the spring constants. To place the points of the path, [[brillouin-zone]] and [[band-structure]] show the zones and electron bands of the same lattices, and [[heat-capacity-fitter]] fits measured heat capacities.

## How to use it

1. Pick a preset, or set the dimension, the number of displacement directions and the lattice vectors (one row each).
2. List the atoms (name, mass, position in lattice fractions) and the spring shells, nearest first. The path is a list of labelled points in reciprocal-lattice fractions.
3. Press Calculate. The dispersion appears first, then the density of states and the heat capacity while the mesh runs (Stop ends it).
4. Type any wave vector under "Look at one wave vector" for its frequencies and group speeds. Download the CSV, PNG, SVG or a report.

## What each setting does

- **Displacement directions**: 1 is motion along a line, 2 in a plane, 3 in space. A honeycomb sheet with 3 gives six bands, including out-of-plane (flexural) ones.
- **Shell k and kt**: the force constant tensor of a bond is k n n^T + kt (1 - n n^T), with n the unit vector along the bond. Next-nearest shells are what keep many lattices stable against shear.
- **hbar omega unit in kelvin**: 1 keeps reduced units; a number such as 100 converts the heat capacity axis to kelvin.
- **Mesh**: the number of q points per direction for the density of states; empty means automatic.
- **Smoothing**: a Gaussian of the chosen width on the histogram density of states (the heat capacity itself uses every frequency, not the histogram).

## The method

For atoms of mass m_a in cells R the equations of motion m_a u'' = -sum Phi u give the dynamical matrix D_ab(q) = (m_a m_b)^(-1/2) sum_R Phi_ab(R) exp(i q.R), with the self terms fixed by the acoustic sum rule so that omega = 0 at Gamma. Frequencies are the square roots of its eigenvalues; a negative eigenvalue is shown as a negative frequency and flagged as an instability. Group velocities follow from the Hellmann-Feynman rule. The heat capacity per atom is (1/(N_q N_atoms)) sum x^2 e^x / (e^x - 1)^2 with x = hbar omega / kT. The Debye model has C proportional to T^d at low T, and the Einstein model drops exponentially; both tend to the Dulong-Petit value (3 k_B per atom in 3D).

## Worked example

The diatomic chain with masses 1 and 2, spring k = 1 and a cell of length 2 has the closed form omega^2 = k (1/m1 + 1/m2) +- k sqrt((1/m1 + 1/m2)^2 - 4 sin^2(q d) / (m1 m2)). The tool gives the top optical frequency sqrt(3) = 1.7321 at Gamma, an acoustic band that ends at 1 and an optical band that starts at sqrt(2) = 1.4142 at the zone edge, so a gap from 1 to 1.4142 where no phonon can propagate. The sound speed is sqrt(2/3) = 0.8165. Fitting Debye and Einstein models to its heat capacity gives theta_D = 2.209 and theta_E = 1.048 in units of hbar omega / k_B. The checks in tests/research2/phonon-dispersion.mjs compare every preset with an independent brute-force numpy construction to 1e-9, and the heat capacity of the monatomic chain with numerical integration.

## Limits

Phonopy and similar packages read force constants from first-principles runs, handle real crystal symmetry, long-range dipole (LO-TO) splitting, supercells, anharmonicity and thermal conductivity. This tool takes spring models only (central plus transverse, no bond-bending terms, so the flexural band of the honeycomb preset is linear rather than q squared), no charges, and at most 6 atoms per cell. Treat its Debye temperatures as model results, not measured values.

## FAQs

**Why is my crystal unstable?** Some frequency squared is negative. Add next-nearest springs or raise kt; central nearest-neighbour springs alone cannot resist shear in a square lattice.

**What are the units?** Whatever k/m gives: frequencies are in sqrt(k/m) with lengths in the units of your lattice vectors.

**Why does the Debye fit miss at intermediate T?** Real dispersions bend away from a straight line, so the Debye model is only exact at very low T.

**Is anything uploaded?** No. Everything is computed in your browser and works offline.
