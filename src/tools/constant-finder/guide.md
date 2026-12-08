---
name: Constant finder
num: 3431
shelf: science
code: T1365
section: pure-mathematics
title: "Constant finder: identify a decimal number as a formula, polynomial root or fraction"
summary: "Type the digits of a number and find what it is: a fraction, a root of a small polynomial, a short combination of π, e, γ, ζ(3), Catalan and friends, or a product of powers, with an honest count of how many digits the answer uses."
status: live
ads: true
order: 3431
icon: sliders
works: offline
updated: 2026-12-07
related: [number-theory-toolkit, symbolic-algebra, polynomial-zeros, series-lab, matrix-console, precision-calculator, lattice-reduction]
sources:
  - "Ferguson, H. R. P., Bailey, D. H. and Arno, S. (1999), Analysis of PSLQ, an integer relation finding algorithm, Mathematics of Computation 68, 351-369. Lenstra, A. K., Lenstra, H. W. and Lovász, L. (1982), Factoring polynomials with rational coefficients, Mathematische Annalen 261, 515-534 (the lattice reduction behind the LLL option; integral version after Cohen, A Course in Computational Algebraic Number Theory, 1993, Algorithm 2.6.7)."
  - "Constants: Machin-type series for π; Brent, R. P. and McMillan, E. M. (1980), Some new algorithms for high-precision computation of Euler's constant, Mathematics of Computation 34, 305-312; Borwein, P. (2000), An efficient algorithm for the Riemann zeta function, in Constructive, Experimental and Nonlinear Analysis, CMS Conf. Proc. 27; Catalan's constant from the series G = (π/8) ln(2+√3) + (3/8) Σ 1/((2n+1)² C(2n,n)). All 19 built-in constants agree with mpmath to 100 digits."
  - "Checks: recovers π²/6 from the digits of ζ(2), x³ − 3x² + 3x − 3 for 2^(1/3) + 1, x² − x − 1 for the golden ratio, Machin's formula for π, the BBP formula for π, the continued fraction of e, and finds nothing in random digits."
flow:
  - { icon: pencil, label: "Digits" }
  - { icon: sliders, label: "Search" }
  - { icon: check, label: "Honest" }
  - { icon: copy, label: "Copy" }
---

## What it does

You have a number with many digits, from a calculation, a measurement of a series, or a numerical integral, and you want to know what it is. This is what people open an inverse symbolic calculator, or Mathematica's FindIntegerRelation and PARI's algdep, for. Type the digits (8 to 300) and the tool tries, in order: a fraction (by continued fraction), a root of a small integer polynomial up to degree 10 (the minimal polynomial), a short linear combination of famous constants (π, π², π³, 1/π, e, γ, ln 2, ln 3, ln 5, ln π, √2, √3, √5, √6, √7, ζ(3), ζ(5), ζ(7) and Catalan's constant G, all computed inside the page to as many digits as you typed), and a product of powers of 2, 3, 5, 7, π and e.

The number that matters is not whether a formula fits but how many digits it had to borrow. Every candidate shows **digits used** (the size of its coefficients), **digits explained** (how many of your digits it reproduces) and a **luck** figure: explained minus used minus the log of how many formulas were tried. A formula that uses 2 digits to explain 90 is not a coincidence. One that uses 14 to explain 20 is. Random digits return "nothing found", which is the correct answer.

When you already have a guess, enter your own basis (names or decimals) and search it with PSLQ, LLL or both. After you find a formula, check it exactly with [[symbolic-algebra]], factor or test the polynomial in [[polynomial-zeros]], or explore the integers behind it with the [[number-theory-toolkit]].

## How to use it

1. Pick an example or paste your digits. Use only digits you trust: the search treats the last digit as uncertain by one unit, so cut or rounded digits are both fine, but guessed digits are not.
2. Press Find it. The best answer is at the top with the honesty line. The table lists every fit, simplest first; rows marked "probably chance" are shown only so you can see what chance looks like.
3. Read the algebraic section (is it a root of a small polynomial?) and the continued fraction (a repeating pattern means a quadratic irrational; a huge partial quotient means a near-rational).
4. For a deeper search, use "Search your own basis": list constants such as `catalan, ln2, gamma`, or write `name = decimal`. Tick or untick "include 1". PSLQ and LLL both find an integer vector a with a₀x + a₁b₁ + … = 0.
5. Copy the result, download the table as CSV, or download a PNG, PDF or Word report.

**What each option does.** Longest polynomial: how high the algebraic search goes (with 100 digits, degree 8 can find coefficients up to about 10 digits each). Load a constant: puts any built-in constant to N digits in the box, handy for testing. PSLQ is the standard integer-relation algorithm and finds the smallest relation; LLL reduces a lattice and gives the same answer from a different route, so "Both" is a cross-check.

## The method

PSLQ (Ferguson and Bailey, 1999) works on the vector (x₀, …, xₙ) and a matrix H, repeatedly swapping and reducing until one entry of the vector is smaller than the data's rounding, and then a column of the integer matrix B is the relation. Each relation found is verified exactly against the rounding of your digits: |Σ aᵢ bᵢ| must be below what one unit in your last digit allows. LLL builds the lattice with rows (eᵢ, K·bᵢ) and reads off the shortest vector. Everything is fixed-point BigInt arithmetic, so there is no floating-point error and no library.

The constants come from fast series: π from Machin's formula, e and logarithms from exponential and atanh series, γ from Brent and McMillan's algorithm, ζ(3), ζ(5), ζ(7) from Borwein's alternating-series algorithm, and G from a binomial series.

## A worked example

Take ζ(2) = 1.64493406684822643647… (60 digits). The search pairs x with 1 and π² and finds 6x − π² = 0, so x = π²/6. The formula uses 1.1 digits to explain 60, so the luck figure is about 57 digits. For 2^(1/3) + 1 = 2.2599210498948731647…, the algebraic search stops at degree 3 with x³ − 3x² + 3x − 3 = 0, and since lower degrees failed, the polynomial is irreducible. For the golden ratio the continued fraction is all ones, the polynomial is x² − x − 1 and the closed form is (1 + √5)/2. These were all checked against mpmath and sympy.

## Limits

- It cannot prove an identity. A relation matching 100 digits is overwhelming evidence, not proof.
- It only searches the constants listed (or your basis). Mathematica's tools and PARI search with any constant you can compute, including special functions and Γ values; here you can paste any constant as a decimal into your own basis.
- Pairs of built-in constants are searched automatically; larger combinations need you to name the basis.
- With few digits almost nothing can be told from chance. The tool says so rather than guessing.

## FAQs

**Why did it find nothing for my number?** Either the number is not a small combination of these constants, or you gave too few digits. A formula with n coefficients of d digits each needs more than n·d digits of data to be believable.

**Does it send my number anywhere?** No. Everything runs in your browser, and it works offline once the page has loaded.

**What does "probably chance" mean?** The fit uses almost as many digits as it explains, so a random number would often match something like it.

**Which digits are trusted?** All of them, within one unit of the last digit. If your last few digits are noise (for example from a numerical integral), delete them first.
