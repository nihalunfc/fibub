---
name: Orthogonal polynomials
num: 3626
shelf: science
code: T1502
section: applied-mathematics
title: "Orthogonal polynomials: plot Legendre, Chebyshev, Hermite, Laguerre and Jacobi with Gauss quadrature (free)"
summary: "Plot Legendre, Chebyshev, Hermite, Laguerre and Jacobi polynomials with their zeros, build orthogonal polynomials for a weight you type, and compare Gaussian quadrature, Chebyshev nodes and equal spacing, including where each fails."
seoTitle: "Orthogonal polynomials and Gauss quadrature tool"
status: live
ads: false
order: 3626
icon: sigma
works: offline
updated: 2026-12-08
related: [special-functions, numerical-integrators, function-grapher, series-lab, equation-atlas]
sources:
  - "Three-term recurrences, Rodrigues formulas, norms and zeros as in the NIST Digital Library of Mathematical Functions, chapter 18 (dlmf.nist.gov/18) and Abramowitz and Stegun, chapter 22."
  - "Gaussian quadrature by the Golub-Welsch method (Golub and Welsch, Mathematics of Computation 23, 1969); orthogonal polynomials for a typed weight by the Stieltjes procedure (Gautschi, Orthogonal Polynomials: Computation and Approximation, 2004)."
  - "Checked in tests/eqviz2/orthogonal-polynomials.mjs: closed forms, zeros of P3, T4, H3 and L2, the 5-point Gauss-Legendre node 0.9061798459, exactness up to degree 2n-1, and the Runge errors 1.9156 (n = 10) and 59.82 (n = 20) for equally spaced nodes."
flow:
  - { icon: search, label: "Pick family" }
  - { icon: sliders, label: "Set degree" }
  - { icon: curve, label: "See zeros" }
  - { icon: check, label: "Test rule" }
---

## What it does

Two functions are orthogonal when the integral of their product (times a fixed weight) is zero, which is the function version of two perpendicular arrows. Sets of polynomials with that property, one for each degree, are among the most useful tools in applied mathematics: Legendre polynomials for spheres and potentials, Chebyshev polynomials for the best approximations, Hermite for the quantum oscillator, Laguerre for the hydrogen atom, and Jacobi polynomials as the family that contains several of these. This tool plots them, marks their zeros, builds new ones for any weight you type, and puts them to work in numerical integration.

It has four views. **Polynomials** shows Legendre, Chebyshev T and U, Hermite, Laguerre and Jacobi with their recurrence, Rodrigues formula, exact coefficients and the zeros of the next degree (they interlace). **Quadrature** gives the Gauss rule, exact up to degree 2n − 1. **Gram–Schmidt** builds orthogonal polynomials from a weight and an interval. **Chebyshev nodes** compares interpolation at equally spaced points and at Chebyshev points. Related tools: [[special-functions]] for the same families as functions with plots of Bessel and Gamma, [[numerical-integrators]] for time-stepping rather than integrating over an interval, and [[series-lab]] for series expansions.

## How to use it

1. Pick an example, or choose a view with the four buttons.
2. In **Polynomials**, choose the family and degree. Tick "Show every degree" to see 0 to n at once; the ringed dots are the zeros of degree n, and the ticks at the foot of the graph are the zeros of degree n + 1.
3. In **Quadrature**, choose the family and the number of points, and type f(x). The result is compared with a very high-point reference. The graph shows the error on x⁰, x¹, x², … so you can see the rule stop being exact after degree 2n − 1.
4. In **Gram–Schmidt**, type a positive weight w(x), an interval and the highest degree. You get the recurrence coefficients and a Gauss rule for that weight, and a graph that compares two ways to orthogonalise.
5. In **Chebyshev nodes**, type f(x) on [−1, 1] and pick the degree.

## What each setting does

- **Degree n**: the polynomial degree, or the number of points of a Gauss rule, or the number of interpolation nodes minus one.
- **α and β**: the two shape numbers of the Jacobi family (both above −1). α = β = 0 is Legendre.
- **f(x)**: the function to integrate or interpolate. Use x, pi and the usual functions.
- **Weight w(x) and interval**: the inner product for Gram–Schmidt. The weight must be positive.

## Worked example

Integrate eˣ over [−1, 1] with a 3-point Gauss–Legendre rule. The nodes are 0 and ±√(3/5) with weights 8/9 and 5/9. The sum is 2.35034, against the exact e − 1/e = 2.35040: four digits from three function values. The same rule gives the exact answer for every polynomial up to degree 5. For Runge's function 1/(1 + 25x²) at degree 12, equally spaced nodes have a largest error of 3.66, but Chebyshev nodes have 0.069.

## When it breaks

The examples marked BROKEN show three failures. Gram–Schmidt on the powers 1, x, x², … loses all orthogonality by degree 12 on [0, 1], because the powers become nearly parallel and each subtraction cancels almost every digit; the three-term recurrence does not. A Gauss rule applied to |x| or to a jump is not exponentially accurate: its error falls only like 1/n² or 1/n, because the "exact up to degree 2n − 1" promise covers polynomials only. And equally spaced interpolation at degree 20 overshoots by about 60 for a function that never exceeds 1 (the Runge phenomenon).

## FAQs

**What does "orthogonal" mean for polynomials?** The integral of pₘ(x) pₙ(x) w(x) over the interval is zero when m ≠ n.

**Why are the zeros of Gauss rules the nodes?** The n nodes and n weights give 2n free numbers, which is just enough to be exact for 2n numbers' worth of polynomial: degrees 0 to 2n − 1.

**Is this the same as a Fourier series?** In spirit yes: a smooth function can be written as a sum of these polynomials, one at a time, because of orthogonality.

**Which normalisation is used?** The standard one: Pₙ(1) = 1, Tₙ(1) = 1, Hₙ with leading coefficient 2ⁿ (physicists' Hermite), Lₙ(0) = 1.
