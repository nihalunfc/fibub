---
name: Monte Carlo integration
num: 4210
shelf: science
code: T1910
section: applied-mathematics
title: "Monte Carlo integration: estimate integrals from random points"
seoTitle: "Monte Carlo integration calculator: free online tool"
summary: "Estimate an integral in 1, 2 or 3 dimensions from random points, then compare plain, hit-or-miss, stratified, antithetic, control variate, importance and quasi-random sampling, with error bars and the ball in 20 dimensions."
status: live
ads: false
order: 4210
icon: sliders
works: offline
updated: 2026-12-08
related: [pi-estimators, numerical-integrators, distribution-explorer, central-limit, riemann-sums, pseudorandom-numbers]
sources:
  - "Standard error of a sample mean and the 1/sqrt(N) rate: Owen, A. B. (2013), Monte Carlo theory, methods and examples (statweb.stanford.edu/~owen/mc)."
  - "Sobol sequence direction numbers: Joe, S. and Kuo, F. Y. (2008), Constructing Sobol sequences with better two-dimensional projections, SIAM J. Sci. Comput. 30, 2635-2654. Halton: Halton, J. H. (1960), Numerische Mathematik 2, 84-90."
  - "Tanh-sinh quadrature for the reference value: Takahasi, H. and Mori, M. (1974), Double exponential formulas for numerical integration, Publ. RIMS Kyoto Univ. 9, 721-741. Volume of the unit ball: V(d) = pi^(d/2) / Gamma(d/2 + 1)."
  - "Checked in tests/eqviz2/monte-carlo-integration.mjs: Halton and Sobol first values and the (0,4,2)-net property, V(2), V(3), V(5) and V(20), tanh-sinh values for sin, exp(-x^2), 1/sqrt(x) and x^-0.9, error slopes of -1/2 (plain) against about -1 (Sobol), 95% coverage of the error bar for a smooth integrand and its failure for x^-0.9, and the ball grid counts worked by hand. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Type f" }
  - { icon: chart, label: "Sample" }
  - { icon: curve, label: "Compare" }
  - { icon: check, label: "Check bar" }
---

## What it does

**Monte Carlo integration** finds the area or volume under a function by sampling: pick N random points in the box, average f there, and multiply by the size of the box. The answer comes with an honest error bar of about σ/√N, where σ is the spread of f. Halving the error costs four times the points, in any number of dimensions, which is why the method is used for problems a grid cannot touch.

Type f(x), f(x, y) or f(x, y, z) and a box, and the page estimates the integral seven ways at once: plain sampling, hit-or-miss (throw darts under the curve), stratified (one patch at a time so nothing is missed), antithetic (each point paired with its mirror image), a control variate (subtract a similar function whose integral you know), importance sampling (draw more points where f is large), and the quasi-random Halton and Sobol point sets. Every row shows the estimate, its standard error, the error against a reference, and how many times fewer points the method needs than plain sampling. You also see one run settle, the error against N on log-log axes, the points themselves, and the volume of the unit ball in 1 to 20 dimensions. Compare with grid rules in [[numerical-integrators]], see the same idea estimate π in [[pi-estimators]], and see why the ± shrinks like 1/√N in [[central-limit]].

## How to use it

1. Pick an example, or type your own f and box. Dimensions can be 1, 2 or 3. Use x, y and z.
2. Choose N (the number of points) and a seed. The same seed always gives the same picture.
3. Read the table. "95% bar holds truth" says whether this run's bar caught the reference.
4. Open "Control variate and importance density" to type a control h with its known integral, or a density g(x) for importance sampling in one dimension.
5. Press "Check the error bar" to repeat plain sampling 300 times and count how often the bar was right.

## What each method does

- **Plain**: V times the average of f at random points.
- **Hit-or-miss**: points are thrown under a ceiling taken from a scan; the fraction under the curve times the area of the ceiling is the answer. It needs f to be bounded.
- **Stratified**: the box is cut into cells, each with at least two points, so the points cannot clump.
- **Antithetic**: pairs a point with its reflection through the centre. Great when f is monotone, useless when f is symmetric.
- **Control variate**: the fit of h to f removes variance. The page fits the weight β from the same samples.
- **Importance**: samples come from your density g, each weighted by f/g. If g looks like f the variance vanishes; if g is thinner-tailed than f it explodes.
- **Halton and Sobol**: points spread more evenly than random ones. Each uses 8 randomly shifted copies so a standard error exists. Their error falls close to 1/N on smooth functions, not 1/√N, but the advantage fades as dimensions grow and with jumps in f.

## Worked example

Take the default, ∫ sin x dx on [0, π], whose true value is 2. With 10,000 points and seed 1, plain sampling gives 2.00649 ± 0.00964. The control variate x(π−x) (integral π³/6) gives 1.99989 ± 0.00054, about 315 times fewer points needed. A shifted Sobol set lands within 5 × 10⁻⁸. Switch to "Volume of the unit ball" in 3-D: the exact value is 4π/3 = 4.18879.

Then the last card: the unit ball in d dimensions has volume π^(d/2)/Γ(d/2+1), which is 0.0258 at d = 20. A grid with a million points has only one point per axis there, so it is useless. Throwing 100,000 random points into the cube gives 0 hits (the ball is 1 part in 40 million of the cube) so it reports 0. Importance sampling with a bell-shaped density puts the points where the ball is and gets it right to a few percent. Monte Carlo's rate does not depend on the dimension, but plain hit-or-miss still needs help.

## When it breaks

- **∫₀¹ 1/√x dx = 2** has infinite variance (the integral of 1/x diverges). Averages jump when a sample lands near 0, and the error bar is not trustworthy.
- **x^−0.9** is worse: the true value is 10, but most runs come out low until one huge sample appears. "Check the error bar" shows the 95% bar holding the truth far less than 95% of the time.
- **1/x** has no finite integral. The estimate creeps up like ln N and the tool says so.
- **A bad importance density** such as e^(−5x) for f = e^(−x/2) on [0, 10] gives a result several times worse than plain sampling.

## FAQs

**Is the random generator really random?** It is a seeded pseudo-random generator, which is what you want: the same seed reproduces the run exactly.

**Why is the reference sometimes only a few digits?** In 1-D it is a tanh-sinh rule good to about 12 digits. In 2-D and 3-D it is a midpoint grid, accurate to a few digits at best; type the true value if you know it.

**When should I use quasi-random points?** For smooth integrands in modest dimensions. For functions with jumps or in very high dimensions, plain Monte Carlo with a good variance-reduction trick is often as good.

**Does anything leave my device?** No. Everything runs in the page and works offline.
