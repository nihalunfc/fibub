---
name: Gröbner bases
num: 3432
shelf: science
code: T1366
section: pure-mathematics
title: "Gröbner basis calculator: solve polynomial systems, eliminate variables and test ideal membership"
summary: "Compute reduced Gröbner bases over the rationals or a prime field in lex, grlex or grevlex, solve zero-dimensional systems, eliminate variables, implicitise curves and surfaces, and test ideal membership, with the S-polynomial steps shown."
status: live
ads: true
order: 3432
icon: sigma
works: offline
updated: 2026-12-07
related: [symbolic-algebra, polynomial-zeros, matrix-calculator, tensor-calculator, constant-finder, p-adic-numbers]
sources:
  - "Buchberger, B. (1965), Ein Algorithmus zum Auffinden der Basiselemente des Restklassenringes nach einem nulldimensionalen Polynomideal, PhD thesis, Innsbruck; criteria and strategy after Cox, Little and O'Shea (2015), Ideals, Varieties, and Algorithms, 4th ed., Springer, chapters 2 to 5 (elimination, implicitisation, Rabinowitsch radical test, intersection and quotient via an extra variable)."
  - "Checked against sympy.groebner: all 96 reduced bases of 12 systems (cyclic-3, cyclic-4, cyclic-5, Katsura-2, Katsura-3, circle and line, twisted cubic, a sphere and hypersurface, a non-radical ideal, the Veronese relations, and fractional coefficients) in lex, grlex and grevlex over Q, Z/32003 and Z/7 agree exactly. Solution counts: cyclic-3 has 6, Katsura-3 has 8."
flow:
  - { icon: pencil, label: "Equations" }
  - { icon: sigma, label: "Basis" }
  - { icon: check, label: "Solve" }
  - { icon: copy, label: "Copy" }
---

## What it does

A Gröbner basis turns a messy set of polynomial equations into one with a triangular shape that can be solved, eliminated or tested. This tool does the everyday jobs people open Macaulay2, Singular or Sage for. Enter variables and equations, choose the number system (exact rationals, or integers modulo a prime), the monomial order (lex, grlex, grevlex), and get the **reduced Gröbner basis** by Buchberger's algorithm with the product and chain criteria. For small inputs you see the first S-polynomials and their remainders. It also finds the **dimension**, the **number of solutions**, the **degree** and **Hilbert polynomial**, **solves** zero-dimensional systems for all complex solutions, **eliminates** variables, **implicitises** parametrised curves and surfaces, **reduces** a polynomial to its normal form (ideal membership), tests **radical membership**, and computes **intersections** and **quotients** of ideals.

Everything runs in a Web Worker in your browser with exact BigInt arithmetic, with a Stop button for hard systems. Nothing is uploaded. When the equations have numeric roots to polish or an expression to simplify, continue in [[polynomial-zeros]] or [[symbolic-algebra]]; for linear structure see the [[matrix-calculator]].

## How to use it

1. Pick an example, or choose **What to do** and type the variables (first one is the biggest in the order) and equations, one per line. `x^2 + y^2 = 1` and `x^2 + y^2 - 1` mean the same.
2. Choose the numbers: Q for exact fractions, or mod p (any prime up to 2 billion) which is faster and shows how a result depends on the characteristic.
3. Choose the order. **lex** gives the triangular form needed for solving and elimination. **grevlex** is usually the fastest to compute. **grlex** is between them. Solving always uses lex.
4. Read the basis, dimension and (for finite systems) the number of solutions; then copy it as plain text or as a SymPy script.

**What each task does.** Solve lists every complex solution by solving the last variable's polynomial and back-substituting. Reduce divides f by the basis and gives the remainder, which is 0 exactly when f is in the ideal. Eliminate returns the part of the basis not involving the first k variables. Implicitise takes x = t², y = t³ style lines and returns the equation of the image. Radical membership checks f against √I by adding 1 − t·f. Intersect uses t·I + (1 − t)·J. Quotient I : f gives all g with g·f in I.

## The method

Buchberger's algorithm forms the S-polynomial of two basis elements (cancel their leading terms), reduces it by the basis, and adds any nonzero remainder, until all pairs reduce to 0. The product criterion skips pairs with coprime leading monomials; the chain criterion skips pairs covered by a third element. At the end the basis is made minimal and each element is fully reduced and monic, which makes it unique for the chosen order. The dimension comes from the leading monomials (the largest set of variables no leading monomial lives in); the degree and Hilbert polynomial from counting the monomials not in the leading ideal, in a graded order.

## A worked example

Cyclic-3: x + y + z = 0, xy + yz + zx = 0, xyz = 1. In lex order the reduced basis is x + y + z, y² + yz + z², z³ − 1, which has 6 standard monomials, hence 6 complex solutions: z is a cube root of 1 and y is a cube root of 1 different from z, x then follows. This matches sympy's basis exactly. For the cusp x = t², y = t³ the implicit equation is x³ − y² = 0, and for the twisted cubic (t, t², t³) the ideal is generated by x² − y, xy − z, y² − xz.

## Limits

- It is a clean Buchberger implementation, not a tuned F4 or F5: cyclic-5 works in grevlex but cyclic-6 and larger benchmarks are out of reach in a browser.
- Rational parametrisations are implicitised by clearing denominators first (see the circle example in the examples list).
- Fields are Q and Z/p only; no extension fields or parameters in the coefficients, no syzygies, free resolutions or primary decomposition.
- Numeric solving uses double precision, so very ill-conditioned systems (huge coefficients, multiple roots) may lose digits; the residual of every solution is shown.

## FAQs

**Why is the lex basis so big?** Lex is the most expensive order and can produce huge coefficients (try Katsura-3 in lex). Compute in grevlex first, or work modulo a prime.

**Is the basis unique?** The reduced basis is unique for a given ideal and order.

**What does "infinitely many solutions" mean here?** The dimension is 1 or more: the solutions form a curve or surface. Use Eliminate or look at the Hilbert polynomial for its degree.

**Does it send my equations anywhere?** No. It all runs in your browser and works offline once loaded.
