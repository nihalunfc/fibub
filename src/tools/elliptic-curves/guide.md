---
name: Elliptic curves
num: 3433
shelf: science
code: T1339
section: pure-mathematics
title: "Elliptic curves: draw y² = x³ + ax + b, add points, count points mod p and find torsion (free)"
summary: "Draw an elliptic curve, watch the chord-and-tangent rule add two points, count its points over a small prime field against the Hasse bound, try a toy key exchange and find rational torsion points."
seoTitle: "Elliptic curve calculator and group law visualiser"
status: live
ads: false
order: 3433
icon: curve
works: offline
updated: 2026-12-07
related: [function-grapher, number-theory-toolkit, complex-plotter, equation-atlas, special-functions, continued-fractions, exotic-algebra, modular-forms, algebraic-curves]
sources:
  - "Formulas: Silverman, The Arithmetic of Elliptic Curves (2nd ed.), chapters III and VIII (discriminant, j-invariant, group law, Nagell-Lutz theorem); Hasse's theorem as in Washington, Elliptic Curves: Number Theory and Cryptography, chapter 4."
  - "Checked against published values: y² = x³ + 2x + 2 mod 17 has 19 points with G = (5, 1) of order 19 (Paar and Pelzl, Understanding Cryptography, chapter 9); y² = x³ + x + 1 mod 23 has 28 points; y² = x³ - 43x + 166 has torsion group Z/7; j = 1728 for y² = x³ - x and j = 0 for y² = x³ + 1."
flow:
  - { icon: sliders, label: "Set a, b" }
  - { icon: curve, label: "See curve" }
  - { icon: pointer, label: "Add points" }
  - { icon: check, label: "Check" }
---

## What it does

An elliptic curve is the set of points (x, y) with y² = x³ + ax + b, plus one extra "point at infinity" called O. It is not an ellipse; the name comes from the integrals used to measure the arc length of an ellipse. What makes it special is that you can **add points**: draw the line through P and Q, find the third place it meets the curve, and reflect that point in the x-axis. The result is P + Q. With O as zero, this addition obeys all the rules of a group, even though the picture looks nothing like ordinary arithmetic.

This tool shows that rule on the real curve, step by step, and then moves the same idea to **finite fields** F_p (numbers mod a prime p), where the curve becomes a scatter of points and the group is what elliptic-curve cryptography runs on. It also finds the **rational torsion points** (the points that return to O after a few additions) using the Nagell–Lutz theorem. It does not find the rank or generators of E(ℚ), which needs descent or modular methods, and it does not do the huge curves used in real security. Use it with [[number-theory-toolkit]] for the primes and modular arithmetic underneath, [[complex-plotter]] to see why the group is a torus over the complex numbers, and [[function-grapher]] for the plain curve.

## How to use it

1. Pick an example, or type a and b. A curve needs 4a³ + 27b² ≠ 0, otherwise it has a cusp or a node and is not an elliptic curve.
2. **Real curve:** tap the picture to move P (or press "Move Q" and tap to move Q). Press Play or the three step buttons to see the line, the third point and the reflection. "Q = P" gives the tangent rule.
3. **Over F_p:** type a prime p. The tool lists every point, counts them, checks Hasse's bound, finds the group structure and the order of each point. Choose a base point G to see its multiples 1G, 2G, 3G, … on the grid.
4. **Key exchange:** choose G and two secrets. Both sides end with the same point, and the tool also shows how quickly a brute-force attacker finds the secret in a tiny group.
5. **Rational points:** type whole-number a and b to list the torsion group.

## What each part shows

- **Δ and j.** Δ = −16(4a³ + 27b²) is zero exactly when the curve is singular. The j-invariant 1728·4a³/(4a³ + 27b²) decides which curves are the same over the complex numbers: j = 1728 for y² = x³ − x, j = 0 for y² = x³ + 1.
- **Hasse bound.** The number of points over F_p is p + 1 − t with |t| ≤ 2√p. The tool shows the allowed window and flags anything outside it.
- **Group structure.** Over F_p the group is cyclic or a product Z/n₁ × Z/n₂ with n₂ dividing n₁. The table counts how many points have each order.
- **Torsion.** By Mazur's theorem the torsion group of an elliptic curve over ℚ has exactly 15 possible shapes and never more than 12 points.

## Worked example

Choose **y² = x³ + 2x + 2 mod 17**. The tool counts 19 points including O. Hasse says 18 ± 8.25, so anything from 10 to 26 is allowed, and 19 fits. Since 19 is prime the group is cyclic and every point except O generates it. Take G = (5, 1): 2G = (6, 3), 3G = (10, 6) and 19G = O. In the key exchange, with Alice's secret 3 and Bob's secret 7, Alice sends 3G = (10, 6), Bob sends 7G = (0, 6), and both compute 21G = 2G = (6, 3). An eavesdropper finds Alice's secret after only 3 tries, because the group is tiny. Real systems use curves with about 2²⁵⁶ points.

## Broken and edge cases

- **y² = x³** has a cusp and **y² = x³ − 3x + 2** a node; the tool shows them and says why the tangent rule fails.
- **Bad reduction:** y² = x³ − x is smooth over ℚ but singular mod 2 (Δ = 64).
- **p = 15** is not prime, so numbers mod 15 are not a field; the tool refuses.
- **y² = x³ + x + 5 mod 11** has exactly 11 points (an anomalous curve), which is weak for cryptography.

## FAQs

**Why do the three points on a line add to zero?** Because the group law is defined that way: P + Q + R = O when they are collinear. Reflecting the third point gives P + Q. A vertical line meets the curve in P, −P and O, which is why P + (−P) = O.

**Is the toy key exchange secure?** No. It uses tiny numbers so you can follow every step. Real elliptic-curve Diffie–Hellman uses standardised curves with 256-bit or larger groups.

**Why are torsion points whole numbers?** By the Nagell–Lutz theorem, for y² = x³ + ax + b with whole-number a and b, any rational point of finite order has integer coordinates, and either y = 0 or y² divides 4a³ + 27b².

**Does it upload anything?** No. All counting and drawing happens in your browser and it works offline once loaded.
