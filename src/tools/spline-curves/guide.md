---
name: Spline curves
num: 3443
shelf: science
code: T1376
section: applied-mathematics
title: "Spline curves: Bézier, B-spline, NURBS and Catmull–Rom (free)"
summary: "Drag control points and watch Bézier curves (with the de Casteljau steps), B-splines, NURBS (an exact circle), Catmull–Rom and cubic interpolating splines, plus the Runge phenomenon, with SVG download."
status: live
ads: false
order: 3443
icon: curve
works: offline
updated: 2026-12-07
related: [function-grapher, numerical-methods, ode-solver, series-lab, special-functions, equation-atlas, numerical-integrators, calculus-of-variations, roulette-curves, mechanism-linkages, intrinsic-curves]
sources:
  - "de Boor, A Practical Guide to Splines (Springer, 1978); Piegl and Tiller, The NURBS Book (2nd ed., Springer, 1997): Cox–de Boor recursion, the 9-point rational quadratic circle, knot multiplicity and continuity."
  - "Barry and Goldman (1988) and Yuksel, Schaefer and Keyser (2011), Parameterization and applications of Catmull–Rom curves: uniform, centripetal and chordal Catmull–Rom splines."
  - "Runge (1901); Trefethen, Approximation Theory and Approximation Practice (SIAM, 2013): the Runge function 1/(1+25x²), Chebyshev nodes and the Lebesgue constant."
  - "Checked in tests/eqviz2/spline-curves.mjs: de Casteljau equals the Bernstein form; the NURBS circle has radius exact to 1e-13; partition of unity; clamped and not-a-knot splines reproduce a cubic exactly; equally spaced interpolation error of 1.9156 at n = 10 and about 59 at n = 20; Chebyshev error falls like 1.22 to the minus n."
flow:
  - { icon: pointer, label: "Drag" }
  - { icon: curve, label: "Curve" }
  - { icon: check, label: "Compare" }
  - { icon: download, label: "SVG" }
---

## What it does

Splines are the curves behind fonts, vector drawings, animation paths and CAD. This tool lets you drag control points and see five families side by side: a single Bézier curve (with the de Casteljau construction shown step by step), B-splines of any degree from 1 to 6, NURBS (B-splines with weights, which can make an exact circle), Catmull–Rom curves that pass through your points, and a cubic interpolating spline, the shape a bent ruler takes.

A second panel shows why people prefer splines to one big polynomial: draw a polynomial through equally spaced points on 1/(1 + 25x²) and it wiggles wildly (the Runge phenomenon), while a cubic spline or Chebyshev points behave. Ten curve examples and six interpolation examples include "Broken" ones: a repeated knot that makes a corner, uniform Catmull–Rom looping, a negative NURBS weight, Runge's example, and |x|. Everything runs on your device. For graphs of functions use the [[function-grapher]]; for the error theory see [[numerical-methods]].

## How to use it

1. Pick an example, or choose a curve type and drag the points. Tap **Add a point** for more.
2. For a Bézier curve, drag the t slider or press Play to see the de Casteljau lines collapse to a point.
3. For B-splines and NURBS choose the degree and the knots; for NURBS tap a point and change its weight.
4. For Catmull–Rom and interpolating splines choose uniform, centripetal or chordal spacing.
5. Download the picture as SVG or PNG, or copy the path text to paste into a drawing program.
6. In the lower panel type any f(x) on [−1, 1], pick the number of points and the node spacing, and watch the errors.

## What each setting does

- **Degree p**: how smooth each piece is. A degree-p B-spline is C^(p−1) smooth where its knots are single.
- **Knots**: clamped means the curve touches the first and last point; uniform leaves the ends floating; a repeated knot of multiplicity m cuts smoothness to C^(p−m), so m = p makes a corner at a control point.
- **Weight** (NURBS): larger pulls the curve toward that point. All weights equal gives an ordinary B-spline.
- **Parametrisation** (Catmull–Rom): uniform ignores distances, chordal uses them fully, centripetal (α = 0.5) is the safe middle that avoids loops and cusps.
- **Chebyshev nodes**: points at x = cos of equal angles, bunched at the ends. They make polynomial interpolation converge for smooth functions.

## Worked example

The NURBS circle example uses nine control points on a square of half-side 100 with weights 1 and √2/2 = 0.7071 alternating, degree 2 and the knot vector 0, 0, 0, ¼, ¼, ½, ½, ¾, ¾, 1, 1, 1. The page reports the distance from the centre as 100 to 100: the curve is exactly round to about 13 digits (the test checks this). With all weights 1 the same points give a rounded square whose distance from the centre ranges from 100 to 106. For the Runge function with equally spaced points the largest error is 1.9156 at degree 10 and about 59 at degree 20 (the test checks both); with Chebyshev points it falls to about 3·10⁻⁴ by degree 40.

## FAQs

**What can it not do?** It draws planar curves, not surfaces, and does not fit splines to data with noise (smoothing splines) or edit knots by hand.

**Why can a polynomial be bad but a spline fine?** A spline only uses nearby points for each piece, so a bad value at one end cannot make the middle wiggle. A single polynomial of high degree feels every point everywhere.

**Why are NURBS used in CAD?** They represent circles, ellipses and other conics exactly, as well as free-form shapes, in one format.

**Is anything sent anywhere?** No. All the maths runs in your browser.
