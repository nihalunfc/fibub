---
name: Broken functions
num: 3300
shelf: science
code: T1281
section: pure-mathematics
title: "Broken functions: a live gallery of the strange and broken in maths (free)"
summary: "Zoom into holes, jumps, poles, sin(1/x), the Weierstrass function, the Cantor staircase, a space-filling curve, blow-up, non-unique solutions, limits that do not exist and floating-point failures. Then type your own f(x) and let the scanner mark the trouble."
status: live
ads: false
order: 3300
icon: curve
works: offline
updated: 2026-12-06
related: [limit-zoom, function-grapher, fractal-explorer, ode-solver, riemann-sums, series-lab, complex-plotter, pde-explorer, equation-atlas, functional-equations]
sources:
  - "Standard textbook examples: Weierstrass (1872), Takagi (1903), Dirichlet (1829), Thomae (1875), Cantor (1883), Hilbert (1891), the blow-up of y' = y² and the non-uniqueness of y' = √|y|, indeterminate limits in two variables, and IEEE 754 double-precision rounding. The drawings are fibub's own."
  - "Checked in tests/sci.mjs against known values: Γ(1/2) = √π, Γ(5) = 24, Γ(−1.5) = 2.3632718, c(1/3) = 1/2 for the Cantor function, T(1/3) = 2/3 for the Takagi curve, 11 Thomae dots up to denominator 5, and (1 − cos x)/x² = 0 exactly at x = 1e−8 in double precision."
flow:
  - { icon: curve, label: "Pick" }
  - { icon: search, label: "Zoom" }
  - { icon: check, label: "Why" }
  - { icon: target, label: "Scan" }
---

## What it does

Most of school maths is smooth, but real maths and real software are full of places where a function stops behaving. This gallery shows 18 of them live. Each has a picture you can zoom and drag, a plain-English note on **what breaks**, **why it happens** and **why it matters**, and a link to the fibub tool that goes further.

The gallery covers a removable hole (sin x / x), a jump, a pole (1/x, 1/x², tan x), the oscillating discontinuity sin(1/x), x·sin(1/x) (continuous but with no tangent at 0), x²·sin(1/x) (differentiable, but its derivative is not continuous), the Weierstrass function (continuous everywhere and differentiable nowhere), the Takagi curve, the Dirichlet function, Thomae's popcorn function, the Cantor staircase, a Hilbert space-filling curve, finite-time blow-up of y′ = y², the many solutions of y′ = √|y|, limits in two variables that depend on the path (0/0, 0⁰, ∞ − ∞), floating-point breakdown, and the poles of the gamma function. At the end there is a sandbox: type f(x) and the tool scans for holes, jumps, poles, regions with no real value and wild oscillation. To zoom into a function yourself try [[limit-zoom]] and [[function-grapher]]; for self-similar curves see [[fractal-explorer]].

## How to use it

1. Pick an entry from the Gallery list, or step with the arrows.
2. Drag to move, pinch or scroll to zoom, or press **Zoom ×10 at the trouble spot** again and again. On the Weierstrass function the roughness never goes away.
3. Tap the picture to read a value. Use the sliders and boxes under the picture (the entry's own settings).
4. Read the three short notes under the picture, then follow the link to explore further.
5. In the sandbox, type a formula such as `(x^2-1)/(x-1)` and read "What the scan found in this window".

## What each setting does

- **Fill the hole**: defines f(0) = 1 for sin(x)/x so the graph becomes continuous.
- **a and b** (Weierstrass): a controls how fast the waves shrink, b how fast they speed up. When a·b is below 1 the function turns smooth; above 1 + 3π/2 (about 5.71) it is the classical nowhere-differentiable case.
- **Level** (Hilbert): how many times the square has been cut into four. The path length doubles each level.
- **Start value y₀** (blow-up): the solution of y′ = y² exists only until t = 1/y₀.
- **c** (non-uniqueness): the moment the solution leaves zero. Every c gives a valid solution of the same problem.
- **Extra path** (limits): the slope m of one more straight path to the origin. The table shows the value along each path.
- **Demo** (floating point): switch between (1 − cos x)/x² and (1 + 1/n)ⁿ. Orange is the direct formula, blue the stable one.

## Worked example

Open "Floating-point breakdown". The true limit of (1 − cos x)/x² as x → 0 is 1/2. In double-precision arithmetic the direct formula gives 0.49999999696 at x = 1e−4, 0.50004445 at 1e−6, 0.49960036 at 1e−7, and exactly 0 at 1e−8, because cos(1e−8) rounds to 1 and 1 − 1 = 0. The stable form 2 sin²(x/2)/x² gives 0.5 at every one of these (the page tests this). Nothing is wrong with the formula; the subtraction cancels the digits that mattered.

Another quick one: in the sandbox type `1/(x^2-4)`. The scan marks two poles, at x = −2 and x = 2.

## FAQs

**Are these pictures exact?** They are drawn by computer, so they are honest to the pixel but not infinitely deep. The Dirichlet function cannot be drawn truthfully at all (the page says so), and the Hilbert curve is shown one level at a time. The Weierstrass and Takagi drawings add more terms as you zoom in, until double precision runs out at around 10¹³ times zoom.

**Why does the sandbox sometimes miss something?** It samples the window, probes round numbers and refines suspicious spots, so a feature much narrower than the window can slip through. Zoom in and it appears. It also cannot tell a rounding artefact from a true feature in every case.

**Is anything sent anywhere?** No. Everything is computed in your browser and works offline.
