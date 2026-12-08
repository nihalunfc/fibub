---
name: Hubbard model
num: 3951
shelf: science
code: T1652
section: condensed-matter-physics
title: "Hubbard model: exact diagonalisation of small clusters, Mott gap and mean field"
summary: "Solve small Hubbard clusters exactly: ground-state energy, double occupancy, spin correlations, charge and spin gaps, compared with mean field and the Lieb-Wu chain energy, in your browser."
status: live
ads: true
seoTitle: "Hubbard model calculator: exact diagonalisation online"
order: 3951
icon: sliders
works: offline
updated: 2026-12-08
related: [spin-chains, band-structure, dmrg-solver, ising-model, quantum-dynamics, density-matrices, kondo-impurity, optical-lattices, dmft-solver]
sources:
  - "Method: Hubbard (1963), Proc. R. Soc. A 276, 238; Lieb and Wu (1968), Phys. Rev. Lett. 20, 1445 for the exact energy of the infinite one-dimensional chain; Lanczos (1950), J. Res. Natl. Bur. Stand. 45, 255; Jordan and Wigner (1928) for the fermion signs; Lieb (1989), Phys. Rev. Lett. 62, 1201 for the half-filled ground state; Fazekas (1999), Lecture Notes on Electron Correlation and Magnetism, for unrestricted Hartree-Fock. Checked against numpy dense diagonalisation of an independently built Fock-space Hamiltonian and scipy quadrature of the Lieb-Wu integral."
flow:
  - { icon: sliders, label: "Pick cluster" }
  - { icon: flask, label: "Set t, U" }
  - { icon: curve, label: "Solve" }
  - { icon: eye, label: "Compare" }
---

## What it does

This tool does the everyday jobs people open QuSpin or a home-made exact-diagonalisation script for when they study the Hubbard model. It builds the Hamiltonian of electrons hopping on a small cluster (a chain, ring, ladder or rectangle of up to 12 sites) with amplitude t, an optional next-nearest-neighbour hopping t', and an on-site repulsion U between an up and a down electron. You choose the numbers of up and down electrons (half filling by default), and it finds the lowest energy levels by full diagonalisation or Lanczos iteration, up to about 260,000 states.

From the ground state it reports the energy, the total spin, the double occupancy and local moment, the kinetic energy, spin correlations and the spin structure factor, and the charge gap and spin gap from neighbouring particle-number sectors. Beside the exact answer it shows an unrestricted Hartree-Fock (mean-field) calculation of the same cluster, and for a half-filled chain the Lieb-Wu exact energy per site of the infinite chain. A sweep over U plots the crossover from a metal to a Mott insulator. For the spin model that appears at large U, see [[spin-chains]]; for free electrons on a lattice, [[band-structure]]; for larger one-dimensional systems, [[dmrg-solver]].

## How to use it

1. Pick an example or set the lattice: Lx sites along x and Ly rows (Ly = 1 is a chain), open or periodic ends.
2. Set t, t' and U. Leave N up and N down empty for half filling, or type numbers to dope the cluster.
3. Read the results; they update when you change a box. Large clusters take a few seconds, and there is a Stop button.
4. Use the U sweep to see how energy, double occupancy, the antiferromagnetic structure factor and the charge gap change with interaction strength.
5. Download the data as CSV, copy the results, or download the report as PNG, PDF or Word.

## What each setting does

- **Lx, Ly, Ends**: the cluster. Sites are numbered x + Lx times y. A periodic ring of two sites has a single bond.
- **t, t'**: hopping to nearest neighbours and next-nearest neighbours (diagonals on a rectangle). t sets the unit of energy.
- **U**: the repulsion when two electrons share a site. Negative U is allowed (attractive model).
- **N up, N down**: the electron numbers of each spin. The ground state is searched in this sector; at half filling the sector with equal numbers holds the true ground state of a bipartite cluster.
- **Charge and spin gaps**: runs neighbouring sectors. The charge gap is E(N+1) + E(N-1) - 2E(N) with the added or removed electron of the same spin; the spin gap is the cost of the lowest state with one more up and one fewer down electron.
- **Mean field**: unrestricted Hartree-Fock starting from a Neel pattern.

## The method

The basis is the set of occupation patterns with N up and N down electrons. The Hamiltonian is written as hopping of up electrons, hopping of down electrons and the diagonal term U times the number of doubly occupied sites; fermion signs come from the number of occupied sites between the two ends of a hop. The lowest levels come from Lanczos iteration with full re-orthogonalisation (or Householder and QL for small sectors). The double occupancy is the sum over sites of the expectation of n-up times n-down; the spin structure factor is S(q) = (1/L) sum over i, j of cos(q (r_i - r_j)) times the Sz-Sz correlation. The total spin comes from the norm of S+ applied to the ground state. In mean field, each spin sees the other spin's average density, U n(i, other spin); the equations are iterated to self-consistency and the energy is the sum of orbital energies minus U times the sum of n-up n-down. The Lieb-Wu energy is E/L = -4t times the integral from 0 to infinity of J0(w) J1(w) / (w (1 + exp(wU/2t))) dw.

## Worked example

Two sites with U = 4t: the ground state is a singlet with E0 = (U - sqrt(U^2 + 16 t^2))/2 = -0.828427. For a ring of four sites at half filling with U = 4t the program gives E0 = -2.102748 (numpy: -2.102748), a double occupancy of 0.0718 per site, S(pi) = 0.549, a charge gap of 2.70 and a spin gap of 0.296; mean field gives -0.4408 per site against the exact -0.5257, as it must (it is a variational energy). On an eight-site ring at U = 4t the exact energy is -0.57544 per site, close to the Lieb-Wu value -0.57373 for the infinite chain.

## Limits

QuSpin, ALPS and the DMRG codes handle symmetry-reduced sectors, larger clusters, many more observables, finite temperature and dynamics (spectral functions, optical conductivity). This tool has no symmetry reduction, so it stops at 12 sites and 260,000 states, gives no spectral functions and has no time evolution. Mean field is a single Neel-type solution; it does not look for stripes or superconducting order. Periodic clusters with degenerate ground states give an arbitrary mix of the degenerate states for the correlations.

## FAQs

**Why does the 8-site ring differ a little from the Lieb-Wu value?** A finite ring has size corrections of order 1/L^2; the Lieb-Wu number is for an infinite chain.

**Why is the mean-field energy higher?** It is a variational upper bound: a single product state cannot capture the quantum fluctuations. It does show a magnetic gap that the exact calculation lacks (the exact finite cluster is a singlet).

**What is the charge gap at half filling?** The Mott gap: the energy cost of moving an electron away, which for large U is about U minus the bandwidth.

**Which U shows the crossover?** In one dimension there is a gap for any U above zero, but it is exponentially small at small U; on a finite ring the sweep shows the smooth rise.
