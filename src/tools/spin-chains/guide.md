---
name: Spin chains
num: 3337
shelf: science
code: T1314
section: condensed-matter-physics
title: "Spin chains: exact diagonalisation of Heisenberg, XXZ and Ising chains online"
summary: "Solve small quantum spin-1/2 and spin-1 chains exactly: ground-state energy, gap, entanglement entropy and central charge, correlations, level statistics and real-time quenches, in your browser."
status: live
ads: true
order: 3337
icon: sliders
works: offline
updated: 2026-12-30
related: [ising-model, band-structure, operator-algebra, quantum-dynamics, bloch-sphere, partition-function, dmrg-solver, vqe-playground, hubbard-model, density-matrices, micromagnetics, frustrated-magnets, bethe-ansatz]
sources:
  - "Method: Lanczos (1950), J. Res. Natl. Bur. Stand. 45, 255 (with full re-orthogonalisation); Householder tridiagonalisation and QL iteration (Wilkinson and Reinsch 1971). Bethe (1931), Z. Phys. 71, 205 and Hulthen (1938) for the Heisenberg energy 1/4 - ln 2. Pfeuty (1970), Ann. Phys. 57, 79 for the transverse-field Ising solution. Calabrese and Cardy (2004), J. Stat. Mech. P06002 for the entropy formula. Oganesyan and Huse (2007), Phys. Rev. B 75, 155111 and Atas et al. (2013), Phys. Rev. Lett. 110, 084101 for the level-spacing ratio. Checked against numpy dense diagonalisation."
flow:
  - { icon: flask, label: "Pick chain" }
  - { icon: sliders, label: "Couplings" }
  - { icon: curve, label: "Solve" }
  - { icon: eye, label: "Read plots" }
---

## What it does

This tool does the everyday jobs people open QuSpin or a home-made exact-diagonalisation script for. It builds the Hamiltonian of a short chain of quantum spins, spin 1/2 up to 16 sites or spin 1 up to 10 sites, with open or periodic ends. You choose the couplings Jx, Jy, Jz between neighbours, a next-nearest-neighbour ratio J2, fields along x and z, a single-ion term D for spin 1, and a defect field on one site. Presets cover the Heisenberg chain, the XX chain, the transverse-field Ising chain at and away from its critical point, an XXZ chain, the J1-J2 chain at the Majumdar-Ghosh point, a chaotic chain and the spin-1 Haldane chain.

It then finds the lowest energy levels (by Lanczos iteration, or full diagonalisation for small sectors), the ground state, and from the ground state the entanglement entropy for every cut, the correlation functions from one site, the magnetisation, and a fitted central charge. A sweep plots energy, gap and entropy against any parameter, and a quench starts from a product state and follows it in real time. Everything runs in a background worker, so the page stays responsive. To see the same physics in a classical model, try the [[ising-model]]; for the free-electron version of a chain, see [[band-structure]]; and for open-system dynamics of a few spins, use [[quantum-dynamics]].

## How to use it

1. Pick an example, or choose spin, number of sites, ends and couplings.
2. Press Run (it also runs when a preset loads). Read the facts, the entanglement plot and the correlations.
3. Use the sweep to scan one parameter, for instance Jz from -1 to 2 to cross from the XX chain to the ferromagnet and the Heisenberg point.
4. Use the quench to watch a Neel state melt.
5. Download CSV files, copy the numbers, or save the report as an image, PDF or Word file.

## What each setting does

