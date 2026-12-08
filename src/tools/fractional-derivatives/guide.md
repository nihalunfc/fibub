---
name: Fractional derivatives
num: 3346
shelf: science
code: T1323
section: applied-mathematics
title: "Fractional derivatives: half-derivative and any order D^α of a function, free online"
summary: "Slide the order α from 0 to 2 and watch a function turn smoothly into its derivative. Caputo and Riemann–Liouville derivatives, fractional equations with memory, and sticky random walks, checked against closed forms."
seoTitle: "Fractional derivative calculator, half-derivative online"
status: live
ads: false
order: 3346
icon: curve
works: offline
updated: 2026-12-07
related: [function-grapher, ode-solver, numerical-methods, special-functions, pde-explorer, equation-atlas, integral-equations, sde-simulator]
sources:
  - "Definitions and closed forms: I. Podlubny, Fractional Differential Equations (Academic Press, 1999), chapters 1 and 2: Riemann–Liouville and Caputo derivatives, D^α t^k = Γ(k+1)/Γ(k+1−α) t^(k−α), the Mittag-Leffler function and its asymptotics."
  - "Numerics: Grünwald–Letnikov sums with Richardson extrapolation; Diethelm, Ford and Freed, 'A predictor-corrector approach for the numerical solution of fractional differential equations', Nonlinear Dynamics 29 (2002), 3–22; Mittag-Leffler distributed waiting times from Kozubowski and Rachev (1999); Metzler and Klafter, Physics Reports 339 (2000), for subdiffusion with mean squared distance t^α/Γ(1+α)."
  - "Checked in tests/eqviz2/fractional-derivatives.mjs: half-derivative of t = 2√(t/π), Caputo of t², Mittag-Leffler E₂(−x²) = cos x and E₁/₂, the relaxation solution E_α(−t^α), and the random-walk mean squared distance."
flow:
  - { icon: curve, label: "Pick f" }
  - { icon: sliders, label: "Slide α" }
  - { icon: check, label: "Check" }
  - { icon: target, label: "Break it" }
---

## What it does

An ordinary derivative asks how fast f changes; the second derivative asks how fast that changes. A fractional derivative asks the same for orders in between: the derivative of order α = ½ is "half way" between f and f′. This tool draws D^α f(t) for any α from −1 to 2, with the curves for α = 0, 1 and 2 (f, f′, f″) dotted in grey so you can see the order slide from one to the next. A heat map underneath shows every order at once. Negative α is a fractional integral.

It also has two more modes. **Fractional equation** solves D^α y = f(t, y), for example the relaxation D^α y = −y, whose solution is the Mittag-Leffler function E_α(−t^α) (an exponential for α = 1, a slow power-law tail for α < 1). **Sticky random walk** shows anomalous diffusion: walkers that wait a heavy-tailed random time between steps spread like t^α instead of t. Everything runs on your device. Fractional models are used for viscoelastic materials, batteries and porous media, where the past never quite fades. Before this, [[function-grapher]] shows ordinary curves and the [[ode-solver]] the ordinary equations; for the Gamma function behind every formula here, see [[special-functions]].

## How to use it

1. Pick an example, or type your own f(t) (use t, and functions such as sin, exp, sqrt).
2. Choose **Caputo** (physical: the derivative of a constant is 0 and starting values are the usual ones) or **Riemann–Liouville** (the classical definition).
3. Drag α. Tap the graph to read values; tap the heat map to jump to an order. **Sweep** plays α from 0 to 2.
4. If a closed form is known (for t^k and exp(t)) it is drawn dashed and the largest error is shown.

## What each setting does

- **Order α**: 0 gives f, 1 gives f′, 2 gives f″. Between them the derivative blends the two and depends on the whole history from t = 0.
- **Caputo / Riemann–Liouville**: they differ by f(0) t^(−α)/Γ(1−α) and the matching terms for α above 1. For f(0) = 0 they agree.
- **t up to**: the time range, starting at 0 (fractional derivatives here use 0 as the lower limit).
- **Steps** (fractional equation): more steps give an answer closer to the true one, but the memory sum costs more.
- **Walkers and seed** (random walk): more walkers smooth the average; the seed makes a run repeatable.

## Worked example

The half-derivative of f(t) = t is 2√(t/π). At t = 2 that is 2 × √(2/π) = 1.59577. The tool's numerical value from a 400-step Grünwald–Letnikov sum is 1.595769, and the closed form is 1.595769. Apply the half-derivative twice and you get back the ordinary derivative 1, which is why D^½ is called a "half": it is a square root of the derivative operator.

Fractional relaxation: D^½ y = −y with y(0) = 1 gives y(10) = E_½(−√10) = 0.1706 (the exponential e^(−10) would be 0.00005, so the memory keeps y far higher).

## What the broken examples show

The derivative of a constant is not zero in the Riemann–Liouville sense. Riemann–Liouville derivatives of functions that do not start at 0 are infinite at t = 0. Caputo is undefined when f′(0) is infinite (√t). A kink has no second derivative: α → 2 becomes a spike. Too coarse a grid and a too-large step in a stiff fractional equation both give nonsense, and the tool says so. Finite-time blow-up (D^0.8 y = 1 + y²) is real, not a numerical fault.

## FAQs

**Which definition is right?** Neither is wrong. Riemann–Liouville is the classical one; Caputo is used in physics and engineering because the starting values are ordinary (y(0), y′(0)).

**Why does the fractional derivative need the whole past?** It is an integral over all earlier times, weighted by (t − s)^(−α). That is what gives materials "memory".

**How accurate is it?** For smooth f with f(0) = 0 the error of the derivative is about 10⁻³ at 400 steps; the closed-form error is shown whenever a formula is known. It cannot handle f that is not a number somewhere (those points are left out), and it always starts at t = 0.

**Is this the same as the Fourier or Laplace fractional derivative?** No. Those are other definitions that agree on special functions. This tool uses the time-domain definitions with lower limit 0.
