---
name: Series lab
num: 3299
shelf: science
code: T1280
section: pure-mathematics
title: "Series lab: convergence tests, partial sums, Taylor series and divergent series explained (free)"
summary: "Type a series and see its partial sums, term sizes, which convergence tests apply and why, and a sum with an error estimate. Also Taylor polynomials with the radius of convergence, and divergent series such as 1+2+3+... = -1/12 explained honestly."
seoTitle: "Series convergence calculator and Taylor series plotter"
status: live
ads: false
order: 3299
icon: sigma
works: offline
updated: 2026-12-06
related: [sequence-explorer, limit-zoom, riemann-sums, fourier-visualiser, function-grapher, complex-plotter, special-functions, broken-functions, equation-atlas, equation-finder, pade-approximants, pi-estimators]
sources:
  - "The convergence tests (nth-term, ratio, root, comparison with p-series, integral, alternating series) are standard calculus results (any analysis textbook; DLMF section 1.9). They are applied numerically by evaluating terms at large n, so a verdict is strong evidence, not a formal proof."
  - "Taylor coefficients are computed with the Cauchy integral formula on a circle in the complex plane; the radius of convergence is the distance to the nearest singularity (Cauchy-Hadamard theorem)."
  - "Cesaro and Abel summation, and the value zeta(-1) = -1/12, are as in Hardy, Divergent Series (1949) and DLMF 25.2."
flow:
  - { icon: pencil, label: "Type aₙ" }
  - { icon: chart, label: "Partial sums" }
  - { icon: check, label: "Tests" }
  - { icon: target, label: "Sum" }
---

## What it does

A series adds up infinitely many terms. Whether the total settles on a number is a question with many standard tests, and choosing the right one is half the skill. Series lab lets you type a term aₙ and see everything at once: the partial sums S_N plotted as N grows, the size of the terms on a log scale, a list of the usual tests (nth-term, ratio, root, comparison with a p-series, integral, alternating) each with a plain sentence about why it does or does not apply, and, when the series converges, an estimate of the sum with an error size.

There are three tabs. **Series** is the main one. **Power series** takes a function, builds its Taylor polynomial about a centre, shows the radius of convergence, and explains it through the singularities of the function in the complex plane: 1/(1 + x²) is perfectly smooth on the real line, yet its series stops working at |x| = 1 because of poles at ±i. **Broken series** treats divergent series such as 1 − 1 + 1 − …, 1 + 2 + 3 + … and the harmonic series, and shows what Cesàro and Abel summation do with them, and what "1 + 2 + 3 + … = −1/12" really means. The Fourier version of series misbehaving, the Gibbs overshoot, lives in [[fourier-visualiser]]; for the sequences themselves see [[sequence-explorer]], and [[limit-zoom]] zooms in on limits.

## How to use it

1. Pick an example or type aₙ with n as the variable: 1/n^2, (-1)^n/n, n!/(2n)!, sin(n)/n^2. Set the start value of n.
2. Read the verdict at the top, then each test's reasoning below it. A test marked "does not apply" says why (for example the signs alternate, so comparison tests are out).
3. Look at the partial sums chart: a converging series flattens towards the dashed line. The log chart shows whether terms shrink steadily.
4. Switch to Power series to type f(x) and a centre, and slide the degree up to watch the polynomial hug f inside the radius and fly away outside it.

## What each setting does

- **Start at n**: the first index of the sum (0 or 1 usually, or 2 for terms like 1/(n ln n)).
- **Terms drawn**: how many terms appear in the charts (the estimate uses many more).
- **Degree N** (power series): the highest power in the Taylor polynomial. **Check at x** compares the polynomial with f at one point and tells you whether that point lies inside the disc of convergence.
- **Also show degree N/2**: a second polynomial for comparison.

## Worked example

Take aₙ = 1/n² from n = 1. The ratio test is inconclusive (the ratio tends to 1), but comparison with a p-series finds p = 2 > 1 and the integral test agrees, so the series converges absolutely. The tool estimates the sum as 1.64493…, and recognises it as π²/6 = 1.6449340668. Change it to 1/n: the same tests now find p = 1 and the integral grows by the same amount every decade, so the harmonic series diverges. Try (−1)^(n+1)/n next: the alternating series test says it converges (to ln 2 ≈ 0.6931), but the size test shows it does not converge absolutely, so the tool calls it conditionally convergent.

## FAQs

**Is the verdict a proof?** No. The tests are run numerically, by evaluating terms at large n. They are right for the ordinary series people meet in courses, and the reasoning shows what is being checked, but a term that behaves very differently at n = 10¹⁵ could fool them. Where the tests cannot decide, the tool says so and makes no claim.

**Is it true that 1 + 2 + 3 + … = −1/12?** Not as an ordinary sum: the partial sums go to infinity. The number −1/12 is the value of the continued zeta function ζ(−1), and also the finite leftover in the expansion Σ n e^(−nε) = 1/ε² − 1/12 + … as the smoothing ε goes to 0. The Broken series tab shows both pictures and explains where physicists use it (the Casimir effect) and why it is not ordinary addition.

**What functions can the power series tab take?** Anything built from + − * / ^, exp, log, sin, cos, tan, sqrt, atan and so on in x. It works by evaluating f in the complex plane, so it finds that √x has no series about 0 and that ln(1 + x) has radius 1. A zero and a pole very close together can fool the singularity finder. Nothing leaves your browser.
