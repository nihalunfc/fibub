---
name: Chebyshev solver
num: 3907
shelf: science
code: T1507
section: applied-mathematics
title: "Chebyshev solver: roots, integrals, boundary-value problems and eigenvalues online"
summary: "Type a function and get its Chebyshev approximation to machine precision with roots, extrema, integral and norms, or solve a linear or nonlinear boundary-value problem and Sturm-Liouville eigenvalues, with the coefficient decay shown."
seoTitle: "Chebyshev solver: Chebfun-style approximation and BVPs"
seoDescription: "Free Chebyshev solver: adaptive interpolation, roots, extrema, integrals, linear and nonlinear boundary-value and eigenvalue problems, in your browser."
status: live
ads: true
order: 3907
icon: curve
works: offline
updated: 2026-12-08
related: [numerical-methods, ode-solver, special-functions, schrodinger-solver, matrix-console]
sources:
  - "Trefethen, L. N. (2013), Approximation Theory and Approximation Practice, SIAM (adaptive interpolation, coefficient chopping, Clenshaw-Curtis integration). Boyd, J. P. (2014), Solving Transcendental Equations, SIAM (colleague matrix, interval subdivision). Trefethen, L. N. (2000), Spectral Methods in MATLAB, SIAM (differentiation matrices and collocation)."
  - "Checks against scipy: the 16 zeros of J0 on [0, 50] (scipy.special.jn_zeros), integrals by scipy.integrate.quad, the Airy boundary-value problem against the exact scipy.special.airy combination, Mathieu characteristic values a_n(5) and b_n(5) from scipy.special.mathieu_a and mathieu_b, and the harmonic oscillator levels n + 1/2."
flow:
  - { icon: pencil, label: "Type f" }
  - { icon: sliders, label: "Choose task" }
  - { icon: curve, label: "See result" }
  - { icon: copy, label: "Copy" }
---

## What it does

This is the job people open Chebfun for. Type a function on an interval and the tool samples it at Chebyshev points, doubling the number until the Chebyshev coefficients fall to rounding level, so you get a polynomial that matches the function to about 15 digits. From that one polynomial it gives the roots (by the colleague matrix), the maxima and minima, the integral, the derivative, and the L1, L2 and maximum norms. The coefficient plot shows how fast the series converges and tells you honestly when it does not (a kink or a singularity).

The same machinery solves differential equations. Type a second-order equation such as u'' + x u = sin(x), choose Dirichlet, Neumann or Robin ends, and the tool solves it by Chebyshev collocation, doubling the grid until the solution is resolved. A nonlinear equation is solved by Newton's method. For eigenvalue problems (Schrödinger, Mathieu, vibrating strings with a weight) it returns the lowest eigenvalues and normalised eigenfunctions, and compares with an exact formula if you give one. Next, check an ODE by time stepping in the [[ode-solver]], look at a wave function in the [[schrodinger-solver]], or study root-finding methods in [[numerical-methods]].

## How to use it

1. Pick an example, or choose a task: approximate a function, boundary-value problem, or eigenvalues.
2. Type the formula in x. Functions: sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, exp, ln (log is the natural log too), sqrt, abs, erf, gamma, J0, J1, Y0, Y1, besselj(n,x), Ai, Bi, and the constants pi and e.
3. For equations write the unknown as u, its derivatives as u' and u''. Everything on the left of "=" minus everything on the right is the residual. Without "=" the right side is 0.
4. Read the result, the plots and the table, then copy it, download the CSV or save a figure.

## What each setting does

- **Interval a, b**: the function is approximated on this interval only. It must be finite and the function smooth on it.
- **Exact integral, exact solution, exact eigenvalues**: optional. The tool shows the difference from your value.
- **Dirichlet, Neumann, Robin**: u = γ, u' = γ, or α u + β u' = γ at an end. First-order equations use the left end only.
- **Starting guess**: used only by nonlinear equations. Bratu-type problems have two solutions; the guess picks one.
- **Weight w(x)**: eigenproblems solve L u = λ w u. Leave it empty for w = 1.
- **Convergence flags (eigenvalues)**: every eigenvalue is also computed on a grid about 1.5 times as large. The table shows the change and says "yes" when the two agree to 10⁻⁹ (relative to 1 + |λ|), or "NOT converged" when they do not, which happens for the upper eigenvalues of rough problems (a kinked or very narrow weight or potential) where the grid is capped at 201 points. Trust only the flagged-yes values, or ask for fewer eigenvalues.

## The method

An adaptive interpolant on n + 1 Chebyshev points converges geometrically for analytic functions. Coefficients come from a discrete cosine transform. Roots are the eigenvalues of the colleague matrix, on pieces of degree at most 48, then polished by Newton steps. For BVPs the equation is written at each Chebyshev point using the spectral differentiation matrix, with the boundary rows replaced by the boundary conditions. For eigenproblems the boundary values are eliminated, the interior matrix goes through a shifted QR algorithm, and eigenfunctions come from inverse iteration.

## A worked example

Bessel's J0 on [0, 50] needs degree 56. It has 16 roots: 2.4048255577, 5.5200781103, 8.6537279129, … , 49.4826098974, matching scipy.special.jn_zeros to 4 × 10⁻¹⁴. The equation u'' = x u with u(−10) = 1 and u(2) = 0 is solved with 65 points and agrees with the exact Airy combination to 2 × 10⁻¹². The oscillator −u''/2 + x²u/2 = E u on [−10, 10] gives 0.5, 1.5, 2.5, … to 10⁻¹³. For Mathieu's equation −u'' + 10 cos(2x) u = a u with Neumann ends on [0, π] the first value is −5.80004602085, equal to a₀(5) from scipy.

## Limits

- Chebfun also handles piecewise functions, splitting at breakpoints, and systems of equations, periodic problems (Fourier), PDEs and operator algebra. Here one smooth function, one equation, at most second order.
- Collocation matrices get ill-conditioned for very fine grids; the grid stops at 513 points for BVPs and 201 for eigenproblems. Chebfun's ultraspherical method avoids this.
- Eigenvalues far up the spectrum are not resolved; only the lowest few are reported, and each one carries a converged or NOT converged flag.
- Roots of functions with tails below about 10⁻¹³ of the maximum are not reported.

## FAQs

**Why does it say "not resolved"?** The coefficients did not decay. The function probably has a kink, a jump or a singularity inside the interval, or oscillates too fast. Split the interval at the problem point.

**Can I use periodic boundary conditions?** Not yet. Use Neumann or Dirichlet ends, or the Fourier-based tools.

**How accurate is the integral?** For smooth functions near 10⁻¹⁵ relative. It is exact for the polynomial that was fitted, and the fit error is shown.

**Does my data leave the page?** No. Everything is computed in this tab.
