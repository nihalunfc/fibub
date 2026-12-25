---
name: Fractional quantum Hall
num: 4511
shelf: science
code: T2211
section: condensed-matter-physics
title: "Fractional quantum Hall effect: Laughlin Monte Carlo and exact diagonalisation"
summary: "Explore the fractional quantum Hall effect in your browser: Hall plateaus and the Jain sequence, Haldane pseudopotentials, exact diagonalisation of a few electrons on the Haldane sphere, and Monte Carlo of the Laughlin state with its energy and pair correlation."
seoTitle: "Fractional quantum Hall simulator: Laughlin state, ED"
status: live
ads: true
order: 4511
icon: chart
works: offline
updated: 2026-12-08
related: [hall-effect, topological-bands, spin-chains, lattice-monte-carlo, quantum-monte-carlo]
sources:
  - "Laughlin (1983), Phys. Rev. Lett. 50, 1395: the Laughlin state and the plasma analogy. Haldane (1983), Phys. Rev. Lett. 51, 605: the sphere geometry and pseudopotentials. Fano, Ortolani and Colombo (1986), Phys. Rev. B 34, 2670: Coulomb pseudopotentials on the sphere."
  - "Jain (1989), Phys. Rev. Lett. 63, 199, and Jain, Composite Fermions (Cambridge, 2007): the Jain sequence and the sphere shifts. Tsui, Stormer and Gossard (1982), Phys. Rev. Lett. 48, 1559: the first fractional plateau. h and e are the exact SI values since 2019. All energies are computed here; drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick ν" }
  - { icon: sigma, label: "Diagonalise" }
  - { icon: target, label: "Sample" }
  - { icon: chart, label: "Extrapolate" }
---

## What it does

This tool works through the main numbers of the fractional quantum Hall effect: the everyday jobs people write a small exact-diagonalisation code for, or open DiagHam for, when they study the Laughlin and Jain states. fibub is not linked to DiagHam. A two-dimensional electron gas in a strong magnetic field shows flat Hall plateaus at R = h/(νe²) for fractions such as ν = 1/3, 2/5 and 2/3. These come from electrons that form an incompressible quantum liquid because of their Coulomb repulsion.

The tool has four parts:

- **Fractions and plateaus**: the Hall resistance, the field where a given density reaches ν, the magnetic length, the Coulomb energy scale, and the composite-fermion picture of the Jain sequence ν = p/(2p ± 1).
- **Haldane pseudopotentials**: the Coulomb energy V_m of a pair with relative angular momentum m, on the sphere and in the plane.
- **Exact diagonalisation** of a few electrons (up to 8 at ν = 1/3) on the Haldane sphere in the lowest Landau level. You get the spectrum against total angular momentum L, the neutral gap, the energy per particle, and the overlap of the Coulomb ground state with the Laughlin state.
- **Monte Carlo of the Laughlin state** using the plasma analogy: the energy per particle with error bars, its extrapolation to an infinite system, and the pair correlation g(r).

For the integer effect and classical Hall measurements see the [[hall-effect]]; for Chern numbers of bands, the lattice cousin of a Landau level, see [[topological-bands]]; and for the same Lanczos method on spin systems, [[spin-chains]].

## How to use it

1. Pick a fraction and type the electron density (in 10¹¹ cm⁻²) to read off the field, plateau resistance and energy scale.
2. Change 2S to see how the sphere pseudopotentials approach the plane values.
3. In the exact diagonalisation card choose a state and N. 2S follows from the Jain shift: 2S = N/ν − shift. Choose Coulomb or a model interaction. It runs in the background and updates by itself.
4. In the Monte Carlo card pick m and N and press Run, or press Extrapolate to run N = 8 to 32 and fit against 1/N.
5. Copy the result, download CSV files, or save the report as PNG, PDF or Word.

## What each setting does

