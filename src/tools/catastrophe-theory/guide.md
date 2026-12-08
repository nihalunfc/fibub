---
name: Catastrophe theory
num: 3441
shelf: science
code: T1374
section: applied-mathematics
title: "Catastrophe theory: fold, cusp, swallowtail, butterfly and Zeeman's machine (free)"
summary: "See why small smooth changes can cause sudden jumps: Thom's fold, cusp, swallowtail and butterfly with their potentials, equilibria and bifurcation sets, a hysteresis sweep, and Zeeman's elastic-band machine you can drag."
seoTitle: "Catastrophe theory visualiser: cusp, swallowtail, hysteresis"
status: live
ads: false
order: 3441
icon: curve
works: offline
updated: 2026-12-07
related: [chaos-explorer, ode-solver, function-grapher, surface-plotter, equation-atlas, pde-explorer, calculus-of-variations, dynamical-billiards, continuation-solver]
sources:
  - "R. Thom (1972), Stabilite structurelle et morphogenese; T. Poston and I. Stewart (1978), Catastrophe Theory and its Applications (the potentials x^3/3 + ax, x^4/4 + ax^2/2 + bx and so on); E. C. Zeeman (1976), Catastrophe theory, Scientific American 234(4)."
  - "The bifurcation sets are derived from V' = V'' = 0 and checked in tests/eqviz2/catastrophe-theory.mjs: cusp 4a^3 + 27b^2 = 0 (and 8a^3 + 27b^2 = 0 for V = x^4 + ax^2 + bx), swallowtail (b, c) = (-4t^3 - 2at, 3t^4 + at^2), butterfly (c, d) = (-5t^4 - 3at^2 - 2bt, 4t^5 + 2at^3 + bt^2)."
  - "Zeeman's machine is simulated from the exact elastic energy of two bands; the size of the shaded region depends on the anchor and band length you choose."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: curve, label: "Drag" }
  - { icon: check, label: "See the jump" }
  - { icon: target, label: "Break it" }
---

## What it does

Catastrophe theory is the mathematics of sudden change. A system sits at the bottom of a valley of a potential V(x). You turn a control (a temperature, a load, a price) slowly and smoothly, the valley changes shape, and at some moment the valley you are in simply disappears: the system drops to a different one. Nothing jumped in the controls; the jump is in the answer. René Thom showed that for few controls only a handful of shapes can occur, and this tool draws all of the one-variable ones: the fold, the cusp, the swallowtail and the butterfly.

For each you see the potential with its resting places (filled dots are stable minima, open dots unstable maxima), the control space with the curve where two resting places merge (the bifurcation set), and a red marker you can drag. For the cusp there is also the equilibrium surface in 3D. A Sweep button moves one control back and forth with the state following its minimum, so you see hysteresis: the jump up and the jump down happen in different places. Zeeman's catastrophe machine is a real toy you can build from a disc and two rubber bands, and here you can drag its hand and watch the disc jump. For the ordinary equations behind change over time see the [[ode-solver]], and for how small changes become chaos the [[chaos-explorer]].

## How to use it

1. Choose an example. The text under it says what to look for and, for the broken ones, what goes wrong.
2. Drag the red point in the control plane (or use the sliders). The potential above it updates at once.
3. Press Sweep to move the last control up and down. Jumps are logged below the pictures and marked red on the trail.
4. Switch Behaviour to "Noisy" to see the other rule: the system always sits in the deepest minimum, so it jumps at a different place.
5. Download a PNG, or a CSV of the bifurcation curve.

## What each setting does

- **a, b, c, d**: the control parameters of the potential. The fold has one, the cusp two, the swallowtail three and the butterfly four.
- **Control plane**: for the swallowtail and the butterfly the controls are more than two, so the picture is a slice: you choose the other controls with the sliders.
- **Sweep**: moves the last control from one end to the other and back, with the state following its minimum.
- **Behaviour**: "slow and quiet" jumps when the minimum disappears (at the bifurcation set); "noisy" always sits in the deepest minimum (the Maxwell rule).
- **Anchor and band length** (Zeeman's machine): the fixed point's distance and the natural length of the elastic bands, which change the size of the shaded region.

## Worked example

Choose the cusp hysteresis example. With a = −3 the equation x³ − 3x + b = 0 has three roots exactly when 4a³ + 27b² < 0, that is when |b| < 2 (since 4 × (−27) + 27 × 4 = 0). Sweeping b up from −3 the state sits at the right minimum, x about 2, until b = 2, where that minimum merges with the maximum at x = 1 and vanishes: the state jumps from x = 1 to x = −2. Sweeping back down it stays at the left minimum until b = −2 and jumps from x = −1 to x = 2. The loop is 4 wide in b. With the noisy setting the jump is at b = 0, in the middle.

## FAQs

**Why do I see 8a³ in some books and 4a³ here?** The cusp potential x⁴/4 + ax²/2 + bx gives 4a³ + 27b² = 0; the form x⁴ + ax² + bx gives 8a³ + 27b² = 0. They are the same curve with a different scale for a and b.

**What is left out?** The elementary catastrophes with two state variables (the umbilics), which need a 3D potential landscape, and higher ones such as the wigwam. Nothing leaves your browser.

**Is catastrophe theory proven to describe real systems?** The mathematics is exact. Applications to biology and the social sciences were criticised in the 1970s for being applied too freely, so treat the examples as pictures of an idea, not as models of any real system.

**Why does the ball roll away in the fold?** V = x³/3 + ax has no minimum for a > 0. Real systems have higher terms that catch the ball further away; the fold shows only the local piece.
