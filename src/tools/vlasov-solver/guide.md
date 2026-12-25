---
name: Vlasov solver
num: 4243
shelf: science
code: T1943
section: plasma-physics
title: "Vlasov solver: 1D Landau damping, two-stream and bump-on-tail in phase space online"
summary: "Solve the 1D Vlasov-Poisson equations on a phase-space grid (semi-Lagrangian), watch Landau damping and the two-stream and bump-on-tail instabilities, and compare the measured rates with linear theory."
seoTitle: "Vlasov solver: free online 1D Vlasov-Poisson"
seoDescription: "Free 1D Vlasov-Poisson solver: Landau damping rate against theory, two-stream, bump-on-tail, phase-space plots and conserved quantities."
status: live
ads: true
order: 4243
icon: sliders
works: offline
updated: 2026-12-08
related: [pic-simulator, plasma-waves, plasma-parameters, dielectric-function, ode-solver]
sources:
  - "Cheng, C. Z. and Knorr, G. (1976), The integration of the Vlasov equation in configuration space, Journal of Computational Physics 22, 330 (splitting and the Landau-damping test). Landau, L. D. (1946), On the vibrations of the electronic plasma, J. Phys. USSR 10, 25. Fried, B. D. and Conte, S. D. (1961), The Plasma Dispersion Function, Academic Press."
  - "Checks: linear-theory roots against scipy.special.wofz, field energy and norms against an independent numpy implementation of the same scheme, the Poisson solve, conservation of mass, momentum and energy, and the measured Landau and two-stream rates against the roots. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set plasma" }
  - { icon: curve, label: "Run" }
  - { icon: check, label: "Compare" }
  - { icon: copy, label: "Copy" }
---

## What it does

A collisionless plasma is described by a distribution function f(x, v, t): how many electrons sit at each position with each speed. The Vlasov equation moves that function along the particle orbits, and Poisson's equation gives the electric field from the charge. Instead of following random particles, this tool puts f on a grid in phase space and advances it directly, so there is no particle noise and a tiny perturbation of 0.001 shows up cleanly. It is the everyday job people write a Vlasov code, or open a continuum kinetic package, for.

Pick Landau damping, the strong Landau case, a two-stream or a bump-on-tail example, or type up to three Maxwellians of your own. The tool measures the damping or growth rate of the first Fourier mode of the field, solves the linear dispersion relation for the same plasma, and shows both. You also get the phase-space picture f(x, v) at any time, the velocity distribution averaged over x (to see the plateau form), and energy, mass, momentum, L2 norm and entropy against time. For the particle-based view of the same physics use the [[pic-simulator]], and for waves in general plasmas see [[plasma-waves]] and the [[dielectric-function]] explorer.

## How to use it

1. Choose an example. The values fill in and the run starts at once.
2. Change the wave number k, the perturbation size α, the end time, or the Maxwellians (fraction, drift speed, thermal speed).
3. Press Run. Stop ends a run early and still shows the result so far.
4. Drag the Time slider to see phase space at earlier times; tick "show f minus the starting f(v)" to see only the change.
5. Copy the result, download the history as CSV, or save any figure as PNG or SVG.

## What each setting does

- **Wave number k**: the box is one wavelength, L = 2π/k, in units of the thermal speed over ωp (the Debye length for a thermal speed of 1).
- **Perturbation α**: the starting density ripple, f₀(v)(1 + α cos kx). Use 0.01 or less for linear theory, 0.5 for a strongly nonlinear run.
- **Maxwellians**: fraction of the electrons, drift speed and thermal speed. One Maxwellian at rest is Landau damping; two beams make a two-stream; a cold fast beam on a thermal body is a bump-on-tail.
- **Grid points in x and v, velocity box**: more points are more accurate and slower. The velocity box must hold the beams (the tool checks).
- **Time step**: one step is a half-step of streaming, a full step of acceleration and another half-step of streaming.
- **Interpolation**: linear, cubic or quintic Lagrange. Linear smears f (numerical diffusion); cubic is the usual choice; quintic is smoother still.
- **Fit window**: leave empty to choose automatically, or give a start and end time for the straight-line fit of ln|E₁|.

## The method

The equations (electron charge −1, mass 1, ions as a fixed background) are ∂f/∂t + v ∂f/∂x − E ∂f/∂v = 0 and ∂E/∂x = 1 − ∫f dv. Strang splitting solves the x-advection and v-advection separately; each is a pure shift of a grid line, done by Lagrange interpolation of the shifted position (semi-Lagrangian, so no CFL limit). The field comes from an FFT. The linear theory is the root of D(k, ω) = 1 + Σ (ωps²/k²vts²)[1 + ζZ(ζ)] = 0, where Z is the plasma dispersion function.

## Worked example

Landau damping with k = 0.5 and α = 0.01 on a 32 × 256 grid, velocity box ±8, dt = 0.1. Linear theory gives ω = 1.4157 and γ = −0.1534. The run measures γ = −0.1544, within 1% (scipy's Faddeeva root of the same equation: 1.415662 and −0.153359). The two-stream preset (beams at ±3, k = 0.2) has theory γ = 0.2845 and measures 0.281.

## Limits

Real continuum codes also handle several space and velocity dimensions, magnetic fields, collisions and kinetic ions. Here: electrons only, one dimension in space and velocity, periodic box, no collisions. After the recurrence time 2π/(kΔv) the damped wave comes back because the velocity grid is finite: the tool warns when a run is longer than that.

## FAQs

**Why does the field die away with no collisions?** Electrons moving slightly slower than the wave take energy from it and slightly faster ones give some back; with a falling distribution there are more slow ones. The information goes into fine filaments of f in phase space.

**Why does the strong case grow again?** Trapped electrons bounce in the wave; the field then oscillates instead of decaying (nonlinear Landau damping).

**Why is the measured rate not exactly the theory?** Finite grid, finite perturbation and the fit window. Refine the grid, shrink α, or set the fit window by hand.
