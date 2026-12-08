---
name: Numerical integrators
num: 3442
shelf: science
code: T1375
section: applied-mathematics
title: "Numerical integrators: compare Euler, RK4 and leapfrog (free)"
summary: "Run Euler, midpoint, RK4, leapfrog, implicit midpoint and backward Euler side by side on a spring, a pendulum, a planet and a stiff problem, and see energy drift, phase-space area, order of accuracy and stability regions."
status: live
ads: false
order: 3442
icon: curve
works: offline
updated: 2026-12-07
related: [ode-solver, numerical-methods, pde-explorer, chaos-explorer, slope-field, sde-simulator, delay-equations, dynamical-billiards, soliton-explorer, orthogonal-polynomials, monte-carlo-integration]
sources:
  - "Hairer, Lubich and Wanner, Geometric Numerical Integration (Springer, 2nd ed. 2006): symplectic Euler, Störmer–Verlet (leapfrog), implicit midpoint, modified energy, long-time energy behaviour."
  - "Hairer and Wanner, Solving Ordinary Differential Equations II: stability functions, A-stability, the RK4 real-axis limit of about -2.7853 and imaginary limit 2 sqrt 2, the Prothero–Robinson stiff test problem."
  - "Checked in tests/eqviz2/numerical-integrators.mjs: measured orders 1, 2 and 4; Euler energy growth (1+h^2)^n on the oscillator; leapfrog energy bounded on the pendulum while Euler's is not; the RK4, Euler and RK2 stability limits; leapfrog stable only for h*omega below 2; phase-space area preserved by symplectic methods; a closed Kepler orbit; stiff failures of explicit methods."
flow:
  - { icon: sliders, label: "Pick" }
  - { icon: curve, label: "Compare" }
  - { icon: check, label: "Measure" }
  - { icon: target, label: "Break it" }
---

## What it does

A numerical integrator turns a differential equation into a recipe for taking one small step in time. This tool runs several recipes side by side on the same problem, so you can see how they differ in ways a table of formulas never shows. Choose a spring, a pendulum, a planet on a Kepler orbit or a stiff problem, tick the methods (Euler, symplectic Euler, midpoint, RK4, leapfrog, implicit midpoint, backward Euler) and drag the step size.

You get the path of the solution, the energy change over time, a table of the largest error and the area ratio of a small blob in phase space, the stability regions of every method in the complex plane, and a button that measures each method's order of accuracy from five runs. Several examples are marked "Broken": Euler on a stiff problem, RK4 just past its stability limit, leapfrog with a step above the limit, and Euler on a very eccentric orbit. Everything runs on your device, with nothing sent anywhere. For a general ODE playground use the [[ode-solver]]; for the theory behind each step see [[numerical-methods]] and [[pde-explorer]].

## How to use it

1. Pick an example from the first list (or pick a problem yourself and tick methods).
2. Drag **Step size h**. The picture and table update at once.
3. Read the energy picture: a flat line is good, a line that climbs or sinks is a method adding or removing energy.
4. Open the stability picture and see whether the black dot (your h times the problem's eigenvalue) sits inside each method's colour.
5. Press **Measure the order** to see each method's error fall as h shrinks.
6. Tap the energy picture to read every method's value at that time. Download a PNG or a CSV.

## What each setting does

- **Step size h**: how far in time each step goes. Smaller is more accurate and slower; larger can make a method unstable.
- **Length of the run T**: how long to simulate. Long runs show slow drifts that short ones hide.
- **Problem setting** (frequency, start angle, eccentricity or stiffness): changes the problem itself. In the stiff problem it is lambda, how fast the troublesome part decays.
- **Methods**: Euler is order 1. Midpoint is order 2. RK4 is order 4. Leapfrog and implicit midpoint are order 2 and symplectic: they keep phase-space area and, over long times, keep the energy in a thin band. Backward Euler is order 1 but never unstable on decaying problems (A-stable).

## Worked example

Take the spring q'' = -q with q(0) = 1, h = 0.1 and T = 10. Euler multiplies the energy by exactly 1 + h² = 1.01 each step, so after 100 steps the energy is 1.01^100 = 2.70 times larger (the test checks this to nine digits). Leapfrog with the same step keeps the energy within a thin band around the true value for ever. For the stability limits: RK4 is stable on the real axis out to -2.7853, so on y' = -y it is fine at h = 2.7 and blows up at h = 2.9, while Euler stops at h = 2 and leapfrog on the oscillator at h·ω = 2.

**When a run blows up, it says where.** A run stops when a number is not finite or exceeds 1e12 in size. The status line then names the step, the time and the component that went first. Example: Euler on the stiff problem with lambda 1000 and h = 0.003 (about 333 steps to T = 1) fails at step 60, t = 0.1802, component 0 equal to -1.894e12. In code, `integrate()` returns a `blowup` record (`step`, `t`, `component`, `value`, `h`, `message`) next to `blown: true`.

**Measuring the order across the stability limit.** The order button fits a line through log error against log h. If some of the step sizes blow up and others do not, that line is meaningless, so the tool fits only the stable ones and warns you in words with the step size where stability ends. Example: Euler on the stiff problem, T = 0.5, h from 0.0005 to 0.006: the two largest steps blow up, the slope over the three stable ones is 1.0007 (Euler is order 1), and stability ends near h = 0.0022 (the exact edge for Euler is h lambda = 2, h = 0.002; a step just past it grows slowly and may need a longer T to blow up, so the reported edge can sit a little above it). Choose step sizes all below that edge to measure the order.

## FAQs

**What can it not do?** It uses fixed step sizes and a handful of classic methods. It does not have adaptive steps, stiff solvers of higher order, or partial differential equations (see the PDE explorer for those).

**Why does a higher-order method not always win?** Accuracy and stability are different. RK4 is order 4 yet blows up on a stiff problem at a step where backward Euler (order 1) is perfectly fine. And for long orbits, a lower-order symplectic method can beat RK4 because its energy error does not drift.

**What does symplectic mean?** The step map keeps the area of any blob of starting points in the position-momentum plane, as the real flow does (Liouville's theorem). Such methods have a nearby "shadow" energy that they conserve almost exactly.

**Is anything sent anywhere?** No. All the calculations run in your browser.
