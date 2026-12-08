---
name: Padé summation and continuation
num: 4513
shelf: science
code: T2213
section: applied-mathematics
title: "Borel-Padé summation, Thiele interpolation and N-point Padé continuation of Matsubara data"
summary: "Sum divergent series with Borel-Padé (Euler series, the anharmonic oscillator), compare partial sums and direct Padé, interpolate with Thiele continued fractions, and continue Matsubara Green's functions to real frequencies with the N-point Padé method."
seoTitle: "Borel-Padé summation and Matsubara Padé continuation"
seoDescription: "Free Borel-Padé resummation of divergent series, Thiele continued-fraction interpolation and Vidberg-Serene N-point Padé analytic continuation."
status: live
ads: true
order: 4513
icon: sigma
works: offline
updated: 2026-12-08
related: [pade-approximants, series-lab, continued-fractions, special-functions, complex-plotter]
sources:
  - "Bender, C. M. and Wu, T. T. (1969), Anharmonic oscillator, Physical Review 184, 1231: the factorial growth of the perturbation series. The coefficients here come from their recursion and are checked against Rayleigh-Schrödinger perturbation theory and exact diagonalisation done separately with numpy and scipy."
  - "Borel and Borel-Padé summation: Bender, C. M. and Orszag, S. A., Advanced Mathematical Methods for Scientists and Engineers (Springer, 1999), chapter 8; Baker, G. A. and Graves-Morris, P., Padé Approximants (Cambridge, 2nd edition, 1996)."
  - "N-point Padé continuation: Vidberg, H. J. and Serene, J. W. (1977), Solving the Eliashberg equations by means of N-point Padé approximants, Journal of Low Temperature Physics 29, 179."
  - "Thiele interpolation by inverse differences: Press, W. H. et al., Numerical Recipes (3rd edition, 2007), section 3.4 on rational function interpolation, and Milne-Thomson, The Calculus of Finite Differences (1933)."
flow:
  - { icon: pencil, label: "Pick series" }
  - { icon: sigma, label: "Borel-Padé" }
  - { icon: chart, label: "Compare" }
  - { icon: wave, label: "Continue" }
---

## What it does

Many series in physics do not converge at all. Perturbation theory for the anharmonic oscillator, for quantum field theory and for the Stark effect gives coefficients that grow like n!, so adding more terms makes things worse. This tool does the everyday summation and continuation jobs people open Mathematica's PadeApproximant or the mpmath library for: it sums such series with **Borel-Padé** (and Borel-Leroy) resummation, shows how partial sums, direct Padé and Borel-Padé compare order by order, builds a **Thiele continued fraction** through tabulated points, and continues a Green's function from imaginary **Matsubara frequencies** to the real axis with the **N-point Padé** method of Vidberg and Serene. It is not affiliated with any package.

The Padé table, poles, zeros and Froissart doublets of an ordinary function are in the [[pade-approximants]] tool; to see how a power series converges start with the [[series-lab]], and for the plain continued fractions of numbers use [[continued-fractions]].

## How to use it

1. **Series.** Pick the Euler series, the anharmonic oscillator at weak or strong coupling, ln(1 + x) outside its radius, or type your own coefficients. Set x (or the coupling g), the number of terms N and the Borel-Leroy parameter b. The table updates as you type.
2. **Read the table.** Each row is one method with its value and its error against the exact answer when one is known. The first plot shows the error against N for all three methods; the second shows where the poles of the Borel transform's Padé sit.
3. **Thiele.** Paste x and y pairs (or pick tan x or the Runge function) and read the interpolant at any x, next to the polynomial through the same points.
4. **Matsubara.** Pick model data (poles, a semicircle, with or without noise) or paste your own ωₙ, Re G, Im G. Set β, how many points to use, and the broadening η. The plot shows the Padé spectral function and, for models, the exact one.
5. Download CSV or PNG under each card; Copy result copies the summation table as text.

## What each setting does

