---
name: Frustrated magnets
num: 4415
shelf: science
code: T2115
section: condensed-matter-physics
title: "Frustrated magnets: exact diagonalisation of J1-J2 Heisenberg on square, triangular, kagome and honeycomb clusters"
seoTitle: "Frustrated magnet calculator: J1-J2, kagome, triangular"
summary: "Find the exact ground state of spin-1/2 Heisenberg and XXZ models on small clusters of the square, triangular, honeycomb and kagome lattices, with spin gap, structure factor, dimer correlations and the classical Luttinger-Tisza comparison."
status: live
ads: true
order: 4415
icon: sliders
works: offline
updated: 2026-12-08
related: [spin-chains, ising-model, hubbard-model, lattice-monte-carlo, partition-function]
sources:
  - "Lanczos (1950), J. Res. Natl. Bur. Stand. 45, 255. Exact diagonalisation of Heisenberg clusters: Schulz, Ziman and Poilblanc (1996), Journal de Physique I 6, 675 (square lattice clusters); Lecheminant et al. (1997), Physical Review B 56, 2521 (kagome); Waldtmann et al. (1998), European Physical Journal B 2, 501 (kagome, 36 sites)."
  - "Luttinger-Tisza: Luttinger and Tisza (1946), Physical Review 70, 954. Frustration in the J1-J2 model: Chandra and Doucot (1988), Physical Review B 38, 9335."
  - "Checked against scipy sparse diagonalisation of an independently built lattice and Hamiltonian in the full 2^N space (tests/research2/frustrated-magnets.mjs)."
flow:
  - { icon: table, label: "Pick lattice" }
  - { icon: sliders, label: "Couplings" }
  - { icon: curve, label: "Solve" }
  - { icon: eye, label: "Read maps" }
---

## What it does

In a frustrated magnet the interactions cannot all be satisfied at once: three antiferromagnetic spins on a triangle cannot all point against each other. That leaves room for exotic ground states such as spin liquids. The standard tool for small quantum models is exact diagonalisation, the job people open QuSpin or the ALPS codes for. This page does it for spin-1/2 Heisenberg and XXZ models with nearest-neighbour coupling J1 and next-nearest-neighbour coupling J2 on periodic clusters of the square, triangular, honeycomb and kagome lattices, with up to 20 spins.

You pick the lattice and the two periodic vectors of the cluster (for example a 4x4 torus or the 20-site tilted square cluster), the couplings and the anisotropy. A Lanczos solver finds the ground state in the Sz = 0 sector, and the page reports the energy per site and per bond, the spin gap, the bond energies drawn on the cluster, the static structure factor S(q), dimer-dimer correlations, and the classical Luttinger-Tisza energy for comparison. For one-dimensional chains use [[spin-chains]]; for the classical statistical version see [[ising-model]]; for itinerant electrons on small clusters try [[hubbard-model]].

## How to use it

1. Choose an example (for instance the kagome 12-site cluster) or set the lattice and supercell vectors T1 and T2 yourself.
2. Set J1, J2 and the anisotropy Delta (1 is Heisenberg). The page shows how many spins and bonds the cluster has.
3. Press Solve. A 16-spin cluster takes about a second, 20 spins a few seconds, in a background worker you can stop.
4. Read the structure factor for magnetic order, the bond picture for dimers and the gap for how rigid the singlet ground state is.

## What each setting does

- **T1 and T2**: whole-number steps of the lattice's two basic vectors that define the repeating supercell; the number of spins is |T1 x T2| times the sites per cell. (4,0),(0,4) on the square lattice is a 4x4 torus; (4,2),(-2,4) is the 20-site tilted cluster.
- **J1 and J2**: antiferromagnetic when positive. J2 on the square lattice at J2 = J1/2 is the maximally frustrated point.
- **Delta**: Jz/Jxy. 1 is the Heisenberg model, 0 the XY model, large values the Ising limit.
- **S(q)**: the sum of the pair correlations times cos(q.r), in units of the nearest-neighbour distance d.
- **Dimer correlation**: the connected correlation of the bond energy S_i.S_j between the first bond and every other.

## How it works

States are bit strings with N/2 up spins. H = sum J [Delta Sz Sz + (S+S- + S-S+)/2] is stored as a sparse matrix. The lowest level comes from a Lanczos recursion without re-orthogonalisation; the vector is rebuilt in a second pass with the same start so that no basis vectors are stored. The spin gap is the lowest level in the Sz = 1 sector minus the Sz = 0 ground energy. All pair correlations are computed from the ground-state vector. The classical energy minimises the smallest eigenvalue of the Fourier-transformed exchange matrix J(q) over the Brillouin zone: E per site = S^2 lambda_min/2 for spins of length S = 1/2.

## Worked example

The 4x4 square Heisenberg torus has E0 = -11.228483, or -0.701780 per site, a spin gap of 0.5786 and a structure-factor peak at q = (pi, pi): Neel order. The classical value is -0.5 per site, so quantum fluctuations lower the energy by 40 percent. Turning on J2 = 0.5 gives E0 = -8.457923 and a much lower peak. The 12-site kagome torus has E0 = -5.444875 (-0.4537 per site), a spin gap of 0.3827 and no sharp peak; the classical minimum is a flat band, a macroscopic degeneracy. The 18-site kagome cluster gives -8.048271 and a gap of 0.2846.

## How the maths was checked

The energies of seven different clusters (square with and without J2, the tilted 18-site square, triangular, kagome, honeycomb with J2, and an XXZ case) and the spin gaps of the 4x4 square and kagome clusters agree with scipy sparse diagonalisation of a lattice built independently, to eight digits. The Ising limit, the singlet sum rule and the classical energies for all four lattices are checked against exact values.

## Limits

- Real research uses symmetry blocks (translations, point group), which reach 36-42 spins; here there are none and the limit is 20 spins. Finite-size effects are large: a kagome cluster this small cannot decide between spin-liquid candidates.
- Clusters that do not fit the ordering wavevector (for example 120 degree order on a 4x4 triangular torus) show a peak at a different allowed q.
- No excited-state spectrum beyond the lowest Sz = 1 level, no real-time dynamics, no magnetic field, no chirality or three-spin correlations.
- Next-nearest bonds on very small clusters can wrap twice and are then counted twice.

## FAQs

**What is the difference between the spin gap here and the true gap?** The lowest triplet energy on a small cluster is a finite-size estimate; it must be extrapolated over cluster sizes.

**Why are the bonds drawn thick or thin?** The thickness is |<S_i.S_j>|. A perfect singlet pair is 0.75; uneven thickness is a sign of dimerisation or of symmetry breaking in the cluster.

**What does a flat Luttinger-Tisza minimum mean?** Many wavevectors have the same lowest classical energy, a huge degeneracy that quantum fluctuations must resolve, as on the kagome lattice.

**Is anything uploaded?** No. Everything runs in your browser.
