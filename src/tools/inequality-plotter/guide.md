---
name: Inequality plotter
num: 3305
shelf: science
code: T1286
section: pure-mathematics
title: "Inequality plotter: shade the region where inequalities in x and y hold (free)"
summary: "Type one or more inequalities such as x² + y² < 9, y > sin x or |x| + |y| ≤ 2 and see the region shaded, with dashed strict boundaries, exact corner points, a sliding linear-programming objective line, and interval answers on a number line."
status: live
ads: false
order: 3305
icon: curve
works: offline
updated: 2026-12-06
related: [function-grapher, lp-solver, symbolic-algebra, slope-field, limit-zoom, inequality-shader, broken-functions, equation-atlas, signed-distance-fields]
sources:
  - "Standard methods: half-plane clipping of a convex polygon for linear systems, marching squares for curved boundaries, and sign analysis with bisection for inequalities in one variable. The drawings are fibub's own."
  - "Checked in tests/sci.mjs: the factory example x + y ≤ 4, 2x + y ≤ 6, x, y ≥ 0 has corners (0,0), (3,0), (2,2), (0,4), area 7 and best value 3x + 2y = 10 at (2, 2); x² − 3x + 2 < 0 gives (1, 2); (x − 1)/(x + 2) ≥ 0 gives (−∞, −2) ∪ [1, ∞); x² < 2 gives (−√2, √2)."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: curve, label: "Shade" }
  - { icon: target, label: "Corners" }
  - { icon: check, label: "Test" }
---

## What it does

This tool shades the part of the plane where your inequalities are true. Type one inequality per line, using <, ≤, > or ≥, for example `x^2 + y^2 < 9`, `y > sin(x)` or `abs(x) + abs(y) <= 2`. The boundary is drawn solid when the end is included (≤ or ≥) and dashed when it is not (< or >). Choose **All hold** for the overlap (intersection), **Any holds** for the union, or **Each one** to see every inequality in its own colour.

When every inequality is a straight line the tool also finds the corner points of the region exactly (as fractions where possible), the area, and tells you plainly if the region is empty or goes on forever. Then you can set a linear-programming objective such as 3x + 2y, slide its dashed line, and watch it leave the region at the best corner. For inequalities in x alone, switch to the **Number line**: you get the solution in interval notation and a sign chart. Other letters such as a, b or k automatically get sliders. For checking a curve first use the [[function-grapher]]; for larger linear programmes use the [[lp-solver]].

## How to use it

1. Pick an example or type your own inequalities, one per line. A chain such as `1 < x <= 3` is fine.
2. Choose the plane or the number line (the tool switches by itself when no y is used).
3. Drag to move, pinch or scroll to zoom, and press **Fit the view** to centre on the corners.
4. Tap anywhere to test a point: you see which inequalities it meets and by what margin.
5. Download a PNG or an SVG of the picture.

## What each setting does

- **All hold**: only points that satisfy every line are shaded (the feasible region).
- **Any holds**: points that satisfy at least one line are shaded.
- **Each one**: every inequality gets its own colour; where they overlap the colour is darker.
- **Sliders**: any letter other than x and y is a parameter; move it and the region changes live.
- **Objective and Maximise or Minimise**: the quantity to push as far as possible. The dashed black line is where it equals the value on the slider.

## Worked example

The factory example: x + y ≤ 4, 2x + y ≤ 6, x ≥ 0, y ≥ 0. The corners are (0, 0), (3, 0), (2, 2) and (0, 4), and the area is 7. For 3x + 2y the values at the corners are 0, 9, 10 and 8, so the maximum is 10 at (2, 2): the objective line leaves the region there. On the number line, (x − 1)/(x + 2) ≥ 0 gives (−∞, −2) ∪ [1, ∞): x = 1 makes the fraction 0, so it is included, but x = −2 divides by zero, so it never is.

The "broken" examples show what can go wrong. Two lines can contradict each other (empty region). A region can run off to infinity, and then no maximum exists. And with the strict inequalities x + y < 1, x > 0, y > 0, the sum x + y gets as close to 1 as you like but never reaches it: 1 is a supremum that is not attained.

## FAQs

**Why is a boundary dashed?** Because the inequality is strict (< or >): points exactly on the boundary do not satisfy it, so the boundary itself is not part of the region.

**Does it find the corners of curved regions?** No. Exact corners are only for systems where every inequality is a straight line. For curved regions the picture and a test of any point are the tools to use.

**Can it miss a tiny region?** For curved regions the plot is sampled, so a region smaller than a pixel (such as the single point of x² + y² ≤ 0) may not show. The linear case and the number line are exact. Interval answers search from −1000 to 1000.

**Is my data sent anywhere?** No. Everything runs in your browser.
