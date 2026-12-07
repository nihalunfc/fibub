---
name: Elliptic curves
num: 3445
shelf: science
code: T1367
section: pure-mathematics
title: "Elliptic curve calculator: group law, point counting, torsion, heights and a_p over Q and F_p"
summary: "Enter a Weierstrass curve and get its discriminant, j-invariant and conductor, add points (with a picture), count points over F_p, find the torsion subgroup and small rational points, estimate canonical heights, list a_p and try a toy ECDH."
status: live
ads: true
order: 3445
icon: curve
works: offline
updated: 2026-12-07
related: [number-theory-toolkit, group-explorer, complex-plotter, symbolic-algebra, constant-finder]
sources:
  - "Silverman, J. H. (2009), The Arithmetic of Elliptic Curves, 2nd ed., Springer (formulas for b-invariants, group law, Nagell-Lutz, canonical height); Cohen, H. (1993), A Course in Computational Algebraic Number Theory, Springer, section 7.1 (invariants and minimal models); Mestre's baby-step giant-step point counting as described in Cohen and Frey (eds.), Handbook of Elliptic and Hyperelliptic Curve Cryptography (2006), Chapman and Hall/CRC."
  - "Checked against an independent Python implementation (Fractions, brute-force counts): discriminants, c4, c6 and j of 8 curves; multiples of a point on 7 curves; point counts for 8 primes each; Hasse's bound for all primes below 400; BSGS versus direct counts; torsion of y² = x³ − x (Z/2 × Z/2), y² = x³ + 1 (Z/6), 11a (Z/5), 14a (Z/6), 15a (Z/2 × Z/4), 37a (trivial); conductors 11 and 37; a_p of 11a and 37a; canonical height of the generator of 37a, 0.0511114 (the value in the Sage documentation)."
flow:
  - { icon: pencil, label: "Curve" }
  - { icon: curve, label: "Points" }
  - { icon: check, label: "Count" }
  - { icon: copy, label: "Copy" }
---

## What it does

An elliptic curve y² + a₁xy + a₃y = x³ + a₂x² + a₄x + a₆ carries an addition on its points, and a lot of number theory and cryptography sits on top of it. This tool does the everyday jobs people open SageMath or PARI/GP for. For a curve with integer coefficients it gives the **discriminant**, the **c₄ and c₆** invariants, the **j-invariant**, a **minimal model**, the **bad primes** with their reduction type and, when it can, the **conductor**. It **adds points**, doubles them and takes multiples (with the chord-and-tangent picture over the real numbers), finds the **torsion subgroup** over Q by Nagell-Lutz, searches for **rational points** of small height, estimates the **naive and canonical height**, and tabulates **a_p** with the partial L-series product that hints at the rank.

Switch to a finite field F_p to **count points** (directly for small p, by baby-step giant-step for large p up to 62 bits), check **Hasse's bound**, see the **group structure**, and view the points as a grid. A small **ECDH** demo shows two people agreeing on a secret and an attacker undoing it with baby-step giant-step on a tiny group. Everything runs in your browser. For the arithmetic behind a prime p see the [[number-theory-toolkit]]; for abstract groups use the [[group-explorer]]; and for finding a closed form for a constant such as a regulator, try the [[constant-finder]].

## How to use it

1. Pick an example or type a₁, a₂, a₃, a₄, a₆ as whole numbers. A short curve y² = x³ + ax + b has a₁ = a₂ = a₃ = 0.
2. Choose Q or a finite field F_p. Enter points as (x, y) (fractions are fine over Q) and a multiple k.
3. Read the invariants, the group-law table and the figure. Over Q, the torsion, found points, heights and a_p table follow below; over F_p you get the point count, the group and the grid.
4. Copy a summary, download the a_p table as CSV, or download the figure or a full PNG, PDF or Word report.

**What each number means.** Δ ≠ 0 means the curve is smooth; j tells you when two curves are isomorphic over the algebraic closure; a prime dividing Δ of a minimal model is a bad prime; a_p = p + 1 − #E(F_p) and Hasse's theorem says |a_p| ≤ 2√p. The canonical height ĥ(P) = lim 4⁻ⁿ log H(x(2ⁿP)) is 0 for torsion points and positive otherwise (this is the normalisation Sage and PARI use).

## The method

Point addition uses the standard chord-and-tangent formulas for long Weierstrass equations, with exact fractions over Q and arithmetic mod p over F_p. The minimal model is found by testing the transformations x = p²x′ + r, y = p³y′ + p²s·x′ + t for each prime p with p¹² dividing Δ. Torsion points of an integral short model y² = x³ + Ax + B (the isomorphic y² = x³ − 27c₄x − 54c₆) have integer coordinates with y = 0 or y² dividing 4A³ + 27B² (Nagell-Lutz); the tool lists the candidates and keeps those with nP = O. Counts over F_p for small p add up the number of y for each x using a table of squares. For large p it finds the order of a random point by baby-step giant-step inside the Hasse interval and intersects the candidates over a few random points. The L-series hint multiplies N_p/p over good primes.

## A worked example

The curve 37a, y² + y = x³ − x, has Δ = 37 and j = 110592/37, so the only bad prime is 37 and the conductor is 37. The point P = (0, 0) has 2P = (1, 0), 3P = (−1, −1), 4P = (2, −3) and 5P = (1/4, −5/8): the heights grow, so P has infinite order; its canonical height is about 0.0511114. Over F₁₀₁ the curve has 99 points (a₁₀₁ = 3), inside Hasse's interval [81, 123]. All of these were confirmed with an independent Python implementation.

## Limits

- The conductor is computed only when every additive prime is at least 5 (or all bad primes are multiplicative); at 2 and 3 it needs Tate's algorithm, which is not implemented, and the tool says "not computed".
- Rank bounds by 2-descent are not computed: you see the points found and the L-series hint, not a certified rank.
- Coefficients must be integers; scale a curve with fractional coefficients first. There are no isogenies, modular forms, regulators or L-function values at s = 1.
- Point counting uses simple methods: not Schoof's or SEA, so primes much above 10¹⁸ are refused.

## FAQs

**Why does the figure show my points off the curve?** Over Q the plot uses real coordinates of the original y, so points lie on the curve unless they were typed wrongly; a point that does not satisfy the equation is reported.

**Is a count found by baby-step giant-step certain?** It is certain once only one candidate remains in the Hasse interval for the points tried, which the tool checks. The group structure over large p is found from random points and flagged as very likely.

**Can I use this for real cryptography?** No. The ECDH section is a classroom demo with tiny numbers.

**Does it send anything anywhere?** No. It runs fully in your browser and works offline.
