---
name: Point vortices
num: 3756
shelf: science
code: T1506
section: applied-mathematics
title: "Point vortex simulator: Kirchhoff equations, vortex pairs, Kármán street, Thomson rings and collapse (free)"
summary: "Watch point vortices in a 2D ideal fluid move under the Kirchhoff equations: a travelling pair, a leapfrog, Thomson's rings, a Kármán vortex street and a chaotic four, with tracers and live checks that the Hamiltonian and impulse stay fixed."
seoTitle: "Point vortex simulator (Kirchhoff, Kármán street)"
status: live
ads: false
order: 3756
icon: orbit
works: offline
updated: 2026-12-08
related: [potential-flow, ode-solver, chaos-explorer, vector-field-plotter, equation-atlas, numerical-integrators]
sources:
  - "Helmholtz (1858) and Kirchhoff (1876): a point vortex of strength Γ at z_j moves the fluid with velocity u − iv = Γ / (2πi (z − z_j)); each vortex is carried by the flow of the others. The Hamiltonian is H = −(1/2π) Σ Γ_j Γ_k ln r_jk. Aref, Point vortex dynamics: a classical mathematics playground (2007)."
  - "Pair speed Γ/(2πd); equal pair angular speed Γ/(πd²); ring of n: ω = Γ(n−1)/(4πR²), stable for n ≤ 6, neutral at 7, unstable from 8 (Thomson 1883, Havelock 1931). Kármán street speed (Γ/2a) tanh(πh/a), stable to small disturbances at h/a = 0.281 (cosh(πh/a) = √2). Leapfrogging: Love (1894)."
  - "Collapse of three vortices when Γ1Γ2 + Γ2Γ3 + Γ3Γ1 = 0: Gröbli (1877), Aref (1979). Dormand-Prince 5(4) integrator. Checked in tests/eqviz2/point-vortices.mjs."
flow:
  - { icon: pointer, label: "Place" }
  - { icon: play, label: "Run" }
  - { icon: chart, label: "Conserved" }
  - { icon: check, label: "Breaks?" }
---

## What it does

Stir water with a spoon and you make a swirl. A **point vortex** is the idealised version: all the spin squeezed into a single point, with the fluid circling it faster the closer you get. Helmholtz and Kirchhoff showed that several such points move by a very simple rule: each one is carried along by the flow made by all the others. Nothing else acts. Out of that one rule come pairs that travel like smoke rings, rings that rotate like a bundle of tornadoes, leapfrogging pairs, the vortex street behind a cylinder and real chaos.

The tool integrates those equations as you watch. Blue + circles turn anticlockwise and orange − circles clockwise. It also tracks the quantities that physics says must stay fixed (the Hamiltonian and the impulse), so you can see at once when a calculation goes wrong. Small dots are tracers: fluid that is carried but does not push back. For the flow around a fixed body, see [[potential-flow]]; for the general differential equations behind this, [[ode-solver]]; for chaos in simpler maps, [[chaos-explorer]].

## How to use it

1. Choose an example. It starts straight away; Pause stops it, Restart goes back to the start.
2. Drag a vortex to move it, or switch "Tap does" to add one (the strength slider sets its sign and size), add a tracer or remove a vortex.
3. Add tracers to see the fluid carried along, and tick Trails to see the paths.
4. Read the chart under the numbers: a flat low line means the run is faithful.
5. Try a broken example, or switch to the fixed-step method and make the step bigger.

## What each setting does

- **Speed**: how many units of simulation time pass each second.
- **Zoom** and **Follow the group**: zoom the view, and keep the middle of the vortices in the middle of the picture.
- **Method**: Careful picks its own step to keep the error under 1e-10. Fixed step uses classical Runge-Kutta with the step you set. It can be faster, and it can be wrong without telling you; the chart does.
- **Run a twin 1e-9 away**: a second copy of the vortices, started one billionth away. The grey line is the gap between them. In a chaotic example it grows by powers of ten.
- **Strength of a new vortex**: positive turns anticlockwise, negative clockwise.

## Worked example

Two vortices of strength +1 and −1 a distance 1 apart travel in a straight line at Γ / (2πd) = 0.1592 per unit time. Make them +1 and +1 and they circle their midpoint with angular speed Γ/(πd²) = 0.318 per unit time. Six equal vortices on a ring of radius 1 turn at 5 / (4π) = 0.398 and, with one nudged by 1 percent, the ring stays a ring; with eight the same nudge grows to 0.7 of the ring radius within 60 time units. A Kármán street with rows 0.281 of a spacing apart moves at (1/2) tanh(0.281π) = 0.354 per unit time, and a 0.001 nudge stays small, while rows 0.5 apart roll up. The four-vortex example has a twin that starts 1e-9 apart and is more than 6e-5 apart by time 30.

## Broken examples

Three vortices of strength 1, 1 and −1/2 can fall into one point at a finite time (here exactly t = 1): the speeds grow like 1/r, so every integrator has to give up, and the tool stops and says so. A fixed step that is too big for a close pass makes the Hamiltonian drift, and the chart line turns red. And a ring of eight, which looks as good as a ring of six, comes apart.

## FAQs

**What can it not do?** It has no walls, no viscosity, no vortices of finite size (so no merging) and no three-dimensional rings. It cannot say what really happens at a collision, because the point-vortex model stops being true when vortex cores touch.

**Why is the Hamiltonian conserved?** The equations are Hamilton's equations with the vortex positions as the pairs of coordinates, so the energy-like quantity H = −(1/2π) Σ Γ_j Γ_k ln r_jk never changes. With them come two impulse components and, in the plane, the angular impulse.

**What is periodic about the street?** The Kármán example repeats in the horizontal direction (a channel as wide as 8 spacings) and the sum of all copies is done exactly with a cotangent, so the picture shows the repeats.

**Is anything sent anywhere?** No. Everything is computed in your browser.
