---
name: p-adic numbers
num: 4251
shelf: science
code: T1951
section: pure-mathematics
title: "p-adic numbers: expansions, valuations, distance tree, Hensel lifting, Newton polygons, exp and log online"
summary: "Explore p-adic numbers with exact arithmetic: expansions of fractions with their repeating blocks, valuations and the product formula, the ultrametric distance tree, Hensel lifting of polynomial roots, Newton polygons, and the p-adic exponential and logarithm."
status: live
seoTitle: "p-adic number calculator: expansion, Hensel, Newton polygon"
ads: true
order: 4251
icon: sigma
works: offline
updated: 2026-12-08
related: [number-theory-toolkit, continued-fractions, groebner-bases, constant-finder, lattice-reduction]
sources:
  - "Gouvea, F. Q. (1997), p-adic Numbers: An Introduction, 2nd ed., Springer (valuations, Hensel's lemma, Newton polygons, exp and log)."
  - "Robert, A. M. (2000), A Course in p-adic Analysis, Springer (convergence of exp and log, the ultrametric tree)."
  - "Koblitz, N. (1984), p-adic Numbers, p-adic Analysis, and Zeta-Functions, 2nd ed., Springer (Newton polygon and roots)."
  - "Checked against sympy (multiplicity, factorint, sqrt_mod), brute-force root counts modulo p^k, an independent Newton-polygon hull, and exact Fraction series for exp and log reduced modulo p^N, written for the tests."
flow:
  - { icon: pencil, label: "Number" }
  - { icon: sliders, label: "Prime p" }
  - { icon: sigma, label: "Digits" }
  - { icon: check, label: "Lift" }
---

## What it does

The p-adic numbers are another way of completing the rational numbers, where a number is **small when it is divisible by a high power of a prime p**. In the 5-adic world, 25 is smaller than 5, which is smaller than 1, and a series like 1 + 5 + 25 + 125 + ... converges (to 1/(1 - 5) = -1/4). This tool does the everyday jobs people open PARI/GP or Sage for when they study p-adics: **valuations and absolute values**, the **expansion** of any fraction in base p with its repeating block, the **product formula**, the **ultrametric distance tree**, **Hensel lifting** of polynomial roots, **Newton polygons**, and the **p-adic exponential and logarithm**.

All arithmetic uses exact whole numbers and fractions of any size, so every digit shown is correct. Everything runs in your browser and nothing is sent anywhere.

For the integer side of number theory see the [[number-theory-toolkit]], for another way to expand a fraction see [[continued-fractions]], and for polynomial systems over exact fields see [[groebner-bases]].

## How to use it

1. Choose a section with the buttons at the top, then an example or type your own, and set the prime p.
2. **Expansion**: type a fraction or expression such as 1/3 or -5/12 + 2. You get the valuation, |x|_p, the digits (highest first, with a point where the exponents turn negative) and the length of the repeating block. A table lists the valuations at every prime and checks the product formula. The box below turns digits back into a fraction.
3. **Distance tree**: type numbers, one per line. You get the matrix of p-adic distances and a tree where each level fixes one more digit.
4. **Hensel lifting**: type a polynomial (like x^2 - 2, or a product, or its coefficients). The tool finds the roots modulo p and lifts each one by Newton's method, showing the number of correct digits double.
5. **Newton polygon**: type a polynomial; read off the valuations of its roots from the slopes.
6. **exp and log**: pick the function, a number and the number of digits.

## What each setting does

- **Prime p.** Any prime below a million. The p-adic world changes completely with p.
- **Digits.** How many digits of the answer to compute (up to 400). The tool shows the first 40 in the headline and puts all of them in the CSV.
- **Levels** (tree). How many digits deep the tree goes.
- **Function** (exp and log). exp(x), log(1 + x), or the log of any unit y (using log y = log(y^(p-1))/(p-1)).

## The methods

**Valuation and absolute value.** v_p(x) is the exponent of p in x (for a fraction, the exponent in the numerator minus that in the denominator), and |x|_p = p^(-v). It satisfies |xy| = |x||y| and the strong triangle inequality |x + y| <= max(|x|, |y|), so the p-adic world is ultrametric: all triangles are isosceles and every point of a ball is its centre. The **product formula** says that for a nonzero rational the usual size times the p-adic sizes at all primes is exactly 1.

**Expansion.** Write x = p^v a/b with a and b not divisible by p. The digits come from d = a b^(-1) mod p, then a becomes (a - d b)/p. The values of a repeat, so rational numbers have eventually periodic expansions, just like decimals, and the reverse also holds: a periodic expansion is a rational number, found here by rational reconstruction.

**Hensel's lemma.** If f(r) = 0 mod p and f'(r) is not 0 mod p, then r lifts to a unique root in Z_p. Newton's step x - f(x)/f'(x) doubles the number of correct digits each time. When p divides f'(r) the simple form fails and the tool searches digit by digit instead, counting solutions modulo p^k.

**Newton polygon.** Take the points (i, v_p(a_i)) of the coefficients and their lower convex hull. A segment of slope -s and length m means m roots of valuation s. One segment from (0, 1) to (n, 0) is Eisenstein's criterion: the polynomial is irreducible.

**exp and log.** exp(x) = sum x^k/k! converges when v(x) > 1/(p-1), and log(1 + x) = sum (-1)^(k+1) x^k/k when v(x) >= 1. The sums are done modulo p^N.

## Worked example

In Z_5, 1/3 = ...3131313132: the lowest digit is 2 (3 times 2 is 6, which is 1 mod 5) and then the block 31 repeats, with a pre-period of 1. In Z_7, -1 = ...666. The square root of 2 in Z_7 that is 3 modulo 7 is ...266421216213 (twelve digits, correct: squaring it gives 2 modulo 7^12), and the other root is its negative, ...400245450454. Newton lifting reaches 32 digits in 5 steps (1, 2, 4, 8, 16, 32). In Z_5, exp(5) = ...201342143311 and log(1 + 5) = ...213241024210 (12 digits each), and exp of that logarithm returns 6. For x^3 - 2 at p = 2 the Newton polygon is one segment of slope -1/3, so every root has valuation 1/3 and the polynomial is irreducible over Q_2. All of these agree with exact computations in sympy and with Fraction series reduced modulo p^N.

## Limits

- PARI/GP and Sage handle p-adic fields and their extensions (unramified and ramified), p-adic L-functions, Gamma and zeta, p-adic factorisation of polynomials and Galois groups; this tool covers the single field Q_p and the classic basic computations.
- Numbers must be rational (fractions) or come from a polynomial root; there is no arithmetic on arbitrary p-adic power series.
- The root search for Hensel lifting tries every residue modulo p, so p must stay below 100 000 there.
- The p-adic logarithm is shown for units; take the powers of p out first.

## FAQs

**Why is 1 + 5 + 25 + ... equal to -1/4 in Z_5?** The sum of the geometric series is 1/(1 - 5) = -1/4 and the terms shrink 5-adically, so the series converges.

**Is the p-adic expansion of an irrational number periodic?** No: only rational numbers have eventually periodic digits.

**Why does -1 have all digits p - 1?** Because ...(p-1)(p-1)(p-1) + 1 carries all the way and gives 0.

**Is my data uploaded?** No. Everything runs in your browser.
