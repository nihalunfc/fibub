---
name: PDE explorer
num: 3297
shelf: science
code: T1278
section: applied-mathematics
title: "PDE explorer: watch heat, waves, shocks, solitons and patterns evolve (free)"
summary: "Live finite-difference simulations of the heat, wave, advection, Burgers, KdV, Schrödinger, Laplace and Gray–Scott equations in 1D and 2D, with the CFL number shown and the broken cases (unstable steps, ill-posed problems, shocks) one tap away."
status: live
ads: false
order: 3297
icon: sliders
works: offline
<<<<<<< HEAD
updated: 2026-12-07
related: [ode-solver, numerical-methods, function-grapher, chaos-explorer, slope-field, vector-field-plotter, broken-functions, special-functions, equation-atlas, sde-simulator]
=======
updated: 2026-12-06
related: [ode-solver, numerical-methods, function-grapher, chaos-explorer, slope-field, vector-field-plotter, broken-functions, special-functions, equation-atlas, fem-solver]
>>>>>>> origin/main
sources:
  - "Standard finite-difference schemes: FTCS for heat, leapfrog for the wave equation, upwind and Lax–Wendroff for advection, Godunov flux for Burgers, Zabusky–Kruskal (1965) for KdV, Crank–Nicolson for Schrödinger, Jacobi, Gauss–Seidel and SOR for Laplace, explicit Euler for Gray–Scott (Pearson 1993 parameter families)."
  - "Checked in tests/sci.mjs against exact results: the decay of a heat sine mode exp(−D π² t), the KdV one-soliton u = (c/2) sech²(√c (x − c t)/2), conserved totals, Burgers' break time −1/min u0′, and the optimal SOR factor 2/(1 + sin(π/N))."
flow:
  - { icon: sliders, label: "Pick" }
  - { icon: curve, label: "Watch" }
  - { icon: check, label: "Check" }
  - { icon: target, label: "Break it" }
---

## What it does

This tool solves partial differential equations (PDEs) live in your browser and draws them as they change. In 1D you see the solution as a curve, plus a space-time picture where position runs left to right and time runs down the page. In 2D you see a colour map. The equations are: heat (diffusion), the wave equation, advection (transport), Burgers' equation (a shock forms from a smooth start), KdV (solitons that pass through each other), a Schrödinger wave packet hitting a barrier, Laplace and Poisson (steady state, one relaxation sweep at a time), and Gray–Scott reaction–diffusion (spots, stripes and mazes).

Everything is solved on a grid with the simplest standard schemes, so you can also see how the numerical method itself behaves. The CFL number is always shown next to its stable limit, and a "force the time step" box lets you go past the limit and watch the scheme blow up. Several examples are marked "Broken": backward heat flow (a tiny noise explodes), a time step that is too big, Lax–Wendroff wiggles at a jump, Burgers' smooth solution ending at a shock, forward Euler for the Schrödinger equation, and over-relaxation above 2. It runs entirely on your device. For a small heat and wave playground with ordinary differential equations, open the [[ode-solver]]; to see how the schemes are built, read [[numerical-methods]].

## How to use it

1. Choose 1D or 2D and an example, or pick an equation yourself.
2. Type the starting shape as a formula in x (and y in 2D), for example `exp(-((x-0.5)/0.1)^2)`, or pick one from the list.
3. Press Pause to freeze, Restart to start again, and use Speed to run faster or slower.
4. Tap or hover over a picture to read a value. Download a PNG of what you see, or a CSV of the numbers.
5. Open the Numbers card to see the time step, the CFL number, the conserved total and how much it has drifted.

## What each setting does

- **Time step**: shown as a multiple of the stable limit. At 1 the explicit scheme is right on the edge. Ticking **Force the time step** lets the slider go up to 3 so you can break it.
- **Grid**: more points give a sharper picture but need a smaller time step. For the backward heat equation a finer grid blows up faster.
- **Ends or edges**: held at 0, insulated, wrap around, free or absorbing, depending on the equation.
- **Scheme** (advection): upwind smears an edge (numerical diffusion), Lax–Wendroff keeps it sharp but adds wiggles near a jump, and the centred scheme is unstable for every step.
- **Viscosity** (Burgers): at 0 a shock forms; above 0 the front stays a smooth ramp.
- **SOR factor ω** (Laplace): 1 is Gauss–Seidel, around 1.9 is close to the best for a 64-point grid, and 2 or more diverges.

## Worked example

Start the default heat example: a hot spot on a rod of length 1 with the ends held at 0 and D = 1. A single sine mode sin(πx) would decay by exp(−π² t); at t = 0.05 that is 0.61, and the simulation matches it to four digits (the test checks this). The explicit scheme is stable while r = D·dt/dx² ≤ 1/2. The default time step is 0.8 of the limit, so r = 0.4. Now tick **Force the time step** and set it to 1.4: r = 0.7, each step over-corrects, and a zig-zag (checkerboard) pattern doubles every step until the numbers overflow.

Another quick one: choose "Burgers: a smooth wave steepens into a shock". Starting from sin(2πx) the steepest slope is −2π, so the smooth solution must break at t = 1/(2π) = 0.159. The space-time picture marks that time with a dashed line, and after it the total ∫u dx stays at 0 while a shock moves along.

## Open it with a start shape from a link
`?eq=exp(-20*(x-0.5)^2)` puts that formula in the start shape box (the initial condition u0) and runs it. The text only goes through the same safe parser as typing and is cut at 500 characters.

## FAQs

**What can it not do?** It uses plain finite differences on regular grids, not finite elements, adaptive meshes or 3D. Time steps are explicit except for Crank–Nicolson and the Laplace iterations. It shows how the standard methods behave, not production accuracy.

**Why does the backward heat equation explode?** It is ill-posed: small wiggles are amplified by a factor that grows with their frequency, so rounding noise or added noise takes over in a moment, whatever you do with the time step.

**Why do the conserved totals drift a little?** Some schemes conserve a total exactly (upwind, Godunov and Zabusky–Kruskal conserve ∫u dx). Others, like the wave leapfrog energy, are conserved only to the accuracy of the scheme. The tool shows the change so you can judge.

**Is anything sent anywhere?** No. Everything is computed in your browser.
