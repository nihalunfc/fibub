---
name: Optical lattices
num: 4421
shelf: science
code: T2121
section: quantum-mechanics
title: "Optical lattices: band structure, J, U and Mott lobes online"
summary: "Cold atoms in a standing-wave lattice: Bloch bands, Wannier tunnelling J and on-site U against lattice depth (with the Zwerger formulas), recoil energies, mean-field Mott lobes and exact Bose-Hubbard states."
status: live
ads: true
order: 4421
icon: sliders
works: offline
updated: 2026-12-08
related: [hubbard-model, band-structure, spin-chains, photonic-bands, topological-bands]
sources:
  - "Zwerger (2003), J. Opt. B 5, S9 (deep-lattice J and U); Jaksch, Bruder, Cirac, Gardiner and Zoller (1998), Phys. Rev. Lett. 81, 3108 (Bose-Hubbard model of atoms in lattices); Fisher, Weichman, Grinstein and Fisher (1989), Phys. Rev. B 40, 546; Sheshadri et al. (1993), Europhys. Lett. 22, 257; van Oosten, van der Straten and Stoof (2001), Phys. Rev. A 63, 053601 (mean-field Mott lobes); Kohn (1959), Phys. Rev. 115, 809 (Wannier functions); Greiner et al. (2002), Nature 415, 39. Atomic masses from the NIST table of relative atomic masses; 87Rb scattering length 100.4 Bohr radii as quoted by Egorov et al. (2013), arXiv:1204.1591. Band edges checked against scipy Mathieu characteristic values, Wannier integrals against an independent numpy Bloch sum, and the Bose-Hubbard states against numpy dense diagonalisation. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick atom" }
  - { icon: flask, label: "Set depth" }
  - { icon: curve, label: "See J, U" }
  - { icon: check, label: "Mott test" }
---

## What it does

This tool does the everyday jobs people open a Mathieu-equation script, QuTiP or a homemade exact-diagonalisation code for when they plan a cold-atom lattice experiment. Choose the atom, the laser wavelength and the depth V0 of the standing-wave lattice V0 sin^2(kx). It gives the recoil energy (in kilohertz and nanokelvin), the Bloch band structure from a plane-wave expansion, the Wannier function of the lowest band, the tunnelling J and the on-site interaction U (from the scattering length), the ratio U/J, and the deep-lattice formulas of Zwerger next to the exact numbers.

It then answers the question the experiment cares about: is the gas a superfluid or a Mott insulator? A mean-field phase diagram draws the Mott lobes and tests your point, and an exact solver finds the ground state of a small Bose-Hubbard ring or chain with its condensate fraction, superfluid fraction and charge gap. For the fermion version of the same physics, see [[hubbard-model]]; for the band picture in a solid, see [[band-structure]]; for strongly interacting chains, see [[spin-chains]].

## How to use it

1. Pick an example or choose an atom, type the laser wavelength in nm, the depth in recoil energies (5 to 25 is typical) and the scattering length in Bohr radii. Results and figures update as you type.
2. Read J, U and U/J, and look at the bands and the Wannier function. "Plot J and U against depth" compares exact values with Zwerger's formulas.
3. In section 2 choose the dimension, give the chemical potential over U, and use the J/U from section 1 to see where you sit relative to the Mott lobes.
4. In section 3 solve a small ring exactly, or sweep U/J to watch the superfluid fraction fall and the charge gap open.

## What each setting does

- **Depth V0 (E_R)**: how strong the lattice is, in units of the recoil energy E_R = h^2 / (2 m lambda^2).
- **Scattering length**: sets the interaction between two atoms on one site. Zero gives no U.
- **Other depths**: the depth along the two other directions. Empty means a cubic lattice; a large value makes tubes or planes.
- **mu / U**: the chemical potential. Mott phases with n atoms per site exist for mu/U between n-1 and n.
- **Ring or chain, U/J**: the small system to solve exactly. A ring supports the superfluid fraction; a chain does not.

## The method

In the basis of plane waves exp(i(q + 2j)kx) the Hamiltonian is tridiagonal: diagonal (q + 2j)^2 + s/2, off-diagonal -s/4, with s = V0/E_R and q in units of k. The lowest band E(q) gives J as minus the first Fourier coefficient, J = -(1/N) sum E(q) cos(pi q). The Wannier function is the Bloch sum in the gauge where u_q(0) is positive, and U = 8 pi (k a_s) times the product of the integrals of w^4 over the three directions (in units of k). Zwerger gives the deep-lattice forms J = (4/sqrt(pi)) s^(3/4) exp(-2 sqrt(s)) E_R and U = sqrt(8/pi) k a_s s^(3/4) E_R. Mean-field lobes satisfy 1/(zJ/U) = (n+1)/(n - mu/U) + n/(mu/U - n + 1) with tip zJ/U = 2n + 1 - 2 sqrt(n(n+1)). The exact solver builds all states of N bosons on L sites and finds the lowest one by Lanczos; the superfluid fraction is the energy rise of the ring under a small twist phi, divided by its value for free bosons.

## Worked example

87Rb (mass 86.909 u) in a 1064 nm lattice has E_R = h x 2.028 kHz (97.3 nK). At V0 = 10 E_R the exact J is 0.0192 E_R (38.9 Hz), the integral of w^4 is 0.6479, and with a_s = 100.4 a0 the on-site interaction is U = 0.214 E_R, so U/J = 11.2. Zwerger's J, 0.0227 E_R, is 19 % high at this depth. For a cubic lattice the mean-field Mott test needs U/J above 6 / 0.1716 = 35, so this gas is superfluid. In the exact solver a ring of 6 bosons on 6 sites at U/J = 4 is still strongly superfluid, and at U/J = 60 its superfluid fraction falls below 3 %.

## Limits

This is single-band physics at zero temperature in a uniform system. There is no harmonic trap or wedding-cake shells, no higher bands in the interaction, no spin mixtures, no dynamics, and no quantum Monte Carlo, which the packages and papers on the 3D superfluid-Mott transition use (the true critical U/J of the cubic lattice is 29.34, lower than the mean-field 35; the tool quotes it). The exact solver holds at most 40 000 states, so it shows trends, not the thermodynamic limit.

## FAQs

**Why does the lattice spacing equal half the wavelength?** Two counter-propagating beams make a standing wave with intensity maxima every lambda/2, and atoms sit at the minima or maxima depending on the detuning sign.

**Can I use my own scattering length?** Yes. Type it in Bohr radii; near a Feshbach resonance it changes with the magnetic field.

**Is my data uploaded?** No. Everything runs in your browser and works offline.
