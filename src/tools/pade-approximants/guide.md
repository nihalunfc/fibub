---
name: Padé approximants
num: 3624
shelf: science
code: T1500
section: applied-mathematics
title: "Padé approximants: turn a Taylor series into a rational function, with poles, error plots and the Padé table (free)"
summary: "Type a function or pick a series (exp, log, tan, sqrt, 1/(1+x^2), Stieltjes) and compare its Taylor polynomial with the [L/M] Padé approximant: graphs past the radius of convergence, poles and zeros in the complex plane, error plots and the Padé table."
seoTitle: "Padé approximant calculator and visualiser"
seoDescription: "Free Padé approximant tool: compare Taylor polynomials with [L/M] rational approximants, see poles and zeros, errors, the Padé table and Froissart doublets."
status: live
ads: false
order: 3624
icon: sigma
works: offline
updated: 2026-12-07
related: [series-lab, function-grapher, complex-plotter, numerical-methods, special-functions, continued-fractions, pade-summation]
sources:
  - "Padé approximants: Baker and Graves-Morris, Padé Approximants (Cambridge University Press, 2nd edition, 1996); Bender and Orszag, Advanced Mathematical Methods for Scientists and Engineers, chapter 8. The closed form for e^x is Padé's own (1899)."
  - "Stieltjes series sum (-1)^k k! x^k, whose Padé approximants converge to the integral of e^-t/(1+xt) dt (0.5963473623 at x = 1): Bender and Orszag, section 8.5. Froissart doublets: Gilewicz and Pindor (1999)."
  - "Taylor coefficients are computed exactly by series arithmetic, not by numerical differentiation; the linear system is solved in double precision (with row and column scaling), so very high orders lose digits, and the tool says when."
flow:
  - { icon: pencil, label: "Type f(x)" }
  - { icon: sliders, label: "Set L and M" }
  - { icon: curve, label: "Compare" }
  - { icon: check, label: "Check poles" }
---

## What it does

A Taylor polynomial copies a function using powers of x, and it only works near the centre. A Padé approximant uses a fraction of two polynomials instead, built from exactly the same coefficients, and often keeps working far beyond the point where the series gives up. The [L/M] approximant has a degree-L polynomial on top and a degree-M polynomial below, chosen so that it agrees with the function through the first L+M terms.

Type a formula in x, or choose a preset series, and the tool computes the Taylor coefficients, the Padé approximant, its poles and zeros, and the error. You can continue past the radius of convergence (ln(1+x) at x = 3), watch a Padé find a pole the polynomial cannot (tan x at π/2), and see what goes wrong: poles that line up along a branch cut, doublets that appear when coefficients are noisy, and digits lost at high order. It pairs with [[series-lab]] for convergence tests on series, [[complex-plotter]] for functions of a complex variable, and [[continued-fractions]], which are Padé approximants' close relatives.

## How to use it

1. Choose an example or type f(x) (use x, and the functions exp, ln, sqrt, sin, cos, tan, atan, sinh, cosh, tanh). Type **stieltjes** for the divergent series 1 − x + 2x² − 6x³ + …
2. Set L (top degree) and M (bottom degree). The facts line shows the Padé fraction and values at the x you choose.
3. **Graph**: the function, the degree-(L+M) Taylor polynomial and the Padé on the real line. Tap to read values.
4. **Poles**: where the denominator and numerator vanish in the complex plane, with the series' radius of convergence as a dashed circle.
5. **Error**: size of each error on a log scale across the range.
6. **Table**: the error of every [L/M] for L, M up to 7; tap a cell to use it.

## What each setting does

- **L and M**: degrees of the top and bottom polynomials (0 to 20, with L + M up to 32). M = 0 gives the Taylor polynomial.
- **Centre**: expand around this point instead of 0 (for example ln(x) around 1).
- **Noise on the coefficients**: adds a tiny random relative error to every coefficient, like rounded or measured data.
- **x from / to**: the range of the graph and error plot. **Value at x**: where the numbers in the facts are computed.

## Worked example

Take f(x) = ln(1 + x) with [6/6]. The Taylor series converges only for |x| < 1, so at x = 3 the degree-12 polynomial gives −32493.7. The Padé approximant gives 1.386290606, against the true ln 4 = 1.386294361: an error of 3.8 × 10⁻⁶. Its poles run along the negative real axis beyond −1, exactly where ln(1+x) has its branch cut. Next try the same with L = M = 16: the answer is slightly worse (the linear system is ill-conditioned) and the tool warns you.

## FAQs

**Why can a fraction beat a polynomial?** Rational functions can have poles, so they can imitate functions that blow up, and they bend to follow curves a polynomial must oscillate around.

**What are Froissart doublets?** Pole-zero pairs sitting almost on top of each other. They appear when the coefficients carry noise or when you ask for more terms than the data supports. They cancel in value but wreck the picture close to them.

**Why did my [3/3] turn into [0/2]?** For a rational function like 1/(1+x²) the linear system is singular and a smaller denominator already reproduces the function; the table shows repeated cells in a block.

**What can it not do?** It works in double precision only, with a series around one real centre, and it cannot say whether a Padé sequence converges for your function: for some functions (those with dense poles) it does not.
