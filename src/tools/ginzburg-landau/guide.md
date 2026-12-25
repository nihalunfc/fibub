---
name: Ginzburg-Landau
num: 3910
shelf: science
code: T1510
section: condensed-matter-physics
title: "Ginzburg-Landau simulator: superconducting vortices, Abrikosov lattice, Hc1 and Hc2 online"
seoTitle: "Ginzburg-Landau vortex simulator: free online tool"
seoDescription: "Simulate time-dependent Ginzburg-Landau vortices in a superconductor: Abrikosov lattice, magnetisation curve with Hc1 and Hc2, and the type I/II wall energy."
summary: "Run a time-dependent Ginzburg-Landau simulation of a superconducting film in a magnetic field: watch vortices enter and form an Abrikosov lattice, sweep the field for M(H), and solve the wall energy that separates type I from type II."
status: live
ads: true
order: 3910
icon: sliders
works: offline
updated: 2026-12-08
related: [superconductor-calculator, pde-explorer, vector-field-plotter, lattice-monte-carlo, spin-chains, phase-field, liquid-crystals]
sources:
  - "Ginzburg, V. L. and Landau, L. D. (1950), Zh. Eksp. Teor. Fiz. 20, 1064. Abrikosov, A. A. (1957), Sov. Phys. JETP 5, 1174. Kato, R., Enomoto, Y. and Maekawa, S. (1991), Phys. Rev. B 44, 6916 and Gropp, W. D. et al. (1996), J. Comput. Phys. 123, 254: gauge-invariant link-variable discretisation of the time-dependent equations."
  - "Checked against scipy (solve_bvp for the wall energy, a tridiagonal eigenvalue solver for the lattice Landau level) and exact identities, in tests/research2/ginzburg-landau.mjs."
flow:
  - { icon: sliders, label: "Set" }
  - { icon: curve, label: "See" }
  - { icon: check, label: "Check" }
---

## What it does

The **Ginzburg-Landau (GL) theory** describes a superconductor with one complex field, the order parameter ψ, whose size |ψ|² is the density of superconducting electrons and whose phase carries the supercurrent. This tool solves the **time-dependent** version (TDGL) for a thin film in a perpendicular magnetic field on a square grid, with the vector potential on the links between grid points (the gauge-invariant "link variable" method used in research codes). You can watch vortices nucleate at the edge, cross the sample, and settle into the triangular **Abrikosov lattice**, sweep the field to get the magnetisation curve M(H) with estimates of Hc1 and Hc2, and solve the one-dimensional wall between normal and superconducting regions to see why the sign of its energy at κ = 1/√2 separates type I from type II. It is the everyday workbench people otherwise write in Python or MATLAB for a first look at vortex physics. The calculation runs in a background worker, so the page stays smooth, and nothing leaves your device.

Fields are in units of Hc (the thermodynamic critical field), lengths in the coherence length ξ, and κ is the penetration depth divided by ξ. For the textbook numbers behind a real material see [[superconductor-calculator]]; for other partial differential equations try the [[pde-explorer]]; for the field and current patterns themselves use the [[vector-field-plotter]].

## How to use it

1. Pick an example (Abrikosov lattice, vortex entry, Meissner state, type I, a small disc, current-driven flow) or set the shape, size, κ and starting state.
2. Move the applied field H with the box or slider while it runs. Switch Show between |ψ|², the phase (a vortex is where every colour meets) and the magnetic field B. Circles mark vortices.
3. Open the magnetisation sweep to raise H step by step and read the Hc1 and Hc2 estimates next to the theory values.
4. Use the wall card to solve the 1D wall for any κ, or scan κ to see the energy cross zero at 0.7071.
5. Download the history, vortex positions or sweep as CSV, the picture as PNG, the plot as SVG, or a PNG, PDF or Word report.

## What each setting does

- **κ** sets the ratio of penetration depth to coherence length. Below 1/√2 = 0.707 the sample is type I; above it, type II with vortices. Larger κ needs a smaller time step, so runs get slower.
- **Size and grid spacing** set the sample width in ξ and the spacing of the grid. Keep the spacing at 0.5 or less so a vortex core (about 2 ξ wide) is resolved.
- **Start from** the Meissner state (|ψ| = 1, no field inside), a field-cooled random start, or a normal metal with a tiny seed.
- **Transport current I** sets the field difference between the top and bottom edges, which drives a current along the sample and pushes vortices sideways (flux flow). It applies to the square sample only.
- **Speed** is how many simulation steps are done between pictures.

