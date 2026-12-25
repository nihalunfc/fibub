---
name: DMFT solver
num: 4510
shelf: science
code: T2210
section: condensed-matter-physics
title: "DMFT solver: Hubbard model Mott transition with IPT and exact diagonalisation"
summary: "Solve single-site dynamical mean-field theory for the half-filled Hubbard model on the Bethe lattice in your browser: quasiparticle weight Z, spectral function with Hubbard bands, double occupancy and the Mott transition with its coexistence region."
seoTitle: "DMFT solver online: Hubbard model Mott transition"
status: live
ads: true
order: 4510
icon: curve
works: offline
updated: 2026-12-08
related: [hubbard-model, quantum-monte-carlo, spin-chains, tight-binding, band-structure]
sources:
  - "Metzner and Vollhardt (1989), Phys. Rev. Lett. 62, 324; Georges and Kotliar (1992), Phys. Rev. B 45, 6479: the DMFT mapping. Georges, Kotliar, Krauth and Rozenberg (1996), Rev. Mod. Phys. 68, 13: the standard review (Bethe lattice self-consistency, IPT, exact diagonalisation, the Mott transition)."
  - "Zhang, Rozenberg and Kotliar (1993), Phys. Rev. Lett. 70, 1666: IPT on real frequencies. Caffarel and Krauth (1994), Phys. Rev. Lett. 72, 1545: exact-diagonalisation bath solver. Brinkman and Rice (1970), Phys. Rev. B 2, 4302: the Gutzwiller critical U. All numbers are computed here; drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set U, T" }
  - { icon: sigma, label: "Iterate" }
  - { icon: curve, label: "Spectrum" }
  - { icon: chart, label: "Z vs U" }
---

## What it does

This is a small dynamical mean-field theory (DMFT) solver for the textbook problem: the half-filled Hubbard model on the Bethe lattice, where the free density of states is a semicircle of half bandwidth D. It covers the everyday jobs people open TRIQS or a home-made DMFT code for when they first meet the method: watch a metal lose its quasiparticles as the interaction U grows, see the spectral function split into lower and upper Hubbard bands, find the Mott transition and the region where metal and insulator coexist, and compare the result with the Gutzwiller (Brinkman-Rice) picture. fibub is not affiliated with TRIQS.

DMFT replaces the lattice with one site coupled to a bath that is fixed self-consistently. The tool has two impurity solvers. Iterated perturbation theory (IPT) is second order in U, fast, and gives the right physics at both weak and strong coupling at half filling; it runs on Matsubara frequencies at temperature T and on real frequencies to draw A(ω). Exact diagonalisation (ED) represents the bath with 2 to 5 sites and solves the impurity exactly, after Caffarel and Krauth. For finite clusters solved exactly see the [[hubbard-model]]; for sampling methods see [[quantum-monte-carlo]], and for the free band that DMFT starts from, [[tight-binding]].

## How to use it

1. Pick an example or type U and T in units of D. The Matsubara solution, its numbers and the spectral function update by themselves.
2. Choose the solver. ED takes a few seconds; a line under the settings shows its progress.
3. To see the coexistence region, set "Start from" to an insulator at U between about 2.6 and 3.2 D and T = 0.01 D.
4. In the last card, run the U sweep. It follows the metal upwards and the insulator downwards and marks where they differ.
5. Copy the result, download the data as CSV, or the whole report as PNG, PDF or Word.

## What each setting does

- **U**: the on-site repulsion, in units of the half bandwidth D.
- **Temperature T**: in units of D; β = 1/T sets the Matsubara frequencies ωn = (2n + 1)πT. T = 0.01 D is cold enough for the coexistence region.
- **Impurity solver**: IPT (second-order self-energy from the Weiss field) or ED (a few bath sites, exact).
- **Bath sites**: the number of ED bath sites. More sites describe the bath better but take longer; the bath is kept particle-hole symmetric.
- **Start from**: the first guess for the iteration. It decides which solution you land on where two exist.
- **U from, U to, points**: the range and steps of the Z(U) sweep.

