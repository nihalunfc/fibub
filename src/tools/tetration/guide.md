---
name: Power towers
num: 3614
shelf: science
code: T1390
section: pure-mathematics
title: "Power towers: tetration, x to the x to the x forever, with Lambert W, period 2 and the complex fractal (free)"
summary: "Stack x^x^x^... and watch it climb, settle or blow up: the exact limit from Lambert's W function, the range e^-e to e^(1/e), the period-2 split below it, cobweb diagrams, real heights, and the complex escape picture of z to c^z."
seoTitle: "Power tower and tetration calculator, online"
seoDescription: "Tetration visualiser: see x^x^x^... converge, split into period 2 or blow up, with the exact Lambert W limit, cobweb diagram, real heights and the c^z fractal."
status: live
ads: false
order: 3614
icon: sigma
works: offline
updated: 2026-12-07
related: [function-grapher, fractal-explorer, chaos-explorer, complex-plotter, sequence-explorer, recurrence-explorer]
sources:
  - "Convergence range e^-e <= x <= e^(1/e) and the limit -W(-ln x)/ln x: Euler (1778) and Eisenstein (1844); see also Knoebel, Exponentials reiterated, American Mathematical Monthly 88 (1981), and the NIST Digital Library of Mathematical Functions, section 4.13 (Lambert W)."
  - "Real heights: the linear and quadratic approximations on the unit interval are the standard textbook choices (Wikipedia, Tetration); Kneser's analytic solution (1949) is mentioned, not drawn."
  - "Everything is computed in your browser in ordinary double precision. Lambert W is solved by Halley's method; the picture of z to c^z starts every orbit at z = 1."
flow:
  - { icon: pencil, label: "Pick x" }
  - { icon: curve, label: "Watch tower" }
  - { icon: sliders, label: "Change view" }
  - { icon: check, label: "Read limit" }
---

## What it does

A power tower is the number x raised to itself again and again: x, then x^x, then x^(x^x), and so on. Mathematicians call the height-n tower the tetration ⁿx, the next step after addition, multiplication and powers. Type an x and the tool builds the tower, draws every height, and tells you whether it settles, swings between two values, or runs away.

The surprise is where it settles. The infinite tower only converges for x between e^-e = 0.0660 and e^(1/e) = 1.4447. Inside that range the limit is exactly -W(-ln x) / ln x, where W is Lambert's function, and the tool checks it by computing x raised to the limit and getting the limit back. Above 1.4447 the tower grows past every bound; below 0.0660 it never settles but alternates between two fixed values, the first step of the road to chaos. Compare with [[chaos-explorer]] for the full period-doubling story, [[fractal-explorer]] for other escape-time pictures, and [[complex-plotter]] for functions of a complex number.

## How to use it

1. Choose an example, or type x (or move the slider). The facts line gives the verdict and the exact numbers.
2. Set the height n: how many powers to stack in the picture.
3. **Tower** shows the value at each height, with the limit as a dashed line. Tap or slide over the graph to read a height.
4. **Cobweb** draws the curve y = x^t against the line y = t. A path that spirals into the crossing is a converging tower.
5. **Real heights** asks what half a power could mean, and shows two different answers.
6. **Complex c^z** colours the plane of complex c by how fast the tower of c escapes. Tap to pick a c.
7. Download a PNG or the heights as CSV, or copy the result text.

## What each setting does

- **x**: the base. Positive numbers only for the real tower; negative bases leave the real numbers after a few heights, and the tool says so.
- **Height n**: how many levels of the tower to compute and draw (up to 2000).
- **Multiplier**: ln(x) times the limit. Each step shrinks the distance to the limit by about this factor; at +1 (x = e^(1/e)) or -1 (x = e^-e) the pull disappears and convergence crawls.
- **Linear and quadratic rule**: two ways to fill in heights between whole numbers on the stretch from -1 to 0 (the rest follows from ⁿ⁺¹x = x^(ⁿx)).

## Worked example

Take x = √2 = 1.41421356. The tower runs 1.4142, 1.6325, 1.7608, 1.8409, 1.8927, and so on, never passing 2. The formula gives -W(-ln √2)/ln √2 = 2, because W(-ln 2 / 2) = -ln 2. Check: √2^2 = 2. The multiplier is ln 2 = 0.693, so each step closes about 31% of the gap. Now try x = 0.5: the tower spirals in to 0.641186, and with x = 0.05 it jumps between 0.137 and 0.663 forever.

## FAQs

**Why does the tower stop at 1.4447?** At e^(1/e) the curve y = x^t just touches the line y = t. Beyond it the curve lies above the line everywhere, so there is no fixed point and the tower must grow.

**Why do values below 0.066 split in two?** The fixed point still exists, but it becomes unstable (multiplier below -1), so the tower flips between two values either side of it.

**What is the tower of height 1/2?** There is no single answer. The linear rule gives √x, the quadratic rule gives something close but different, and Kneser's analytic version is a third. All obey ⁿ⁺¹x = x^(ⁿx).

**What can it not do?** It stays in ordinary double precision, so enormous towers show as infinity, and it does not draw Kneser's real tetration or heights that are complex.
