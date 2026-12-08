---
name: Bethe ansatz
num: 4417
shelf: science
code: T2117
section: thermodynamics-and-statistical-physics
title: "Bethe ansatz: Lieb-Liniger gas, XXZ chain and Yang-Gaudin fermions online"
seoTitle: "Bethe ansatz solver: Lieb-Liniger, XXZ, Yang-Gaudin"
summary: "Solve exactly solvable 1D models in your browser: the Lieb-Liniger Bose gas, the XXZ spin chain with a few magnons (checked against exact diagonalisation) and balanced Yang-Gaudin fermions, with rapidity distributions and energies."
status: live
ads: true
order: 4417
icon: sliders
works: offline
updated: 2026-12-08
related: [spin-chains, ising-model, hubbard-model, dmrg-solver, quantum-statistics, partition-function]
sources:
  - "Lieb-Liniger: Lieb, E. H. and Liniger, W. (1963), Phys. Rev. 130, 1605 (Lieb equation, energy e(gamma)); Bogoliubov series and Tonks limit as quoted there. Yang-Gaudin: Yang, C. N. (1967), Phys. Rev. Lett. 19, 1312; Gaudin, M. (1967), Phys. Lett. A 24, 55; the integral equations for the balanced ground state follow Guan, Batchelor and Lee (2013), Rev. Mod. Phys. 85, 1633. XXZ chain: Bethe, H. (1931), Z. Phys. 71, 205; Yang, C. N. and Yang, C. P. (1966), Phys. Rev. 150, 321 (ground-state energy per site); Takahashi, M. (1999), Thermodynamics of One-Dimensional Solvable Models, Cambridge University Press (rapidity form). Heisenberg limit 1/4 - ln 2: Hulthen (1938). Checked in tests/research2/bethe-ansatz.mjs against an independent numpy/scipy solver of the same integral equations, numpy diagonalisation and exact limits."
flow:
  - { icon: sliders, label: "Pick model" }
  - { icon: wave, label: "Solve" }
  - { icon: curve, label: "Rapidities" }
  - { icon: check, label: "Check" }
---

## What it does

This tool does the jobs people write a short script for when a one-dimensional quantum model can be solved exactly. In 1931 Bethe showed that the eigenstates of the Heisenberg chain are built from plane waves whose wave numbers obey a set of coupled equations. The same idea solves the **Lieb-Liniger gas** of bosons with a contact interaction, the **Yang-Gaudin gas** of spin-1/2 fermions (repulsive or attractive) and the **XXZ spin chain**. The page solves all three: for the Bose gas and the fermion gas it finds the ground-state energy and the distribution of rapidities (quasi-momenta) from Lieb's integral equation, and for the spin chain it solves the Bethe equations for a few flipped spins (magnons) on a ring and looks every energy up in an exact diagonalisation of the same sector, so you can see the two agree. Everything runs in your browser. Not affiliated with any package.

For the numerical route to the same chains see [[spin-chains]], for the matrix-product route [[dmrg-solver]], and for the classical cousin [[ising-model]].

## How to use it

1. Pick an example, or choose a model.
2. **Lieb-Liniger** and **Yang-Gaudin**: type the interaction gamma = c / n (the contact strength over the density). The facts show the energy per particle, the exact limits and the sound speed; the first plot is the rapidity distribution and the second the energy against gamma.
3. **XXZ chain**: choose the number of sites N, the number of flipped spins M and the anisotropy Delta (1 is the Heisenberg chain, 0 is free fermions, above 1 the chain has a gap). "All states" lists every state with real momenta for up to 3 magnons; "ground state" solves the lowest state for any M; "my quantum numbers" lets you type the integers (or half-odd integers) that label a state.
4. Download the plots as PNG or SVG, or the numbers as CSV.

## What each setting does

- **gamma**: the interaction relative to the density. Small gamma is the weakly interacting Bose gas (Bogoliubov), large gamma is the Tonks-Girardeau gas of impenetrable bosons.
- **Sign of the interaction** (fermions): repulsive keeps the particles apart; attractive binds an up and a down fermion into a pair with energy -c^2/2.
- **N, M, Delta**: ring of N spins with M down spins. Delta is the ratio of the z coupling to the xy coupling. A chain with Delta below -1 is a ferromagnet and is not solved here.
- **Quantum numbers I**: integers when N - M is odd and half-odd integers when it is even. The ground state of M magnons uses the symmetric set -(M-1)/2 ... (M-1)/2.

## The method

Lieb-Liniger (units hbar = 2m = 1): the ground-state rapidities fill [-q0, q0] with density g(x) obeying g(x) - (lambda/pi) int g(y)/(lambda^2 + (x-y)^2) dy = 1/(2 pi) for x in [-1, 1], with lambda = c/q0. Then gamma = lambda / int g and e(gamma) = (gamma/lambda)^3 int x^2 g. The page solves this with Gauss-Legendre nodes. Yang-Gaudin balanced gas: for repulsion the equation rho(k) = 1/(2 pi) + int K(k - k') rho(k') dk' on [-Q, Q] with K(x) = (1/pi) int_0^inf cos(w x)/(1 + exp(c w)) dw; for attraction the pair density obeys sigma = 1/pi - int (1/pi) c/(c^2 + (L - L')^2) sigma. XXZ: with Delta = cos g the rapidity form e^{ik} = sinh(l + i g/2)/sinh(l - i g/2) turns the Bethe equations into N theta_1(l_j) = 2 pi I_j + sum theta_2(l_j - l_m), solved by Newton's method; the energy is E = J sum (cos k_j - Delta).

## Worked example

Lieb-Liniger at gamma = 1 gives e = 0.63915 (the Tonks limit is pi^2/3 = 3.2899 and the Bogoliubov series gives 0.6409 there), a chemical potential of 1.4279 and a sound speed of 1.8342 at n = 1. For the XXZ chain with 12 sites, 2 magnons and Delta = 0.5 the lowest state has momenta k = 1.0882 pi and 0.9118 pi and energy -2.9237 J, exactly the lowest level of the 66-state sector. For the Heisenberg ring of 40 sites the Bethe energy per site (in the S.S convention) is -0.44366, and the 1/N^2 extrapolation from 40 and 80 sites gives -0.44315 against the exact 1/4 - ln 2 = -0.443147.

## Limits

Only real-momentum Bethe states are found for the spin chain: bound states (strings) of magnons need complex rapidities and are not solved, so for 2 or 3 magnons some eigenstates are missing from the list (the table says how many of the sector it found). Thermodynamic Bethe ansatz, finite temperature, the full Yang-Gaudin phase diagram with spin imbalance and the Hubbard model Bethe equations are not included, and Delta below -1 is not covered. The exact N-to-infinity energy formula is shown only for Delta up to 1.

## FAQs

**What is a rapidity?** A parameter that replaces the wave number so that the scattering of two particles depends only on the difference of their rapidities.

**Why do the energies match exact diagonalisation?** The Bethe wave function is an exact eigenstate; the equations only fix the allowed wave numbers.

**What does gamma = c / n mean?** It is the interaction strength measured against the density. At large gamma bosons behave like free fermions.

**Why is the attractive energy so negative?** It includes the binding energy of each pair. The plot of e(gamma) for the attractive gas removes it so the two signs can be compared.