## Method

On the Bethe lattice the self-consistency is simple: the Weiss field is G0(iω)⁻¹ = iω − t² G(iω) with t = D/2, and the local Green's function is G = 2/(ζ + √(ζ² − D²)) with ζ = iω − Σ(iω). At half filling IPT takes Σ(τ) = U² G0(τ)³; the tool moves between ωn and τ with a fast Fourier transform, subtracts the 1/iω tail, and integrates Σ(τ) exactly for a piecewise-linear function (Filon-type weights). The quasiparticle weight is Z = 1/(1 − Im Σ(iω0)/ω0), and the double occupancy comes from the Galitskii-Migdal formula d = 1/4 + (T/U) Σn Σ(iωn) G(iωn), with the tail summed analytically. On real frequencies Im Σ(ω) = −πU² [P(ω) + P(−ω)], where P is the triple convolution of the unoccupied part of the Weiss spectral function (done with FFTs), and Re Σ follows from a Kramers-Kronig transform. In ED the impurity and bath are diagonalised in every (N↑, N↓) sector, G(iω) comes from the Lehmann sum at temperature T, and the bath levels and hybridisations are refitted to t² G(iω) on the low frequencies with weight 1/ωn.

## Worked example

Take U = 2D and T = 0.01D with IPT. The loop converges in 33 iterations to Z = 0.3456 and a double occupancy of 0.09108 (it is 1/4 at U = 0). The Gutzwiller estimate is Z = 1 − (2/3.3953)² = 0.653: mean-field Gutzwiller overestimates Z here. On real frequencies at the same temperature A(0) = 0.635, close to the pinned value 2/(πD) = 0.637, with Hubbard bands near ±1D. The sweep from 1.5 to 4D in steps of 0.1 shows the metal surviving up to U = 3.2D and the insulator down to U = 2.6D: they coexist between 2.6 and 3.2D at this temperature. With ED and 4 bath sites at U = 2D the loop gives Z = 0.265 and d = 0.0843; the difference from IPT is partly IPT's approximation and partly the small bath.

These numbers were checked against an independent numpy implementation of the same IPT equations (Z to 0.01%, d to 0.3%), and the ED solver against a numpy Jordan-Wigner diagonalisation (to 1e-9).

## Limits

TRIQS and similar packages do far more: continuous-time quantum Monte Carlo solvers, real lattices and materials (DFT+DMFT), multi-orbital models, doping away from half filling, cluster DMFT, two-particle quantities and analytic continuation. This tool is single-site, single-band and particle-hole symmetric on the Bethe lattice only. IPT is an approximation: its critical values (Uc1 near 2.6D, Uc2 near 3.3D at low T, and a critical end point near T = 0.046D, U = 2.47D) differ from exact solvers, which put the end point near T = 0.026D, and away from half filling it needs corrections this tool does not have. ED with at most 5 bath sites gives a spectrum of a few sharp poles and a Z that depends on the bath size; it is solved at the real temperature T, so keep T at 0.01D or below (at T = 1/60 its metal is already lost at U = 2.46D), and its metal disappears near U = 2.7D, a little below exact solvers. On real frequencies the insulating solution needs a small temperature (at least about 0.003D) on the frequency grid.

## FAQs

**Why does "Start from" change the answer?** Between Uc1 and Uc2 two solutions exist at low temperature; the iteration lands on the one closest to the guess, as a real material shows hysteresis.

**Why is Z not exactly zero in the insulator?** At finite temperature the first Matsubara frequency is not zero, so the formula gives a small number; the tool calls Z below 0.02 insulating.

**What D should I use for a real material?** D is half the bandwidth, of order 1 eV in transition-metal oxides; then T = 0.01D is about 116 K.

**Is my data sent anywhere?** No. Everything runs in your browser and works offline.