## The model

In these units the equations are ∂ψ/∂t = (∇ − iA)²ψ + (1 − |ψ|²)ψ and ∂A/∂t = Im[ψ*(∇ − iA)ψ] − κ∇×(B − H) with B = κ∇×A, no current through the edge and B = H just outside. The free energy density is ½|(∇ − iA)ψ|² + ¼(1 − |ψ|²)² + ½(B − H)². The upper critical field is Hc2 = κ (in units of √2 Hc), that is Hc2 = √2 κ Hc, and Hc1 ≈ (ln κ + 0.497)/(√2 κ) Hc for large κ. Each vortex carries one flux quantum, so the number of vortices matches the flux through the sample divided by Φ0 = 2πκ in these units, apart from the field held in the edge layer.

## Worked example

For κ = 2 the linearised equation first has a solution at Hc2 = 2.828 Hc, and the lattice version of that calculation gives 1.0079 times the exact onset at grid spacing 0.25, converging to it as the grid shrinks (checked against scipy). The 1D wall energy, in units of Hc²/8π times ξ, is 0.3381 at κ = 0.5, −0.4317 at κ = 1 and −1.7362 at κ = 2, all equal to scipy's boundary-value solver, and it is zero at κ = 0.70711. A field-cooled 28 ξ sample at 1.3 Hc settles to 47 vortices, a little under its 54 flux quanta because the rest is in the Meissner edge layer.

## Superheating field

The last-but-one card finds the superheating field H_sh of the Meissner state: the highest field at which the static one-dimensional Ginzburg-Landau equations still have a solution with the field screened at a flat surface (a fold, where the stable and unstable solutions merge). It is computed for any kappa from 0.1 to 20 and compared with the textbook limits: for small kappa H_sh/Hc ≈ 2^(-1/4) / √kappa, and for large kappa the published full result is √5/3 ≈ 0.745 Hc. That fold is the limit for changes that are the same along the whole surface. The card also does the full linear stability analysis of Transtrum, Catelani and Sethna (Physical Review B 83, 094505, 2011): each Meissner solution is tested against ripples cos(ky) along the surface, through the second variation of the free energy with the transverse current eliminated, and the count of its negative eigenvalues (an LDLᵀ factorisation, Sylvester's law of inertia) says whether it is still stable. Below kappa about 1.15 the two agree (kappa 0.5 gives 1.527 Hc, kappa 1 gives 1.276 Hc, as scipy's boundary-value solver does); above it a ripple wins, so kappa 5 gives 0.996 Hc (ripple wavenumber about 2.8 per penetration depth) where the uniform fold gives 1.046, and kappa 20 gives 0.870 against 1.008, falling towards 0.745 Hc. All are within the 1 to 1.5 % stated accuracy of the published fits, which the card shows beside the result. Superheating limits the peak surface field of superconducting radio-frequency cavities.

## Limits

This is a clean, pin-free sample with a staircase edge on discs, uniform temperature and no thermal noise, in two dimensions (a thin film or a long cylinder, not a 3D sample). Real vortex-lattice studies add pinning, anisotropy, multiple bands, or three dimensions; commercial and research codes (for example finite-element TDGL solvers) handle those. Hc1 from a sweep is only an upper bound because the edge barrier delays vortex entry. The Hc2 estimate extrapolates the bulk |ψ|² to zero, and small samples give a few per cent error.

## FAQs

**Why do vortices arrange in a triangle?** The repulsion between vortices is minimised by the triangular lattice that Abrikosov found; the edge and the finite size add defects.

**Why does Hc1 from the sweep look too high?** Vortices must overcome a barrier at the edge, so they enter above the equilibrium Hc1 and leave below it. The theory line is the equilibrium value.

**Why is there a limit on κ and the grid?** The time step must shrink with the grid spacing squared and with κ squared; very large κ would take too long.
