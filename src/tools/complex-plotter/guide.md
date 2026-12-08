---
name: Complex plotter
num: 3295
shelf: science
code: T1276
section: pure-mathematics
title: "Complex plotter: colour any complex function f(z), find its zeros and poles, see conformal maps (free)"
summary: "Type any complex function of z and see it as a colour picture: hue is the angle, brightness is the size. Zeros and poles are found and counted, branch cuts and essential singularities show up as breaks, and a conformal view shows how a grid is bent. Runs in your browser."
seoTitle: "Complex function plotter: domain colouring online"
status: live
ads: false
order: 3295
icon: wave
works: offline
updated: 2026-12-07
related: [function-grapher, fractal-explorer, fourier-visualiser, poincare-disk, symbolic-algebra, special-functions, series-lab, broken-functions, equation-atlas, transform-visualiser, riemann-surfaces, conformal-maps, random-polynomials, gaussian-integers, eulers-formula]
sources:
  - "Domain colouring: Farris, Wegert (Visual Complex Functions) and Needham (Visual Complex Analysis) describe the same method. The pictures are fibub's own."
  - "Gamma and zeta use the Lanczos approximation and the Euler-Maclaurin formula (DLMF sections 5 and 25); checked against published values, for example Gamma(1/2) = sqrt(pi) and zeta(1/2) = -1.4603545088."
  - "Zeros and poles come from the argument principle (DLMF 1.10 and standard complex analysis texts)."
flow:
  - { icon: pencil, label: "Type f(z)" }
  - { icon: wave, label: "See colours" }
  - { icon: target, label: "Find zeros" }
  - { icon: download, label: "PNG" }
---

## What it does

A complex function sends each point z = x + iy of the plane to another point w = f(z). A graph would need four dimensions, so this tool uses colour instead. Every pixel is a value of z; its colour says what f(z) is. The **hue** is the angle (argument) of f(z): red means f(z) is a positive real number, then yellow, green, cyan, blue and magenta as the angle turns round. The **brightness** says how big |f(z)| is: black where f is zero, white where it is infinite. This picture is called domain colouring, and it shows at a glance where a function has zeros (every colour meets in a dark point), poles (every colour meets in a bright point, with the colours running the other way) and how fast it grows.

You can type nearly anything: z^2, sin(z), exp(1/z), gamma(z), zeta(z), sqrt(z), log(z), conj(z) and sums, products and quotients of them. Three views are included: **phase colours** (with optional modulus rings and phase lines), **modulus relief** (a colour-blind safe map of log |f|, shaded like a landscape) and a **conformal map** that shows a grid in the z-plane next to the picture it turns into. Several examples are deliberately "broken": a branch cut, an essential singularity, a function that is not complex-differentiable and a series used outside the circle where it converges. Try them to see what failure looks like. For real-valued graphs use [[function-grapher]], and for the Gamma and zeta functions on the real line see [[special-functions]].

## How to use it

1. Type a formula in z, or pick an example. The picture appears at once. Any other single letter (a, n, k) becomes a slider.
2. Drag to move, pinch or scroll to zoom, or use + and −. Tap or click the picture to read z, f(z), |f| and the angle.
3. Open the table under the picture for every zero and pole in view, with its order (a zero of order 2 is a place where f touches 0 like z squared).
4. Switch views with the three buttons. Download a PNG when you like what you see.

## What each setting does

- **Modulus rings** darken the colours in steps each time |f| doubles, so you can read growth and see that |f| is constant on a ring.
- **Phase lines** draw a dark line each time the angle passes a multiple of 30 degrees, so the colours become a map of the angle.
- **Mark zeros and poles** puts a white circle on each zero and a cross on each pole, with the order written beside it when it is more than 1, and a white diamond on an essential singularity.
- **Grid** in the conformal view chooses squares (lines of constant x and y) or circles and rays.
- **Fit w-plane** zooms the right-hand picture to show the whole image.

## Worked example

Take f(z) = (z² − 1)/(z² + 1). It has zeros where z² = 1, so at z = 1 and z = −1, and poles where z² = −1, at z = i and z = −i. Tap near z = 2 and the tool reads f ≈ 0.6 (3/5), with an angle of 0, so the colour is red. Walk once round a zero and the colours go through the whole wheel once in one direction; round a pole they go once round the other way. That winding count is exactly how the tool finds and labels the points.

## Open it with a formula from a link
`?eq=` in the address fills the formula box: `?eq=(z^2-1)/(z^2%2B1)` opens with that function drawn. Only the text of w = f(z) is taken, and it goes through the same safe parser as typing; it is cut at 500 characters. [[function-grapher]] writes such links with its Copy link button and [[equation-atlas]] adds them to its Open button.

## FAQs

**What are the broken examples for?** They show what a function looks like when something goes wrong. exp(1/z) has an essential singularity at 0: near it the function takes almost every value infinitely often, so the colours wrap without end. sqrt(z) and log(z) have branch cuts: no single-valued version exists round 0, so the principal value jumps across the negative real axis. conj(z) is not complex-differentiable, so the colours run backwards.

**Why does a series fail outside a circle?** The geometric series 1 + z + z² + … equals 1/(1 − z) only for |z| < 1. The partial-sum example has a slider n: inside the circle the colours match 1/(1 − z), outside they explode.

**What can it not do?** It draws functions of one complex variable that you can write with the listed operators and functions. It cannot plot multivalued functions as surfaces (it shows the principal value only), solve equations symbolically, or handle functions of two complex variables. Zeros and poles that sit very close together can cancel in the count; zoom in to separate them. Very heavy functions such as zeta draw coarsely first and sharpen after a moment.

**Is anything sent anywhere?** No. Everything is worked out in your browser and works offline once the page has loaded.
