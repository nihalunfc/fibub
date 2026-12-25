---
name: Recurrence explorer
num: 3351
shelf: science
code: T1328
section: pure-mathematics
title: "Recurrence explorer: closed forms, characteristic roots and 2D maps (free)"
summary: "Type a linear recurrence and get its exact terms, characteristic roots, closed form (Binet's formula and its repeated-root versions), generating function and long-run growth. Also draws chaotic 2D maps and the Arnold cat map. Runs in your browser."
seoTitle: "Recurrence relation solver and explorer, online"
status: live
ads: false
order: 3351
icon: sigma
works: offline
updated: 2026-12-07
related: [sequence-explorer, number-patterns, series-lab, chaos-explorer, complex-plotter, number-theory-toolkit, functional-equations, exotic-algebra]
sources:
  - "Linear recurrences, characteristic equation, closed forms with repeated roots and generating functions: Graham, Knuth and Patashnik, Concrete Mathematics, chapter 7; Flajolet and Sedgewick, Analytic Combinatorics, chapter 4."
  - "Pisano periods (OEIS A001175) and cat map periods (Dyson and Falk 1992, Period of a discrete cat mapping; OEIS A004146): checked in the tests, for example pi(10) = 60 and the 101 by 101 cat map returning after 25 steps."
  - "Standard map: Chirikov (1979); Henon map: Henon (1976); Tinkerbell and gingerbread man maps as in Sprott, Strange Attractors."
flow:
  - { icon: pencil, label: "Type rule" }
  - { icon: curve, label: "See terms" }
  - { icon: sigma, label: "Closed form" }
  - { icon: download, label: "PNG" }
---

## What it does

A recurrence defines each number from the ones before it. Fibonacci is the famous one, but the same idea runs everything from loan balances to the digits of π in some algorithms to chaos in a pendulum. The question is always the same: can you jump straight to the thousandth term, and what does the sequence do in the long run? For linear recurrences the answer comes from the roots of one polynomial, and this tool shows that machinery at work.

In **Linear recurrence** mode you type the rule a(n) = c1·a(n−1) + c2·a(n−2) + … (plus an optional constant), the starting values, and see: the exact integer terms (to any size, using big integers), the characteristic equation and its roots drawn in the complex plane, the closed form (Binet's formula for Fibonacci, with extra n·rⁿ terms for repeated roots and cosines for complex roots), the generating function, the radius of convergence, the limit of a(n+1)/a(n), and the period of the remainders after dividing by m. **2D map** mode iterates typed pairs of formulas such as the standard map and the Hénon map, from one starting point or a whole grid. **Cat map picture** shuffles a picture by Arnold's cat map and shows it coming back after exactly the period of that picture size. It does not solve non-linear one-variable recurrences with a closed form (most have none), or recurrences with n-dependent coefficients. For the step before this, try [[sequence-explorer]]; for what happens when a rule is iterated on a single number, see [[chaos-explorer]]; and [[number-patterns]] has spirals and number tricks.

## How to use it

1. Pick an example or type your own: coefficients c1, c2, … separated by commas, then the starting values a(0), a(1), …. You need as many starting values as coefficients.
2. Slide "Terms to show". Tick "Log scale" to see growth as a straight line.
3. Read the facts under the graphs: roots, long-run behaviour, closed form, generating function. Tap the graph to see one term next to the closed-form value.
4. For 2D maps, type the next x and next y as formulas of x and y; any other letter becomes a parameter box. "Wrap round the edges" makes the box a torus.

## Rounding the closed form

The closed form is a sum of powers of roots that are usually irrational, so a computer evaluates it with a tiny error: for a(n) = a(n−1) + a(n−3) starting 1, 1, 1 the closed form gives 58424.99999999994 at n = 30, where the exact term is 58425. When every coefficient and starting value you typed is a whole number, every term is a whole number, so the table and the tap read-out show the closed-form value **rounded to the nearest whole number** (and say so). It rounds only when the closed form is within 1e-6 of that whole number, so a closed form that has really drifted is shown as it is. In code, `closedForm(...).at(n)` is the raw floating value and `.atRounded(n)` the rounded one (`.integer` says whether rounding applies). Where numbers are not whole, nothing is rounded. For very large n use the exact column: beyond about 2⁵³ no floating closed form can be exact.

## What each setting does

- **Constant added each step** handles rules like Tower of Hanoi, a(n) = 2a(n−1) + 1. The tool differences the equation once, which turns it into a homogeneous one of one order higher.
- **Remainder after dividing by m** finds how long the last digits take to repeat (the Pisano period for Fibonacci).
- **Starting points** (2D maps): a grid shows the whole phase portrait, one point shows a single orbit coloured from dark (early) to bright (late).
- **Picture size N** in cat map mode changes the period, which jumps around unpredictably with N.

## Worked example

Fibonacci, a(n) = a(n−1) + a(n−2) with a(0) = 0, a(1) = 1. The characteristic equation is x² − x − 1 = 0 with roots φ = 1.618034 and ψ = −0.618034, and the closed form is (φⁿ − ψⁿ)/√5. At n = 30 both the iteration and the formula give 832040. The ratio a(31)/a(30) = 1346269/832040 = 1.6180339887, matching φ. The generating function is x/(1 − x − x²), which converges for |x| < 0.618. Divided by 10, the last digit repeats every 60 terms. And the exact 100th term is 354224848179261915075.

For the cat map with N = 101 the tool reports period 25, and after 25 steps the picture is pixel-for-pixel the original; N = 100 takes 150 steps.

## FAQs

**What if the roots are repeated?** Then the pure sum of rootⁿ cannot fit your starting values. The tool adds terms n·rⁿ, n²·rⁿ. For a(n) = 2a(n−1) − a(n−2) with starts 1 and 3 you get a(n) = 1 + 2n.

**Why does my decaying solution blow up?** Run Fibonacci forward from 1 and 1/φ: the exact answer shrinks like φ⁻ⁿ, but rounding errors contain a speck of the growing solution, so the computed numbers explode after about 40 steps. Example "Decaying Fibonacci" shows this against the exact curve.

**Why is the cat map orbit of 1/3 wandering?** The exact orbit has period 4, but a computer cannot store 1/3, and the chaos multiplies the error by 2.618 each step.

**Is the closed form reliable?** The tool checks it against the first 14 iterated terms and warns if roots are so close that fitting fails.
