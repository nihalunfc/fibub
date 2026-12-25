---
name: Functional equations
num: 3352
shelf: science
code: T1329
section: pure-mathematics
title: "Functional equations: Cauchy's equation, half-iterates, Gamma and more (free)"
summary: "Explore equations whose unknown is a whole function: Cauchy's f(x+y) = f(x) + f(y) with its wild non-continuous solutions, half-iterates f(f(x)) = g(x), the Gamma function equation, and self-similar functions like Takagi and Cantor. Runs in your browser."
seoTitle: "Functional equation visualiser, online"
status: live
ads: false
order: 3352
icon: curve
works: offline
updated: 2026-12-07
related: [function-grapher, special-functions, broken-functions, chaos-explorer, series-lab, limit-zoom, recurrence-explorer, fractional-derivatives]
sources:
  - "Cauchy's equation and Hamel bases: Aczel, Lectures on Functional Equations and Their Applications (1966); Kuczma, An Introduction to the Theory of Functional Equations and Inequalities (2009)."
  - "Iterative roots and Koenigs linearisation: Kuczma, Choczewski and Ger, Iterative Functional Equations (1990); Milnor, Dynamics in One Complex Variable, chapter 8."
  - "Bohr-Mollerup theorem for the Gamma function (Artin, The Gamma Function). Takagi function: Allaart and Kawamura (2011), The Takagi function: a survey. Cantor function: standard; checked values T(1/3) = 2/3 and c(1/4) = 1/3."
flow:
  - { icon: search, label: "Pick one" }
  - { icon: sliders, label: "Slide" }
  - { icon: curve, label: "See graph" }
  - { icon: check, label: "Check" }
---

## What it does

A functional equation asks for a function rather than a number. "Find f with f(x + y) = f(x) + f(y)." You probably answered f(x) = cx, and for nice functions that is right. The surprise, and the reason these equations are a research topic, is how much else is allowed when you drop "nice". This tool lets you see both the tame solutions and the wild ones, and tells you which extra condition (continuity, convexity, a fixed point) is doing the work.

It covers Cauchy's additive equation (with an interactive picture of a non-continuous solution), the exponential, power and d'Alembert equations, the Gamma function equation f(x + 1) = x f(x) (with a second solution that is not Gamma), half-iterates f(f(x)) = g(x) for any g you type (the iteration analogue of a half-derivative, built through Koenigs' linearisation and Schröder's equation), and the self-similar Takagi and Cantor functions. For every example it measures how well the equation actually holds. It cannot construct a full Hamel basis (that needs the axiom of choice, so no formula exists), and its half-iterate method works only at hyperbolic fixed points. Compare with ordinary plots in [[function-grapher]], see the Gamma family in [[special-functions]], and meet functions that misbehave in [[broken-functions]].

## How to use it

1. Choose an equation. Examples under "Broken or strange" show where a method fails.
2. Move the sliders. Every example has one or two (slope, base, wiggle, number of terms, the value f(√2)).
3. For half-iterates, type g(x), a guess near the fixed point you want, and the range. The tool finds the fixed point, classifies it, and draws g and g^t for the t on the slider (t = 1/2 is the half-iterate, t = 0 the identity, t = 1 is g).
4. Tap a graph to read values, and read the checks under the graph: they report the largest error in the equation over hundreds of random points.

## What each setting does

- **f(√2):** the wild additive function agrees with f(1) = 1 and f(√2) = c on every number a + b√2 with rational a and b. If c = √2 the points lie on the line y = x. Anything else gives a dense cloud.
- **Largest denominator** controls how many fractions are used for a and b.
- **iterate t:** t = 0.5 gives the half-iterate; negative multipliers or a multiplier of exactly 0 or 1 turn off the method and say why.
- **terms/levels:** how many steps of the Takagi sum or the Cantor construction are drawn.

## Worked example

Take g(x) = x/2 + 1. The fixed point is 2 and the multiplier is ½. The half-iterate is f(x) = 2 + (x − 2)/√2, so f(5) = 2 + 3/√2 = 4.1213203, and applying f twice gives 5/2 + 1 = 3.5, which is g(5). For the logistic map g(x) = 1.5x(1 − x) the fixed point 1/3 has multiplier ½ and the tool finds a half-iterate with f(f(x)) = g(x) to within 10⁻⁶ everywhere in the basin, plus a different one around the repelling point 0.

For Gamma, the function Γ(x)(1 + 0.3 sin 2πx) satisfies f(x + 1) = x f(x) and f(1) = 1, but its logarithm is not convex, which is why Bohr and Mollerup's convexity condition is needed to single out Γ.

## FAQs

**Why can cos x not have a half-iterate?** It is decreasing near its fixed point 0.739, but a continuous one-to-one f makes f∘f increasing. The tool shows the multiplier −0.67 and refuses.

**Are the wild Cauchy solutions real?** Yes, but only in the sense of the axiom of choice: they need a basis of the real numbers over the rationals. The tool draws the part on Q + Q√2, which already has the dense graph and the unboundedness near zero.

**Why does x² have a half-iterate that the tool cannot draw?** It is x^√2, but the fixed point 0 is superattracting (multiplier 0), where Böttcher's equation applies instead of Schröder's.

**Is the Takagi function really never differentiable?** Yes. It is continuous everywhere and has no derivative at any point; its largest value is 2/3 at x = 1/3.
