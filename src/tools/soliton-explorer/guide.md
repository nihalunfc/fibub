---
name: Soliton explorer
num: 3437
shelf: science
code: T1370
section: applied-mathematics
title: "Soliton explorer: KdV, nonlinear Schrödinger and sine-Gordon solitons colliding (free)"
summary: "Watch exact solitons collide and keep their shape (KdV, bright and dark nonlinear Schrödinger, sine-Gordon kinks and breathers), or type any start and see it break into solitons, with mass and energy tracked as it runs."
seoTitle: "Soliton simulator: KdV, NLS and sine-Gordon online"
status: live
ads: false
order: 3437
icon: wave
works: offline
updated: 2026-12-07
related: [pde-explorer, ode-solver, fourier-visualiser, numerical-methods, special-functions, equation-atlas, drum-modes, numerical-integrators]
sources:
  - "KdV u_t + 6uu_x + u_xxx = 0: soliton u = (c/2) sech²(√c (x − ct)/2) with speed c = 2 × height; two-soliton formula of Hirota, u = 2 ∂²ₓ ln f; Zabusky and Kruskal (1965), Gardner, Greene, Kruskal and Miura (1967)."
  - "Nonlinear Schrödinger i ψ_t + ψ_xx/2 ± |ψ|²ψ = 0: bright sech soliton and dark tanh soliton (Zakharov and Shabat 1972); 2 sech(x) is a two-soliton breather."
  - "Sine-Gordon u_tt − u_xx + sin u = 0: kink 4 arctan e^{γ(x − vt)} with energy 8γ, kink–antikink collision and breather with energy 16√(1 − ω²) (Perring and Skyrme 1962)."
  - "Methods: pseudo-spectral integrating-factor Runge–Kutta (KdV), Strang split-step Fourier (NLS), leapfrog finite differences (sine-Gordon). Checked in tests/eqviz2/soliton-explorer.mjs against the exact solutions."
flow:
  - { icon: sliders, label: "Pick" }
  - { icon: wave, label: "Watch" }
  - { icon: check, label: "Check" }
  - { icon: target, label: "Break it" }
---

## What it does

A soliton is a lump of wave that keeps its shape while it travels and comes through collisions unchanged, except for a small shift in position. It happens when two opposite effects balance exactly: dispersion spreads a wave out, and a nonlinear term squeezes it together. Solitons describe water waves in a canal (KdV), pulses of light in an optical fibre (nonlinear Schrödinger, NLS) and twists in a chain of coupled pendulums or in a long Josephson junction (sine-Gordon).

This tool runs all three families. Each example starts with an exact solution and runs the numerical solver beside it, so you can see the exact curve (dashed) and the solver's curve agree. You can also type your own start shape and watch it break up. The KdV start also shows how many solitons it will make and how tall they will be, found before the run from the bound states of the Schrödinger equation with your hump as the potential. A space-time picture shows each soliton as a straight stripe, and collisions as the place where stripes bend and jump. A conserved-totals graph shows mass and energy staying put. It handles one space dimension, periodic boxes (or fixed ends for sine-Gordon) and a limited run time before a wave wraps round the box. For the general methods, see [[pde-explorer]] and [[numerical-methods]], and for the ideas behind the wave shapes try [[fourier-visualiser]].

## How to use it

1. Choose an example, or pick an equation and a start.
2. Press Pause to freeze, Restart to run again, and use Speed for slower or faster.
3. Tap or hover over a picture to read a value.
4. Set the sliders for speed, height, phase and so on.
5. Type your own start shape and watch what it becomes. Read the Numbers box to see the conserved totals, the heights, speeds, and the predicted solitons.
6. Download a PNG of the pictures or a CSV of the field.

## What each setting does

- **KdV c or k₁, k₂**: soliton speeds. The height is half the speed, so the speed is always twice the height. The collision of two solitons shifts the tall one forward by (2/k₁) ln((k₁+k₂)/(k₁−k₂)) and the short one back by (2/k₂) ln((k₁+k₂)/(k₁−k₂)).
- **NLS η and v**: height and speed of a bright soliton; its width is 1/η. Pulses with larger height are narrower.
- **NLS phase** between two pulses: 0 makes them attract and swing round each other, π makes them repel.
- **A sech(x)**: a start pulse of height A. It holds about A solitons: at A = 2 exactly two, which breathe with period π/2.
- **Dark soliton speed v**: a dip of depth 1 − v² on a flat background; v = 0 gives a black soliton (zero in the middle).
- **Sine-Gordon v, ω**: kink speed (the speed of light is 1) and breather frequency.

## Worked example

Choose "KdV: a 6 sech²(x) hump splits into two solitons". The tool finds two bound states before it starts, κ = 2 and κ = 1, so two solitons of heights 2κ² = 8 and 2 and speeds 16 and 4. After the run the peaks sit at those heights (the test checks 7.9 to 8.1 and 1.9 to 2.1 on a coarse grid), and the tall one has pulled out ahead of the short one at four times the speed. Another quick one: two KdV solitons with k₁ = 1.5 and k₂ = 1 move at 2.25 and 1, have heights 1.125 and 0.5, total mass 2(k₁ + k₂) = 5 and are shifted by +2.146 and −3.219 by the collision.

## Open it with a start from a link

`?eq=3*exp(-x^2/8)` in the address opens the KdV equation with that start hump. The text goes only through the same safe formula reader as typing, and is cut at 500 characters.

## FAQs

**What can it not do?** One space dimension only, and periodic boxes of length 60 (sine-Gordon has fixed ends). Runs stop before a fast wave would wrap round and meet itself, because the exact solutions are for an infinite line. There are no damping or forcing terms.

**Why does a step or a bump on nothing not make solitons?** Solitons need the right balance. A step down has no bound state (KdV), a bump on nothing in the defocusing NLS just spreads out, and part of a general hump always turns into a spreading tail of small waves.

**How is the speed of 2 × height checked?** The solver carries a single soliton for several time units and its position matches the exact moving formula to about one part in a million.

**Is anything sent anywhere?** No. Everything is computed in your browser.
