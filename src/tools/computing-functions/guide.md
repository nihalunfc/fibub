---
name: Computing functions
num: 4360
shelf: science
code: T2060
section: applied-mathematics
title: "Computing functions: how a calculator finds sin, exp, square roots and logs"
summary: "See how sin, exp, sqrt and log are really computed: range reduction, Taylor against Chebyshev and minimax polynomials, CORDIC, Newton's method and the fast inverse square root, with errors measured in ULPs."
seoTitle: "How calculators compute sin, exp and sqrt: visual guide"
status: live
ads: false
order: 4360
icon: sliders
works: offline
updated: 2026-12-08
related: [numerical-methods, series-lab, float-inspector, function-grapher, pade-approximants, spline-curves, turing-machines]
sources:
  - "Range reduction and Cody-Waite splitting of pi/2 and ln 2: the constants are the ones in the fdlibm library (Sun Microsystems, public domain). W. J. Cody and W. Waite, Software Manual for the Elementary Functions, Prentice-Hall (1980)."
  - "Minimax polynomials and the Remez exchange algorithm: E. Ya. Remez (1934); the equioscillation theorem is due to Chebyshev. L. N. Trefethen, Approximation Theory and Approximation Practice, SIAM (2013)."
  - "CORDIC: J. E. Volder, The CORDIC trigonometric computing technique, IRE Transactions on Electronic Computers EC-8 (1959), 330-334. The gain 0.607252935... and the convergence limit 1.7432866... are computed on the page."
  - "Fast inverse square root: the constant 0x5f3759df was published in the Quake III Arena source (1999); C. Lomont, Fast inverse square root (2003) analyses the constant and finds 0x5f37642f / 0x5f375a86 slightly better. The error figures (3.4% before and 0.175% after one Newton step) are measured by this page."
  - "ULP error: J.-M. Muller, Elementary Functions: Algorithms and Implementation, 3rd edition, Birkhauser (2016)."
flow:
  - { icon: sliders, label: "Pick input" }
  - { icon: curve, label: "Reduce" }
  - { icon: pencil, label: "Approximate" }
  - { icon: check, label: "Measure" }
---

## What it does

A processor can only add, subtract, multiply, divide and shift. Everything else, sin, exp, log, square root, is built from those. This page lets you watch the building. The recipe has three steps: shrink the input to a small window (range reduction), approximate the function on that window by a polynomial or a short loop, and put the answer back together. Each part of the page is one of those steps, drawn with real numbers computed in your browser.

You can compare three polynomial families on the same interval: the Taylor polynomial (exact at the centre, poor at the edges), the Chebyshev interpolation polynomial (nearly the best), and the true minimax polynomial found by the Remez exchange algorithm, whose error curve touches its maximum with alternating sign at least n + 2 times (equioscillation). You can step through CORDIC, the shift-and-add method used in pocket calculators and FPGAs, and through Newton's method and the "fast inverse square root" trick from a 1999 game. Everything is measured against the browser's built-in functions, in ULPs (units in the last place). It covers the elementary functions sin, cos, exp, ln and sqrt in double precision; it does not cover gamma, Bessel or other special functions, or correctly rounded libraries. For related tools, see [[numerical-methods]], [[series-lab]] and [[float-inspector]].

## How to use it

1. Part 1: type an x and choose sin or eˣ. See how x is reduced, and how many digits the plain series keeps compared with the reduced one. Move the slider to change the number of terms.
2. Part 2: pick a function, a degree and a method. The error curve shows the polynomial minus the true function; the second plot compares all three methods for degrees 1 to 15.
3. Part 3: enter an angle in radians and a number of steps. The picture shows the vector turning towards the answer; the table lists each step.
4. Part 4: give a number a and see Newton's iteration and the fast inverse square root.
5. Part 5: choose an implementation, a range and the number of terms, and press Measure.

## What each setting does

- **Plain series terms**: how many terms of the Taylor series are added with no reduction. More terms do not help when the terms themselves are huge.
- **Degree**: the highest power of x in the polynomial. Each extra degree buys roughly 2 to 5 more bits for sin, and then stops at the 53 bits of a double.
- **Taylor, Chebyshev, Minimax**: three ways to choose the coefficients for the same degree. Minimax has the smallest possible largest error.
- **CORDIC steps**: each step turns the vector by atan(2⁻ⁱ), left or right. About one more correct bit per step.
- **Reduce to a half turn first**: shifts the angle into [−π/2, π/2], inside CORDIC's reach.
- **Start Newton from**: the starting guess. Newton's method fixes any positive start, but a bad one needs more steps.
- **Newton steps after the bit trick**: 0, 1 or 2 refinements of the fast inverse square root.

## Worked example

Take sin(100). The plain Taylor series needs terms up to 100¹⁰⁰/100! and the biggest term is about 10⁴²: with 16 digits of precision the rounding noise is about 10²⁶, while the answer is −0.5063656411. Not one digit is right. With range reduction, 100 = 64 × π/2 + r with r = −0.53096491487..., which sits in the first quadrant (k = 64 is a multiple of 4), so sin(100) = sin(r) and a nine-term series gives −0.5063656411097588, within 1 ULP.

For e¹⁰ the reduction is 10 = 14 × ln 2 + 0.29593947...: e¹⁰ = 2¹⁴ × e^0.2959.... For the sine on [−π/4, π/4], degree 5 gives a largest error of 3.6 × 10⁻⁵ (about 14.8 bits) for Taylor and 5.6 × 10⁻⁷ (about 20.8 bits) for the minimax polynomial: six bits better for free. CORDIC at 1 radian with 16 steps has an error of 6 × 10⁻⁶. Newton on √2 from 1.5 gives 1.41666…, 1.4142156862745097 (= 577/408) and then 1.41421356237469.

## When things go wrong

- **No range reduction**: Taylor of sin at x = 100 loses every digit, as above. The same happens for eˣ at x = −20: the terms reach 4 × 10⁷ and must cancel to 2 × 10⁻⁹.
- **Degree too high**: for sin the true minimax error drops below 10⁻¹⁷ at degree 15, but a double cannot represent it. The measured error stays at the rounding floor of a few 10⁻¹⁶, so higher degree gives no gain and the Remez exchange stops early.
- **CORDIC outside its range**: the turning angles atan(2⁻ⁱ) add up to only 1.7433 radians, so larger angles never converge. Real implementations first reduce to a half turn.
- **Overflow and underflow**: eˣ is infinite above x = 709.78 and 0 below about −745; the page says so rather than showing a number.

## FAQs

**Which method do real libraries use?** Range reduction first, then a minimax polynomial found by Remez (or by Chebyshev-like methods), then reassembly. Hardware and tiny chips often use CORDIC because it needs only shifts and adds.

**Why not just use more Taylor terms?** At the centre Taylor is perfect, but its error grows like the next power of the distance. A minimax polynomial of the same degree spreads the error evenly and is much smaller at the edges.

**Is the fast inverse square root still used?** Not really: modern processors have a dedicated reciprocal-square-root instruction. It is still a beautiful example of reading a float's bits as an integer: the integer is roughly a logarithm of the number, so halving and negating it gives 1/√x.

**Is the built-in function the exact answer?** It is within about 1 ULP of it, not always exactly rounded, so differences of 1 ULP between your result and the built-in are normal.
