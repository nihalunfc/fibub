---
name: Calculus of variations
num: 3436
shelf: science
code: T1369
section: applied-mathematics
title: "Calculus of variations: Euler–Lagrange, brachistochrone, catenary and soap films (free)"
summary: "Type a Lagrangian L(x, y, y′) and see its stationary curve, then race the brachistochrone, hang a catenary, break a soap film at the Goldschmidt limit and drag a trial curve to watch the action change."
seoTitle: "Euler-Lagrange solver and calculus of variations tool"
status: live
ads: false
order: 3436
icon: curve
works: offline
updated: 2026-12-07
related: [ode-solver, function-grapher, numerical-methods, pde-explorer, slope-field, equation-atlas, derivative-slope, minimal-surfaces, dynamical-billiards, lagrange-multipliers]
sources:
  - "Euler–Lagrange equation d/dx(∂L/∂y′) − ∂L/∂y = 0; Legendre condition L_pp > 0 for a minimum (any calculus of variations text, e.g. Gelfand and Fomin, Calculus of Variations, 1963)."
  - "Brachistochrone: Johann Bernoulli (1696). The cycloid x = a(θ − sin θ), y = a(1 − cos θ) takes time θ√(a/g); to its lowest point that is π√(a/g)."
  - "Catenary y = a cosh(x/a) and the minimal surface of revolution (catenoid): c cosh(h/c) = r. Goldschmidt (1831): no catenoid exists above h/r = 0.6627 (rings 1.3255 r apart), and the two flat discs have less area than the catenoid above h/r = 0.5277."
  - "Isoperimetric problem (Dido): of all curves of given length over a wall the circular arc encloses the most area."
  - "Checked in tests/eqviz2/calculus-of-variations.mjs against the closed forms above."
flow:
  - { icon: pencil, label: "Type L" }
  - { icon: curve, label: "See curve" }
  - { icon: sliders, label: "Wiggle it" }
  - { icon: check, label: "Check" }
---

## What it does

The calculus of variations finds the curve that makes an integral as small (or as large, or just stationary) as possible. The integral is called the action, S = ∫ L(x, y, y′) dx, and the shortest path, the quickest slide, the shape of a hanging chain, the light path in glass and the motion of a planet are all answers to this kind of question. The Euler–Lagrange equation d/dx(∂L/∂y′) − ∂L/∂y = 0 turns the question into a differential equation.

This tool covers five kinds of problem. **Euler–Lagrange** lets you type any Lagrangian in x, y and p (p means y′), fix the two end points and see the stationary curve, found two ways that check each other: Newton's method on the discretised action, and shooting on the Euler–Lagrange equation with a Runge–Kutta solver. **Brachistochrone race** drops beads down a straight chute, a cycloid, a circular arc, a sideways parabola and a curve you bend yourself. **Hanging chain** compares a catenary with a parabola and an arc of the same length. **Soap film** shows the two catenoids between two rings and what happens at the Goldschmidt limit. **Fixed perimeter** shows why a circular arc encloses the most area. Geodesics on a sphere and a cone are ready-made Lagrangians in the first mode. It does not do problems with several unknown functions, constraints typed in by hand, or surfaces in 3D. To practise the equations a solution has to satisfy, try the [[ode-solver]], and to see the ideas in space as well as time, see [[pde-explorer]] and [[function-grapher]].

## How to use it

1. Pick an example, or choose a problem type.
2. In **Euler–Lagrange**, type L using x, y and p, set the end x values and the end heights y(a) and y(b), and read the curve, the action and the checks.
3. Drag the orange dot (or use the wiggle slider) to add ε times a sine wiggle to the stationary curve. The action changes by almost nothing at first (zero slope) and then goes up for a minimum or down for a maximum. The small picture below shows the action against ε.
4. In the **race**, change how far across and down the bead goes and press Race!
5. Download a PNG, or the curve as CSV.

## What each setting does

- **L(x, y, p)**: the integrand. sqrt(1+p^2) is length; (p^2-y^2)/2 is a spring; y*sqrt(1+p^2) is the area of a surface of revolution; sqrt((1+p^2)/y) is the slide time with y measured down.
- **Start and end x, y(a), y(b)**: the two end points the curve must pass through.
- **Grid**: the number of pieces in the discretised curve. More pieces mean a smaller error (about four times smaller each time the grid doubles).
- **Wiggle size ε and shape**: how big the trial wiggle is and whether it has one, two or three humps.
- **Bend** (race): pushes your own curve below or above the straight line.
- **h/r** (soap film): half the ring gap divided by the ring radius.
- **Rope length ÷ wall length** (fixed perimeter): how much rope there is.

## Worked example

Let a bead slide 1.5 m across and 1 m down. The straight chute takes sqrt(2(1.5² + 1²)/(9.80665 × 1)) = 0.8141 s. The cycloid through the same two points has a = 0.5007 m, θ = 3.0688 and takes θ√(a/g) = 0.6934 s, which is 17% quicker even though the path is longer. In the soap film mode, choose h/r = 0.45: the stable catenoid has waist radius 0.8828 and area 5.4475, less than the 6.2832 of two flat discs, so a real film holds. At h/r = 0.7 there is no catenoid at all: that is the Goldschmidt jump, at h/r = 0.6627.

## Open it with a Lagrangian from a link

`?eq=sqrt(1+p^2)` in the address fills the L box and solves it. The text goes only through the same safe formula reader as typing, and is cut at 500 characters. [[equation-atlas]] adds such links.

## FAQs

**What can it not do?** Problems with a free end, several unknown functions, higher derivatives, constraints you type yourself (apart from the built-in chain and rope), or sharp corners. A curve with a corner (like the two flat discs) is not found by the Euler–Lagrange equation, and the tool says so.

**Why does it sometimes say no stationary curve was found?** Either there is none (for L = (p² − y²)/2 between 0 and π the equation y″ = −y cannot reach a height of 1: that is a conjugate point), or L is linear in p so the equation does not fix a curve (L = y′), or Newton's method started too far away.

**How does it know if the curve is a minimum?** The Legendre test: L_pp > 0 all along the curve means a local minimum candidate, L_pp < 0 a maximum. The wiggle picture confirms it: a minimum makes the action go up either way.

**Is anything sent anywhere?** No. Everything is computed in your browser.
