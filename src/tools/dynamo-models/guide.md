---
name: Dynamo models
num: 4331
shelf: science
code: T2031
section: solar-physics
title: "Dynamo models: solar cycle butterfly diagram, critical dynamo number and Parker waves online"
summary: "Mean-field alpha-Omega and alpha-squared dynamos in one dimension: growth rates, cycle periods, the critical dynamo number, a butterfly diagram of the toroidal field, alpha-quenching and Parker dynamo waves."
seoTitle: "Dynamo models: butterfly diagram and dynamo number"
status: live
ads: true
order: 4331
icon: sliders
works: offline
updated: 2026-12-08
related: [mhd-solver, solar-cycle-fitter, sunspot-counter, ode-solver]
sources:
  - "Parker, E. N. (1955), Hydromagnetic dynamo models, Astrophys. J. 122, 293 (dynamo waves). Yoshimura, H. (1975), Solar-cycle dynamo wave propagation, Astrophys. J. 201, 740 (direction of travel)."
  - "Steenbeck, M., Krause, F. and Rädler, K.-H. (1966), Z. Naturforsch. 21a, 369 (mean-field electrodynamics). Moffatt, H. K. (1978), Magnetic Field Generation in Electrically Conducting Fluids, Cambridge University Press. Krause, F. and Rädler, K.-H. (1980), Mean-Field Magnetohydrodynamics and Dynamo Theory, Pergamon."
  - "Charbonneau, P. (2020), Dynamo models of the solar cycle, Living Rev. Sol. Phys. 17, 4 (the model family and the meaning of the dynamo number)."
  - "Checks: tests/research2/dynamo-models.mjs compares thresholds and growth rates with an independent Chebyshev spectral solution of the same equations in SciPy, and the saturated runs with SciPy's BDF integrator. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set D" }
  - { icon: curve, label: "Run" }
  - { icon: eye, label: "Butterfly" }
  - { icon: check, label: "Check" }
---

## What it does

The Sun's magnetic field flips about every 11 years, and sunspots appear at lower and lower latitudes as each cycle runs. The standard explanation is a dynamo: shear in the flow (the Omega effect) winds the poloidal field into a toroidal one, and a twisting of rising, rotating fluid (the alpha effect) turns the toroidal field back into a poloidal one. This tool solves the simplest versions of that story, the one-dimensional mean-field models, so you can see how the dynamo number D, the product of the two effects divided by the field's diffusion, decides whether a field grows, flips or stays steady.

You choose a thin spherical shell (position is colatitude), a Cartesian slab, or the alpha-squared dynamo where there is no shear at all. The tool finds the linear growth rate and cycle frequency of the leading modes for each parity about the equator, the **critical dynamo number** where the growth rate crosses zero, and then runs the full time-dependent equations with **alpha-quenching** so the field saturates. The result is a **butterfly diagram** of the toroidal field against time and latitude, a time series, the poloidal potential, and the growth rate of an infinite-slab **Parker dynamo wave** against wavenumber. The plasma physics under the induction equation is in [[mhd-solver]]; to compare with a real record, use [[solar-cycle-fitter]] or [[sunspot-counter]].

## How to use it

1. Pick an example or "My own settings". The first example is a thin shell with D = −600, which is above the dipole threshold and gives an equatorward butterfly diagram.
2. Choose the geometry, the dynamo number (its sign decides which way the waves travel), the alpha and shear profiles, the radial damping and the parity.
3. Press Run. The mode table and threshold appear first, then the time stepping runs in the background and the diagrams fill in. Stop cancels it.
4. Copy the numbers, save the time series or final profile as CSV, or download a PNG, PDF or Word report.

## What each setting does

- **Geometry**: a thin shell in colatitude (field on a sphere), a slab (a stretch of Cartesian line), or the alpha-squared slab.
- **Dynamo number D = C_α C_Ω**: the product of the alpha and shear strengths in units of the diffusion rate. Only its sign and size matter in the thin-shell and slab models.
- **Alpha profile**: cos θ changes sign at the equator (as the Coriolis-driven twist does), uniform and sin θ do not.
- **Shear profile**: uniform or sin θ.
- **Radial damping κ²**: stands in for the loss of field through the third dimension, which the 1D model does not have. It raises the threshold.
- **Parity**: dipole (toroidal field odd about the equator, like the Sun) or quadrupole (even), or both seeded randomly.
- **Quenching**: α is reduced to α / (1 + B²/B_eq²), so the field saturates near B_eq. Off, the growing mode keeps growing and the run stops early.

## The method

The equations are the induction equation averaged over small scales, A_t = α B + A_xx − κ² A and B_t = D A_x + B_xx − κ² B in the slab, with the thin-shell version in colatitude, for the poloidal potential A and toroidal field B. The linear part is a dense matrix, whose eigenvalues give the growth rate σ and frequency ω of each mode; the critical dynamo number is found by bisection on the sign of the leading σ. Quenched runs use Crank–Nicolson with a block-tridiagonal solve, run in a Web Worker. The Parker wave in an infinite slab has σ = −k² − κ² + √(|D k| / 2), and travels in the direction −sign(D) towards larger x (the Parker–Yoshimura rule), which becomes equatorward or poleward on the sphere.

## Worked example

Choose the thin shell, cos θ alpha, uniform shear, D = −600 and dipole parity. The linear threshold is |D| = 268.1 (the spectral SciPy solution gives 268.05), with an onset cycle frequency of 10.2 per diffusion time, so D = −600 is 2.2 times critical. The leading mode has σ = 3.243 and ω = 16.70, a linear cycle period 2π/ω of 0.376 diffusion times. The butterfly diagram migrates equatorward. Flip the sign to +600 and the pattern migrates poleward, which is why the sign of the product of alpha and shear matters for matching the Sun. The thresholds match the spectral SciPy solution to 0.1 percent (tests/research2/dynamo-models.mjs).

## Limits

This is a mean-field model with α and Ω given by hand, not a simulation of the Sun: no meridional flow, no radial structure, no turbulence. The slab and the thin shell are idealised, and the quenching form is one common choice. The quenched cycle period depends on the nonlinearity and is not the linear 2π/ω. Real solar-cycle properties such as the 11-year period, the Maunder minimum and cycle-to-cycle scatter are not predicted. Grids of 40 to 240 points are accepted; the thresholds are accurate to about 0.1 percent at 90 points.

## FAQs

**What is a dynamo number?** A single number, D = C_α C_Ω, that compares how fast the alpha and Omega effects make field with how fast diffusion destroys it. Below the critical value every mode decays.

**Why is D negative for the Sun here?** In the thin-shell model with alpha positive in the northern hemisphere, a negative D gives equatorward migration like the sunspot butterfly diagram. A positive D gives poleward migration.

**Why does the field stop growing?** Because of quenching: as B approaches B_eq the alpha effect is weakened, so growth and decay balance. Turn quenching off to see unlimited exponential growth.

**What is the alpha-squared dynamo?** A dynamo in which alpha alone makes both fields, with no shear. Its first steady mode appears at C_α = 2π in a slab with walls.

**Does it need the internet?** No. Everything runs in your browser and nothing is sent anywhere.
