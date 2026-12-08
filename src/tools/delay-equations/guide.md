---
name: Delay equations
num: 3347
shelf: science
code: T1324
section: applied-mathematics
title: "Delay equations: Mackey-Glass, Hutchinson and delay differential equation solver (free)"
summary: "Solve y'(t) = f(y(t), y(t − τ)) with a history, watch a delay create oscillation and chaos (Mackey–Glass, Hutchinson, blowflies), see the delay portrait, the Lambert W stability test and a sweep over τ."
seoTitle: "Delay differential equation solver and plotter, online"
status: live
ads: false
order: 3347
icon: wave
works: offline
updated: 2026-12-07
related: [ode-solver, chaos-explorer, slope-field, special-functions, numerical-methods, equation-atlas, fractional-derivatives, sde-simulator, continuation-solver]
sources:
  - "Mackey and Glass, 'Oscillation and chaos in physiological control systems', Science 197 (1977), 287–289; Gurney, Blythe and Nisbet, 'Nicholson's blowflies revisited', Nature 287 (1980); Hutchinson (1948) delayed logistic equation; Hayes (1950) for the stability of y' = a y + b y(t − τ) through the Lambert W function (see also Corless et al., 'On the Lambert W function', 1996)."
  - "Method of steps with fixed-step RK4 and cubic Hermite interpolation of the history (Bellen and Zennaro, Numerical Methods for Delay Differential Equations, 2003)."
  - "Checked in tests/eqviz2/delay-equations.mjs: hand-worked method-of-steps values y(1) = 0, y(2) = −1/2, y(3) = −1/6 for y' = −y(t − 1), fourth-order convergence, the Hopf threshold aτ = π/2, Lambert W values, and the Mackey–Glass steady state, limit cycle and chaotic range."
flow:
  - { icon: pencil, label: "Equation" }
  - { icon: sliders, label: "Delay τ" }
  - { icon: curve, label: "Watch" }
  - { icon: target, label: "Break it" }
---

## What it does

An ordinary differential equation says how a quantity changes from its value right now. A **delay differential equation** says how it changes from its value now and its value some time τ ago: a thermostat that reacts late, a population whose young take time to grow up, blood cells made a few days after the signal. This tool solves them, draws the solution against time, draws the delay portrait (u(t) against u(t − τ)) and tests stability.

One delay is enough to turn a calm equation into a wild one. The Mackey–Glass equation u′ = 0.2 u(t − τ)/(1 + u(t − τ)¹⁰) − 0.1 u has a steady state for τ below about 4.5, a clean cycle around τ = 10 and chaos at τ = 17, from a single equation with a single delay. The sweep at the bottom runs many delays and draws the peaks of u, a bifurcation diagram. For the ordinary version of each equation see the [[ode-solver]]; for the chaos that follows see the [[chaos-explorer]], and the Lambert W function used for the stability test is in [[special-functions]].

## How to use it

1. Pick an example or type your own: u′ = … using t, u, v, ud (the delayed u), vd, and the sliders a, b, c. Leave v′ empty for one equation.
2. Give the history: what u was for t ≤ 0 (a formula in t, for example 1 or 1+0.1*sin(t)). A delay equation needs a whole past, not just a starting value.
3. Move τ and the sliders. The status line says whether the solution settles, cycles or is irregular, and the stability line gives the leading characteristic root of the linearised equation at each steady state.
4. Press "Run the sweep" to see how the long-run behaviour changes with τ.

## What each setting does

- **Delay τ**: how far back the equation looks. The solver uses at least 8 steps per delay, so the delayed value always falls on a grid point.
- **Run until**: the end time. Dashed lines at τ, 2τ, 3τ show where the history's kinks are smoothed out.
- **History**: the past before t = 0. A history that does not fit the equation creates a kink at 0 that is carried along and slowly smoothed.
- **Sweep**: τ range for the peak diagram. One dot per peak: one dot is a steady state, two is a double-period cycle, a smear is chaos.

## Worked example

Take u′ = −u(t − 1) with u = 1 for t ≤ 0. On 0 ≤ t ≤ 1 the delayed value is 1, so u = 1 − t and u(1) = 0. On 1 ≤ t ≤ 2 it is u′ = −(1 − (t − 1)), so u = t²/2 − 2t + 3/2 and u(2) = −0.5. Continuing, u(3) = −1/6. This "method of steps" is exactly what the solver does, and it reproduces these three numbers to 7 digits. Now try a·τ: for u′ = −a u(t − τ) the steady state is stable only when a·τ < π/2 ≈ 1.571. At a = 1.8 and τ = 1 the solution grows without limit.

## What the broken examples show

The delay can turn a decaying equation into a growing one (aτ above π/2, or even a fast damping loop that is delayed by a third of a cycle). It prevents finite-time blow-up in u′ = u(t − τ)² but not super-exponential growth; the solver stops at 10⁹ and says so. Chaos itself is a "broken" case: tiny changes of the history change the far future.

## FAQs

**Why is a history needed?** The right-hand side looks back τ, so at t = 0 it needs the values on [−τ, 0].

**How accurate is it?** Fourth order in the step away from kinks; the tool uses 8 or more steps per delay, and the test checks the error falls by about 16 when the step is halved. For chaos the long-run values depend sensitively on the step, as in any chaotic system, but the shape of the attractor does not.

**Can the delay depend on time or on u?** Not here: τ is a constant. State-dependent and distributed delays are a different, harder family.

**Why is the delayed equation infinite-dimensional?** The state is the whole stretch of history, which is why one equation can be chaotic.