- **Filling factor ν**: electrons per flux quantum.
- **Electron density, εr**: set the field and the Coulomb scale e²/(4πε₀εr ℓ). εr is about 12.9 for GaAs.
- **2S**: the number of flux quanta through the sphere. The sphere radius is √S magnetic lengths.
- **State, N, 2S (own)**: which fraction and how many electrons. For Laughlin 1/m the shift is m, for Jain p/(2p + 1) it is p + 2, and for 2/3 it is 0.
- **Interaction**: the full Coulomb interaction, V₁ only (its exact ground state is the Laughlin 1/3 state), or V₁ and V₃ (Laughlin 1/5).
- **Levels**: how many of the lowest states to find.
- **m, N, sweeps**: the Laughlin exponent, number of electrons and Monte Carlo sweeps (one sweep is N attempted moves).

## Method

On the Haldane sphere, N electrons in the lowest Landau level fill 2S + 1 orbitals m = −S … S. The tool builds the many-body basis with total Lz = 0 (or 1/2). It writes the Hamiltonian as a sum over pairs with matrix elements Σ_L V_L ⟨S m₁ S m₂|L M⟩⟨S m₃ S m₄|L M⟩, where the Clebsch-Gordan coefficients come from Racah's formula. The Coulomb pseudopotentials are V_L = 2 C(4S−2L, 2S−L) C(4S+2L+2, 2S+L+1) / C(4S+2, 2S+1)² / √S, which tend to the plane values Γ(m+½)/(2 m!). The lowest levels are found by Lanczos with full re-orthogonalisation, and each level's L comes from ⟨L²⟩. The Laughlin state is the zero-energy ground state of the V₁ (or V₁ + V₃) model. On the sphere |Ψ|² = Π|u_i v_j − u_j v_i|^(2m), which is sampled by Metropolis moves. The energy uses chord distances plus a uniform neutralising background, −N²/2R. Energies are rescaled by √(2Sν/N) to the plane density and fitted linearly in 1/N.

## Worked example

At a density of 1 × 10¹¹ cm⁻², ν = 1/3 is reached at B = 12.41 T. There ℓ = 7.28 nm, the Coulomb scale in GaAs is 177.8 K, and the plateau sits at R = 77 438.42 Ω. On the sphere with N = 6 and 2S = 15, the Lz = 0 sector has 338 states. The Coulomb ground state has L = 0 and an energy of 3.871635. The first excited state lies 0.0820 higher at L = 4. The ground state's overlap with the Laughlin state is 0.99645. With the background the energy is −0.450173 per particle, or −0.41095 after density correction. A Monte Carlo of the Laughlin state with N = 6 gives −0.4501 ± 0.0003, the same as the exact Laughlin value of −0.44995 from diagonalisation. Extrapolating N = 8 to 32 gives about −0.4096 ± 0.0003 for ν = 1/3 and −0.3272 for ν = 1/5. For ν = 1 the same method tends to the exact −√(π/8) = −0.6267.

The pseudopotentials and the 6-electron spectrum were checked against an independent sympy and numpy calculation to 1e-9.

## Limits

Research codes such as DiagHam treat many more electrons (sparse ED of millions of states, DMRG on cylinders), the torus geometry, higher Landau levels and finite layer thickness, the Moore-Read and other non-Abelian states, entanglement spectra, and spin or valley degrees of freedom. This tool is limited to spin-polarised electrons in the lowest Landau level on the sphere, sectors up to 20 000 states, and Laughlin states in the Monte Carlo (no projected composite-fermion wave functions). The Hall resistance curve is a sketch, not a transport calculation.

## FAQs

**Why the sphere?** It has no edge, so a few electrons already behave like a piece of bulk liquid, and its rotations make L a good quantum number.

**What is the shift?** On the sphere a state at filling ν needs 2S = N/ν − shift flux quanta. The shift is a topological number of the state: 3 for Laughlin 1/3, 4 for Jain 2/5.

**Why is the error bar of the extrapolation larger than of one run?** The fit carries the errors of every size and the uncertainty of the slope.

**Is my data sent anywhere?** No. Everything runs in your browser and works offline.
