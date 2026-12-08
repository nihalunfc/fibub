---
name: DMRG solver
num: 3601
shelf: science
code: T1367
section: condensed-matter-physics
title: "DMRG solver: ground states of long spin chains with matrix product states online"
summary: "Find the ground state of spin-1/2 and spin-1 chains up to 120 sites with two-site DMRG: energy, convergence, entanglement entropy and central charge, correlations, string order and the spin gap, all in your browser."
status: live
ads: true
order: 3601
icon: sliders
works: offline
updated: 2026-12-08
related: [spin-chains, quantum-dynamics, topological-bands, band-structure, ising-model, mcmc-fitter, hubbard-model]
sources:
  - "White, S. R. (1992), Density matrix formulation for quantum renormalization groups, Phys. Rev. Lett. 69, 2863; Schollwock, U. (2011), The density-matrix renormalization group in the age of matrix product states, Ann. Phys. 326, 96 (two-site update, Lanczos solver, truncation by the Schmidt spectrum, operators as MPOs)."
  - "Calabrese, P. and Cardy, J. (2004), Entanglement entropy and quantum field theory, J. Stat. Mech. P06002 (entropy profile of an open critical chain and the central charge)."
  - "Affleck, I., Kennedy, T., Lieb, E. H. and Tasaki, H. (1987), Rigorous results on valence-bond ground states in antiferromagnets, Phys. Rev. Lett. 59, 799 (AKLT state); den Nijs, M. and Rommelse, K. (1989), Phys. Rev. B 40, 4709 (string order); White, S. R. and Huse, D. A. (1993), Phys. Rev. B 48, 3844 (Haldane gap from open chains)."
  - "Checked against the exact diagonalisation in the Spin chains tool (itself checked against numpy), the free-fermion energy of the transverse-field Ising chain (Pfeuty 1970, Ann. Phys. 57, 79), Bethe's energy 1/4 - ln 2 per site, and the exact AKLT energy and correlations; see tests/research2/dmrg-solver.mjs."
flow:
  - { icon: flask, label: "Pick chain" }
  - { icon: sliders, label: "Set chi" }
  - { icon: curve, label: "Sweep" }
  - { icon: check, label: "Read" }
---

## What it does

This tool does the everyday jobs people open ITensor or TeNPy for. Exact diagonalisation (the [[spin-chains]] tool) stops at about 16 spins because the state has 2^L numbers. DMRG, the density-matrix renormalisation group, keeps the state as a matrix product state (MPS): a chain of small tensors whose bond dimension chi limits how much entanglement the state may carry. Ground states of one-dimensional chains are only weakly entangled, so a modest chi gives energies accurate to many digits for chains of 100 sites.

You choose spin 1/2 or spin 1, the number of sites (up to 120, open ends), and couplings: Jx, Jy and Jz for the XYZ family (so XXZ, Heisenberg and, with a field, the transverse-field Ising chain), a next-nearest-neighbour ratio J2, fields hx and hz, a single-ion term D and a biquadratic term for spin 1. The Hamiltonian is cut automatically into a matrix product operator, then the two-site algorithm sweeps back and forth: at every bond it finds the lowest state of the two-site problem with Lanczos iterations and truncates it with a singular-value decomposition. It runs in a background thread with a Stop button. For the time evolution of small systems see [[quantum-dynamics]], and for the band picture of free particles see [[band-structure]].

## How to use it

1. Pick an example (Heisenberg, XXZ, transverse-field Ising, J1-J2, the Haldane chain, the AKLT chain) or type your own couplings.
2. Set the bond dimension chi and the number of sweeps. Start with chi = 16 to 32 and 4 to 6 sweeps, then raise chi until the energy stops changing in the digits you care about.
3. Press Run DMRG. Read the energy, the truncation error and the last energy change; the warnings tell you when the run is not converged.
4. Look at the entropy profile and the fitted central charge, the correlation function from the site you choose, and the bond-energy profile.
5. Use "Spin gap from two runs" to get the gap, and download the figures, a report (image, PDF, Word) or the profiles as CSV.

## What each setting does

- **Bond dimension chi**: the largest number of Schmidt states kept across a cut. Memory and time grow like chi squared and chi cubed. The early sweeps use a smaller chi and grow to the one you set.
- **Sweeps**: one sweep is a pass to the right and a pass back to the left. The run stops early when the energy no longer changes.
- **Total Sz sector**: leave empty for the lowest sector (0, or 1/2 for an odd number of spin-1/2 sites). A penalty term holds the run in the sector you type; the energy shown is always that of the real Hamiltonian.
- **Correlation and site**: which correlation function to compute from which site. The string order is the Haldane chain's hidden order parameter and needs spin 1.
- **J2, hx, hz, D, biquadratic**: next-nearest-neighbour coupling, fields along x and z, the single-ion anisotropy D Sz squared, and (S.S) squared on each bond.

## The method

The state is psi(s1..sL) = A1[s1] A2[s2] ... AL[sL] with matrices of size chi. The Hamiltonian is H = sum_i h(i,i+1) plus longer range and single-site terms, written as a product of matrices of operators W[i] (an MPO whose size is found from the operator Schmidt decomposition of the bond term). At bond (i,i+1) the effective Hamiltonian is H_eff = L[i] W[i] W[i+1] R[i+2], built from left and right environments; its lowest eigenvector theta comes from Lanczos with full re-orthogonalisation. Then theta = U S V^T by SVD, only the chi largest weights s^2 are kept, and the discarded weight (the truncation error) is recorded. The entanglement entropy of a cut is S = - sum s^2 ln s^2 over the kept weights. For an open critical chain S(l) = (c/6) ln[(2L/pi) sin(pi l/L)] + s, which gives the central charge c.

## Worked example

Open Heisenberg chain, spin 1/2, L = 12, chi = 64: E = -5.142090632836 in the tool, against -5.142090632841 from exact diagonalisation (difference 4e-12). The AKLT chain (J = 1 with 1/3 times (S.S) squared, spin 1, L = 24) has the exact energy -2/3 per bond, so -15.333333333333 for 23 bonds: the tool gives -15.3333333333333 with chi = 8, and string order -4/9 = -0.4444 at every distance. The critical transverse-field Ising chain with L = 60 and chi = 32 gives E = -76.033156130 against the free-fermion value -76.033156130 (difference 5e-10) and a central charge of 0.52. The Heisenberg bulk bond energy for L = 48, chi = 32 is -0.44319 against 1/4 - ln 2 = -0.44315.

## Limits

DMRG packages also do periodic chains, finite temperature, time evolution (TDVP), ladders, fermions and bosons with conserved charges (block-sparse tensors), excited states and infinite chains. This tool is for open spin chains, real couplings, ground states only; there is no symmetry blocking, so large chi is slow (L = 100 at chi = 64 can take a few minutes). The spin gap uses two runs in neighbouring Sz sectors. Fits of c from short chains carry a few percent error because of Friedel oscillations and logarithmic corrections.

## FAQs

**How do I know chi is large enough?** Check that the truncation error is below about 1e-8 and that the energy changes in the 8th digit or later when you double chi.

**Why does the open spin-1 chain have almost degenerate levels?** The open ends carry spin-1/2 edge states, so Sz = 0 and 1 are nearly degenerate. Use the sector difference E(2) - E(1) for the bulk gap.

**Why is the central charge not exactly 1?** The fit assumes a pure conformal profile; open ends and marginal operators add oscillations. Longer chains and averaging over even and odd cuts improve it.

**Is anything uploaded?** No. All computing happens in your browser tab.