- **Jx, Jy, Jz**: coupling of SxSx, SySy and SzSz on each bond. Jx = Jy = Jz = 1 is the Heisenberg antiferromagnet; Jz = 0 is the XX chain; Jx = Jy = 0 with a field gives the Ising chain.
- **J2 (ratio)**: next-nearest-neighbour couplings, as a multiple of Jx, Jy, Jz. J2 = 0.5 is the Majumdar-Ghosh point.
- **Alternation δ**: neighbour bonds alternate between (1 + δ) and (1 − δ) times Jx, Jy, Jz, starting strong at sites 1 and 2. This is a dimerised (spin-Peierls) chain: any δ opens a spin gap in the Heisenberg chain. A ring needs an even number of sites.
- **hx, hz, D**: fields along x and z, and the single-ion anisotropy D Sz^2. A field hx breaks the conservation of total Sz, so the whole space is used.
- **Couplings in**: spin operators S (default) or Pauli matrices σ = 2S, the way most spin-1/2 papers write H = Σ J σσ + h Σ σ. Switching rewrites the boxes: each J and D is multiplied by 4 and each field by 2 going from σ to S (J2 is a ratio and does not change), and divided again going back. **That factor of four is the usual way to be wrong against a paper**, so the page prints the convention it is using beside the menu and again in the results and the downloaded report. The Hamiltonian is the same operator either way, so the energies are the same numbers in both conventions; what the switch changes is the meaning of the numbers you type. In σ units the critical Ising ring is Jz = -1, hx = -g with g = 1, and a Heisenberg ring in a uniform field h is Jx = Jy = Jz = 1, hz = h. Spin 1 has no σ form. The example "Heisenberg ring with a uniform field" shows the odd-ring effect: its ground energy falls from -7.4721 to -8.4721 at h = 1, matching published variational-circuit tests, while an even ring (a singlet) does not feel the field.
- **Defect field**: an extra z field on site 2. It breaks reflection symmetry, which matters for level statistics.
- **Total 2 Sz sector**: when Sz is conserved the chain splits into blocks. Auto picks Sz = 0 (or 1/2 for an odd number of spin-1/2 sites). Type another whole number to look at another block.
- **Spin gap**: E0(Sz = 1) minus E0(Sz = 0), the energy to flip one spin.
- **Level spacing**: finds every level (needs a block of up to 1500 states) and reports the mean ratio of neighbouring gaps.

## How it works

Basis states are digit strings, one digit per site, kept only if they have the chosen total Sz. The Hamiltonian is stored as a sparse matrix and applied with the Lanczos method, which builds an orthogonal basis of the Krylov space and finds the lowest eigenpairs in a few dozen to a few hundred steps. Blocks of up to 700 states (1500 when level statistics are requested) are diagonalised exactly with a Householder and QL routine. The entanglement entropy of the first l sites is S = -sum p ln p over the squared Schmidt coefficients, found from the reshaped ground-state vector. At a critical point it follows the Calabrese-Cardy law S(l) = (c/3) ln[(L/pi) sin(pi l/L)] + const for a ring and (c/6) ln[(2L/pi) sin(pi l/L)] + const for open ends, and the fit gives the central charge c. The level-spacing ratio r = min(s_n, s_n+1)/max(s_n, s_n+1) averages 0.386 for independent (Poisson) levels, 0.531 for the orthogonal random-matrix class (GOE) and 0.600 for GUE. Quenches use Krylov time stepping with energy conservation as a check.

## Worked example

Take the Heisenberg ring of 8 spins 1/2 with J = 1. The ground energy is -3.6510934, the first excited level lies at -3.1284191, the entropy of a half chain is 1.05117 nats, and the Sz correlation from site 1 to its neighbour is -0.15213. These match numpy's dense diagonalisation. For a ring of 16 the energy per site plus the finite-size term pi^2/(12 L^2) comes within 0.0002 of the Bethe value 1/4 - ln 2 = -0.443147. The critical Ising ring with 16 sites (Jz = -4, hx = -2) has ground energy -20.404594, equal to the free-fermion sum, and a fitted central charge of 0.51.

## How the maths was checked

The test script compares ground energies of several chains (XXZ, J1-J2 with fields and a defect, spin 1 with anisotropy), an entropy, and correlations with numpy; the Ising ring with the exact free-fermion energies; the Heisenberg trend with the Bethe limit; the central charges 1/2 and 1; the Majumdar-Ghosh energy -3/8 per site; and a two-site quench with its exact cosine-squared echo.

## Limits

- QuSpin does much more: momentum and parity blocks, many-body localisation workflows, bosons and fermions, time-dependent Hamiltonians and big symmetry-reduced spaces. Here there are no momentum blocks, so level statistics in a symmetric chain mix several blocks (use the defect field to break the symmetry).
- Lanczos finds one copy of each distinct level, so degeneracies are not counted and the "gap" is the gap to the next distinct level. Full diagonalisation (small blocks) shows degeneracies in the level plot.
- Size limits are 16 spin-1/2 sites and 10 spin-1 sites. Quenches are for spin 1/2 up to 14 sites.
- Units are hbar = 1 and J = 1 for the couplings you type in.

## FAQs

**Why is the central charge not exactly 1/2 or 1?** The chains are small, and open ends and logarithmic corrections add errors of a few percent. The trend with L is what counts.

**What does the gap to the next level mean for a ring?** In a critical chain it shrinks like 1/L, in a gapped chain it tends to a constant, in a symmetry-broken phase it is exponentially small.

**Why is spin 1/2 written with S and not sigma?** The tool uses spin operators for all spins. For spin 1/2, sigma = 2S, so -sigma_z sigma_z - g sigma_x is Jz = -4, hx = -2g.

**Is anything stored or uploaded?** No. All calculations stay in your browser.
