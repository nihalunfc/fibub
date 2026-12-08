---
name: Precision calculator
num: 3908
shelf: science
code: T1508
section: pure-mathematics
title: "Precision calculator: arbitrary-precision maths to 1000 digits online"
summary: "Evaluate expressions with gamma, zeta, Bessel, erf, Lambert W, sums, integrals, limits and roots to as many as 1000 digits, and see only digits that two runs at different precisions agree on."
seoTitle: "Precision calculator: up to 1000 digits, mpmath-style"
seoDescription: "Free arbitrary-precision calculator in your browser: pi, e, gamma, zeta, Bessel, Lambert W, sums, integrals, limits and root finding to 1000 correct digits."
status: live
ads: true
order: 3908
icon: sliders
works: offline
updated: 2026-12-08
related: [constant-finder, special-functions, symbolic-algebra, numerical-methods, matrix-console]
sources:
  - "Brent, R. P. and Zimmermann, P. (2010), Modern Computer Arithmetic, Cambridge University Press (binary floating point, Newton iterations, argument reduction). Borwein, P. (2000), An efficient algorithm for the Riemann zeta function, CMS Conf. Proc. 27. Takahasi, H. and Mori, M. (1974), Double exponential formulas for numerical integration, Publ. RIMS 9, 721-741; Bailey, D. H., Jeyabalan, K. and Li, X. S. (2005), A comparison of three high-precision quadrature schemes, Experimental Mathematics 14, 317-329. Cohen, H., Rodriguez Villegas, F. and Zagier, D. (2000), Convergence acceleration of alternating series, Experimental Mathematics 9, 3-12. Richardson extrapolation for sums and limits."
  - "Checks: 50 values (constants, elementary, gamma, zeta, Bessel, erf, Lambert W, AGM) at 100 and at 500 digits, and sums, integrals, a limit, a product and a root, all against mpmath 1.3."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: sliders, label: "Digits" }
  - { icon: check, label: "Verified" }
  - { icon: copy, label: "Copy" }
---

## What it does

This is the free, in-browser version of what people open mpmath, or Mathematica's N[expr, 1000], for. Type an expression, choose how many digits you want (5 to 1000), and the result appears with every digit confirmed. Arithmetic is binary floating point on BigInt integers, so nothing is limited to the 15 digits of an ordinary calculator.

The point is trust. Every answer is computed twice, at two different working precisions, and a digit is shown only if both runs agree on it. A formula such as e^(π√163) − 640320³ − 744 loses about 18 digits to cancellation; the tool notices that the two runs disagree, adds guard digits, and tries again. When the result is smaller than the digits you asked for (an identity, say) it says "zero to within 10^-N" instead of showing noise. After you get a number, identify it with the [[constant-finder]], check a closed form exactly in [[symbolic-algebra]], or plot the underlying function in [[special-functions]].

## How to use it

1. Pick an example or type an expression, for example `gamma(1/3)`, `zeta(3) + pi^2`, `integral(exp(-x^2), x, -inf, inf)`.
2. Set the digits. The result updates after you stop typing; the Stop button ends a long job.
3. Copy the digits, download them as TXT, or download the history of this tab as CSV.

Constants: pi, e, euler, catalan, phi, ln2. Functions: sqrt, cbrt, root(x,n), exp, ln, log10, log2, trig and inverse trig, hyperbolic and inverse, gamma, lgamma, factorial and the ! sign, zeta, besselj(n,x), bessely(n,x) with whole orders, besseli(nu,x), besselk(nu,x), beta(a,b), erf, erfc, lambertw, agm, abs, floor, ceil, round, binomial and more.

## What each option does

- **Digits**: how many significant digits must be correct. The tool adds guard digits itself.
- **sum(f, k, a, b)** and **prod**: exact term-by-term for finite ranges. For b = inf, fast-converging series are added directly, alternating series use Cohen-Villegas-Zagier acceleration and slowly converging ones (like 1/k²) use Richardson extrapolation.
- **integral(f, x, a, b)**: tanh-sinh quadrature, which copes with endpoint singularities and infinite limits.
- **limit(f, x, x0)**: Richardson extrapolation of f(x0 + 1/n); x0 may be inf.
- **findroot(f, x, start)**: secant iteration, finished at the full working precision.
- **Group the digits in tens**: only changes how the digits are shown.

## The method

Numbers are m × 2^e with BigInt mantissas rounded to the working precision. exp uses argument reduction by ln 2 and repeated squaring; the logarithm is Newton's iteration on exp; sine and cosine use reduction by π/2 and double-angle formulas; arctangent halves the angle before its series; Γ uses Stirling's series with Bernoulli numbers after shifting the argument; ζ uses Borwein's algorithm; Bessel and erf use their power series with extra digits for cancellation; Lambert W uses Halley's iteration.

The modified Bessel functions are added from the same power series: I_ν(x) = Σ (x/2)^(2k+ν) / (k! Γ(ν+k+1)), whose terms are all positive, and K_n(x) for a whole order n from the standard series with the logarithm and digamma terms (K_ν = π/2 (I_-ν − I_ν) / sin(πν) for a fractional order), computed with about 2.9 x extra bits to survive the cancellation. beta(a,b) = Γ(a)Γ(b)/Γ(a+b). For example besselk(1/3, 1) = 0.43843063344153436171… and beta(2.5, 7.25) are checked against mpmath at 50, 100 and 300 digits.

## A worked example

e^(π√163) = 262537412640768743.99999999999925007259719818568888… It is within 7.5 × 10⁻¹³ of the integer 640320³ + 744 = 262537412640768744. Subtracting gives −7.4992740280181431112 × 10⁻¹³; at 20 digits the tool shows exactly this, because it raised the working precision until two runs agreed. ζ(3) = 1.2020569031595942853997381615114499907649862923405 and π to 1000 digits both agree with mpmath to the last digit.

## Limits

- Real numbers only. mpmath and Mathematica also give complex results; here a square root of a negative number is reported, not computed.
- besselj and bessely take whole-number orders and |x| up to 2000; besseli takes any real order (x > 0 unless the order is whole) and |x| up to 2000; besselk any real order with 0 < x up to 1000; erfc up to x = 40; the factorial up to 200000.
- Sums, integrals and limits assume well-behaved functions. Oscillatory integrals over infinite ranges, or sums with wild terms, may be reported with fewer digits or fail.
- The 1000-digit limit and a 60-second time limit keep the page responsive.

## FAQs

**Why does my answer show fewer digits than I asked for?** The two runs disagreed beyond that point, so the rest cannot be trusted. Ask for fewer digits or rewrite the expression to avoid cancellation.

**Is 0.1 exact?** Yes. Decimal numbers are read exactly, then rounded at the working precision, so 0.1 means 1/10, not the float 0.1000000000000000055.

**Does it send my expression anywhere?** No. Everything runs in a Web Worker in this tab.