- **x or g**: the point where the series is summed (for the oscillator, the coupling in H = p²/2 + x²/2 + g x⁴).
- **Terms used N**: how many coefficients go in. Padé uses the near-diagonal [L/M] with L + M = N.
- **Borel-Leroy b**: divides cₙ by Γ(n + b + 1) instead of n!; b = 0 is plain Borel. Changing b is a quick check of how stable the answer is.
- **β, N, noise, η**: inverse temperature, number of Matsubara points used, relative noise added to model data, and the small distance above the real axis where G is read.

## Method

**Borel-Padé.** For f(x) = Σ cₙ xⁿ define the Borel-Leroy transform B(t) = Σ cₙ tⁿ / Γ(n + b + 1). It has a finite radius of convergence even when the series has none. Its [L/M] Padé continues B along the positive axis, and the sum is f(x) = ∫₀^∞ e^−s s^b B(xs) ds, done with adaptive Gauss-Kronrod quadrature. If a pole of the Padé lands on the integration path, the series is not Borel summable there and the tool says so.

**Anharmonic oscillator.** The coefficients come from the Bender-Wu recursion: write ψ = e^(−x²/2) Σ gⁿ φₙ(x) with even polynomials φₙ, solve order by order, and read Eₙ from the x² coefficient of φₙ. The exact energy comes from diagonalising H in 120 even oscillator states of a frequency scaled to g.

**Thiele.** Inverse differences ρₖ give f(x) = a₀ + (x − x₀)/(a₁ + (x − x₁)/(a₂ + …)), a rational function through all points.

**N-point Padé.** From values uᵢ at zᵢ = iωᵢ, the recursion gₚ(z) = (gₚ₋₁(zₚ₋₁) − gₚ₋₁(z)) / ((z − zₚ₋₁) gₚ₋₁(z)) gives coefficients aₚ = gₚ(zₚ), and the continued fraction is evaluated with the usual three-term recursion. A(ω) = −Im G(ω + iη)/π.

## Worked example

Euler series with x = 0.5 and N = 20 (the default). The exact Borel sum ∫ e^−t/(1 + t/2) dt is 0.722657233776 (scipy quad gives the same). Adding all 21 terms gives about 2.1 × 10¹², optimal truncation (stop before the smallest term) gives 1, the direct [10/10] Padé gives 0.72265785, and Borel-Padé gives 0.722657233778, right to 12 digits, because the Borel transform 1/(1 + t) is itself a [0/1] rational function.

For the anharmonic oscillator at g = 1 the series starts 1/2 + 3/4 g − 21/8 g² + 333/16 g³; diagonalising H gives E₀ = 0.803770651234, and Borel-Padé [15/15] gives 0.803770570, an error of 8 × 10⁻⁸ (the same [15/15] value as a 60-digit mpmath calculation), while the direct Padé is off by 4 × 10⁻⁴.

## Limits

- Fixed precision. The built-in series are computed and their Padé systems solved in double-double arithmetic (about 32 digits) in a rescaled variable, which reproduces 60-digit mpmath values up to about [20/20]; typed coefficients are plain doubles, and Borel-Padé is very sensitive to their last digits. Mathematica and mpmath work in arbitrary precision, which [25/25] at strong coupling and N-point Padé of noisy data need; the tool warns when the system is badly conditioned or A(ω) goes negative.
- No conformal mapping, order-dependent mapping, Hermite-Padé or multipoint Padé tables; strong-coupling sums converge slowly.
- The Matsubara continuation is the plain Vidberg-Serene fraction: no maximum entropy, no stochastic or Nevanlinna continuation.

## FAQs

**Why not just use more terms of the series?** For a factorial series each extra term is bigger than the last once n is larger than about 1/x. The best you can do is stop before the smallest term, which leaves an error about the size of that term.

**When does Borel-Padé fail?** When the Borel transform has a singularity on the positive real axis (non-alternating factorial series, renormalons). The sum is then ambiguous by an amount like e^(−1/x), and the tool flags it.

**Why does the N-point Padé look worse with noise?** The continued fraction fits every data point exactly, noise included, so it can create spurious poles near the real axis. Use fewer points or less noisy data.

**What is the Borel-Leroy b for?** It reshapes the transform so its singularities are milder; if the answer barely changes with b it is trustworthy.
