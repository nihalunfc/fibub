---
name: Turbulence 2D
num: 3911
shelf: science
code: T1511
section: fluid-dynamics
title: "Turbulence 2D simulator: Navier-Stokes vorticity, energy spectrum and inverse cascade online"
seoTitle: "2D turbulence simulator: free online tool"
seoDescription: "Run a pseudo-spectral 2D Navier-Stokes simulation in your browser: Kelvin-Helmholtz, vortex merger, forced turbulence, energy spectra and tracers."
summary: "Simulate two-dimensional incompressible turbulence on a periodic box with a pseudo-spectral solver: pick Taylor-Green, shear layer, vortex merger, decaying or forced turbulence, and watch vorticity, energy, enstrophy and the energy spectrum E(k)."
status: live
ads: true
order: 3911
icon: wave
works: offline
updated: 2026-12-08
related: [lattice-boltzmann, dimensionless-numbers, vector-field-plotter, pde-explorer, fem-solver, kuramoto-model, fluid-instabilities]
sources:
  - "Orszag, S. A. (1971), J. Atmos. Sci. 28, 1074 (2/3 de-aliasing). Cox, S. M. and Matthews, P. C. (2002), J. Comput. Phys. 176, 430 (integrating-factor Runge-Kutta). Kraichnan, R. H. (1967), Phys. Fluids 10, 1417 and Batchelor, G. K. (1969), Phys. Fluids 12, II-233 (inverse energy cascade and the k^-3 enstrophy range). Boffetta, G. and Ecke, R. E. (2012), Annu. Rev. Fluid Mech. 44, 427 (review of 2D turbulence)."
  - "Checked against a numpy implementation of the same scheme and against exact solutions, in tests/research2/turbulence-2d.mjs."
flow:
  - { icon: sliders, label: "Set" }
  - { icon: curve, label: "See" }
  - { icon: check, label: "Check" }
---

## What it does

In two dimensions a fluid behaves very differently from the 3D turbulence of a stirred pot: vortices merge into bigger ones, energy flows to **larger** scales (the inverse cascade) while enstrophy (the mean square vorticity) flows to smaller ones. This tool solves the 2D incompressible Navier-Stokes equations in vorticity form on a periodic box with a **pseudo-spectral** method (derivatives exact in Fourier space, the nonlinear term de-aliased with the 2/3 rule, an exact integrating factor for the damping and classical fourth-order Runge-Kutta in time). It is the kind of job people write a few hundred lines of Python or MATLAB for; here the solver runs in a background worker on grids of 32 to 256 points per side, and you see the vorticity, the energy and enstrophy against time, the energy spectrum E(k) with k^-5/3 and k^-3 reference lines, and tracer particles that show mixing.

Pick an example: the Taylor-Green vortex (an exact solution), a double shear layer (Kelvin-Helmholtz), two merging vortices, decaying turbulence from a random field, forced turbulence with an inverse energy cascade, or Kolmogorov flow. For the dimensionless groups behind them see the [[dimensionless-numbers]] tool; for a different way of simulating fluids try the [[lattice-boltzmann]] method, and for the velocity field as arrows the [[vector-field-plotter]].

## How to use it

1. Choose an example, or set the grid, starting condition, viscosity, hyperviscosity, friction and forcing.
2. Watch the vorticity (orange anticlockwise, blue clockwise). Switch Show to speed or to tracer particles; in the shear-layer example the two colours are the two streams.
3. Read the energy spectrum: thin line now, thick line the average of the last pictures, dashed lines the k^-5/3 and k^-3 slopes anchored to the data.
4. Change viscosity, hyperviscosity or friction while it runs; changing the grid, start or forcing restarts. Pause, set a stop time, or restart with the same seed for the same run.
5. Download the energy and enstrophy or the spectrum as CSV, the spectrum as SVG, the picture as PNG, or a PNG, PDF or Word report.

## What each setting does

- **Viscosity ν** damps small scales as ν k². Leave it small for turbulence and use hyperviscosity to remove the energy that piles up at the grid scale.
- **Hyperviscosity** damps as νh k^(2p) and is set by how fast it damps the largest resolved wavenumber (N/3); order 4 (k^8) is sharper than order 2 (k^4).
- **Friction μ** removes energy at all scales equally; it stops the inverse cascade piling energy into the box size.
- **Forcing**: Kolmogorov (a steady force cos(ny) in x) or random forcing in a ring of wavenumbers that injects a set energy per unit time.
- **Step size** scales the automatic time step (a CFL rule); smaller is more accurate.

## The method

The vorticity ω obeys ∂ω/∂t + u·∇ω = ν∇²ω − νh(−∇²)^p ω − μω + f, with u = (∂ψ/∂y, −∂ψ/∂x) and ω = −∇²ψ, so the velocity is automatically divergence free. Energy is the box average of |u|²/2 and enstrophy the average of ω²/2; E(k) sums the energy in rings of wavenumber, so the sum over k is the energy.

## Worked example

The Taylor-Green vortex ω = −2 cos x cos y has no nonlinear term, so its energy must fall as exp(−2νk²t) with k² = 2. With ν = 0.02 the energy goes from 0.25 to 0.25 × e^(−4) = 0.004579 at t = 50, which is exactly what the default example shows (and the solver matches the exact decay to 12 digits). Runs from the other examples match a numpy implementation of the same scheme to 1e-11.

## Limits

This is a periodic box in two dimensions with the 2/3 rule: no walls or obstacles, no 3D flow, no compressibility, and no turbulence models, so it is a teaching and exploration tool, not a replacement for a production DNS code. Random forcing is white in time, and statistics need long runs; the inverse-cascade example takes about a minute to develop. Grids above 256 are not offered.

## FAQs

**Why does the energy spectrum steepen?** Hyperviscosity and the 2/3 rule remove the smallest scales, so only the range below N/3 is meaningful.

**Why do vortices merge?** In 2D like-signed vortices closer than about 3.3 core radii merge, which moves energy to larger scales.

**Why is the Taylor-Green run so smooth?** The nonlinear term vanishes, so it only decays; use the shear layer for rolling-up vortices.
