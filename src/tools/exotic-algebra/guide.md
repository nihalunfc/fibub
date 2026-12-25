---
name: Tropical and p-adic
num: 3353
shelf: science
code: T1330
section: pure-mathematics
title: "Tropical and p-adic: tropical curves, p-adic numbers and Hensel's lemma (free)"
summary: "Draw tropical polynomials and curves (max-plus algebra), expand numbers in the p-adic world, check the product formula, and lift roots with Hensel's lemma on the tree of p-adic integers. Includes examples where the pictures break. Runs in your browser."
seoTitle: "Tropical geometry and p-adic number visualiser"
status: live
ads: false
order: 3353
icon: curve
works: offline
updated: 2026-12-07
related: [number-theory-toolkit, function-grapher, number-patterns, fractal-explorer, series-lab, symbolic-algebra, recurrence-explorer, riemann-surfaces]
sources:
  - "Tropical geometry: Maclagan and Sturmfels, Introduction to Tropical Geometry (2015); Mikhalkin, Enumerative tropical algebraic geometry in R^2 (2005)."
  - "p-adic numbers and Hensel's lemma: Gouvea, p-adic Numbers: An Introduction (3rd ed., 2020); Koblitz, p-adic Numbers, p-adic Analysis and Zeta-Functions. Product formula: Artin, Algebraic Numbers and Algebraic Functions."
  - "Checked in the tests: tropical roots against the log-sizes of ordinary roots, tropical Bezout (3 times the degree in unbounded rays), the product formula for -12/35, and Hensel roots of x^2 - 2 in Z_7."
flow:
  - { icon: pencil, label: "Type it" }
  - { icon: curve, label: "See shape" }
  - { icon: search, label: "Read facts" }
  - { icon: download, label: "PNG" }
---

## What it does

Two strange kinds of arithmetic are now serious research tools. **Tropical** arithmetic replaces "add" by "take the larger" and "multiply" by "add". A polynomial then becomes a piecewise straight graph, and its roots become the corners. Counting problems about curves become counting problems about polygons. **p-adic** arithmetic replaces the usual idea of "close" by "differs by a high power of the prime p": 1 and 1 + 5⁶ are close in the 5-adics, while 1 and 1.0001 are not. Digits run out to the left, and the whole number system turns out to be a tree.

This tool has four views. **Tropical roots** draws max-plus (or min-plus) polynomials in one variable with their corners, multiplicities and the Newton polygon, and compares them with the log-sizes of the roots of an ordinary polynomial. **Tropical curve** draws the exact corner locus of p(x, y) and its dual subdivision, counts vertices, loops (genus) and unbounded rays. **p-adic number** expands any fraction in base p, reports valuation and norm, and checks the product formula. **p-adic equation** finds roots of an integer polynomial modulo pⁿ by Hensel's lemma and draws the tree. It does not do tropical varieties in more than two variables or p-adic fields other than Q_p. If you want the whole-number side first, start with [[number-theory-toolkit]], and for the same style of exploring ordinary curves see [[function-grapher]].

## How to use it

1. Choose a view and an example, or type your own.
2. Tropical roots: type coefficients c0, c1, c2, … (use - for a missing term) and pick max or min. The slider K controls the ordinary polynomial Σ e^(K·cᵢ) zⁱ used for comparison.
3. Tropical curve: one term per line as "coefficient, power of x, power of y". Tap the picture to see which term wins at that point.
4. p-adic number: type a whole number or fraction (such as -12/35), a prime p, and the number of digits.
5. p-adic equation: type the coefficients of an integer polynomial (highest power first, "1, 0, -2" is x² − 2), a prime and the digits.

## What each setting does

- **Convention:** in min-plus the picture flips: the corners come from the lower hull of the points (i, cᵢ).
- **K:** the larger K is, the closer the ordinary roots (orange triangles) are to the tropical roots (orange dots).
- **Digits:** how many digits of a p-adic number are shown; the tool also detects when they start to repeat.
- **Tree depth** is chosen automatically so that about 130 leaves fit on a phone.

## Worked example

Tropical: max(0, 4 + x, 3 + 2x) has two corners, x = −4 (where 0 meets 4 + x) and x = 1 (where 4 + x meets 3 + 2x). The ordinary polynomial 1 + e⁴ᴷz + e³ᴷz² has roots whose log-sizes divided by K are −4.0 and 1.0 for large K.

p-adic: −12/35 has |x|₂ = ¼, |x|₃ = ⅓, |x|₅ = 5, |x|₇ = 7 and the usual size 12/35. The product is ¼ × ⅓ × 5 × 7 × 12/35 = 1 exactly: the product formula. For x² = 2 in Z₇, 3² = 9 ≡ 2 (mod 7) and the derivative 2x = 6 is not 0 mod 7, so Hensel's lemma lifts it to √2 = 3 + 1·7 + 2·7² + 6·7³ + …, which squares to 2 modulo 7⁸. There is no root in Z₅, because 2 is not a square mod 5.

## FAQs

**Why does the tropical line look like a Y?** max(0, x, y) is tied between two terms along three rays that meet at the origin. Any two tropical lines cross exactly once, like ordinary lines.

**Where does the genus-one hole come from?** If the middle term xy of a cubic is raised high enough, it wins in its own bounded cell, a hexagon: the tropical version of an elliptic curve's loop.

**Why is the product formula surprising?** Each prime sees the number differently (some big, some small) but all views together balance exactly with the ordinary size.

**What goes wrong at p = 2?** The derivative 2x is always even, so the simple Newton-style version of Hensel's lemma does not apply, and square roots of 17 need an extra look at the last bits.

**Why is composite p refused?** For p = 6 the "numbers" split into a 2-adic and a 3-adic part and 2 × 3 = 0 in the limit, so there is no valuation.
