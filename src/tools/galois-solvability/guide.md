---
name: Quintic monodromy
num: 3622
shelf: science
code: T1398
section: pure-mathematics
title: "Quintic monodromy: why the quintic has no formula, shown by roots swapping (free)"
summary: "Move one coefficient of a polynomial round a loop and watch the roots swap. See the permutation, commutators of loops and Arnold’s argument that degree 5 has no formula in radicals."
status: live
ads: false
order: 3622
icon: orbit
works: offline
updated: 2026-12-07
related: [polynomial-zeros, group-explorer, complex-plotter, riemann-surfaces, symbolic-algebra, random-polynomials]
sources:
  - "Topological proof that the general quintic is not solvable by radicals: V. I. Arnold, Abel's theorem in problems and solutions (Kluwer, 2004); also Khovanskii, Topological Galois Theory (Springer, 2014), chapter 1."
  - "Discriminants of x^2+bx+c, x^3+px+q and x^5+px+q (3125q^4 + 256p^5): standard; derived series S3 > A3 > 1, S4 > A4 > V4 > 1 and S5 > A5 = A5 checked by computer in the site's tests."
flow:
  - { icon: sliders, label: "Pick a loop" }
  - { icon: curve, label: "Roots move" }
  - { icon: pointer, label: "Read swap" }
  - { icon: check, label: "Check" }
---

## What it does

Take a polynomial such as z⁵ + z + a. Its five roots depend on the number a. Now let a travel once round a closed loop in the complex plane and come back to where it started. The *set* of roots is the same at the end, but the individual roots may have swapped places. Which root went where is the **monodromy permutation** of that loop. This tool draws the loop (left) and follows the roots (right), then tells you the permutation.

The loops that matter go round the **discriminant zeros**: the values of a where two roots collide (red crosses). Every loop is built from loops round those. Multiplying loops multiplies permutations; the loop *abAB* (go round a, then b, then a backwards, then b backwards) is the **commutator** [a, b]. For degree 2 and 3 and 4 the commutators of commutators eventually do nothing, and that is exactly why the quadratic formula, Cardano's formula and Ferrari's formula exist: a square root or cube root has simple, cyclic monodromy, and nesting radicals can only produce commutators that vanish. For the general quintic the group is all 120 permutations (S₅), its commutators give A₅, and the commutators of A₅ give A₅ again, forever. A formula in radicals would force them to vanish, so none exists. This is **Arnold's topological proof** of the Abel–Ruffini theorem. The tool does not prove it for you in the formal sense; it computes the permutation groups and chains it needs. It works for degrees 2 to 6, with one coefficient moving. Use it with [[polynomial-zeros]] for the roots themselves, [[group-explorer]] for the permutation groups and [[complex-plotter]] for the same maps in colour.

## How to use it

1. Pick an example, or choose the degree, type the other coefficients, and pick which coefficient loops.
2. In **Lassos and words**, type a word such as ab or abAB. In **Circle**, give a centre and radius. In **Draw a loop**, drag on the left picture.
3. Press Play, or slide along the loop, and watch the coloured roots. Rings with numbers mark where each root started.
4. Read the permutation and the monodromy group in the result.

## What each setting does

- **Word**: a, b, c … loop round discriminant zero 1, 2, 3 … anticlockwise; capitals are the reverse loop. Level 2, 3, 4 buttons write balanced commutators of commutators.
- **Circle**: the coefficient runs round a circle starting on its right-hand point.
- **Loop the coefficient of z^k**: which coefficient moves; the box of that coefficient is the loop centre.

## Worked example

Choose **Cubic: a commutator of commutators is the identity**. The cubic z³ + z + a has two discriminant zeros at a = ±0.385i (4/27 = 0.148…). The loops a and b are swaps; [a, b] is a 3-cycle; the next commutator of two 3-cycles (which commute) is the identity: S₃ has derived series 6 → 3 → 1. Now pick **Quintic: commutators never vanish**: the derived series is 120 → 60 → 60, and it never reaches 1.

## Broken and edge cases

- **A loop through a discriminant zero.** Two roots meet there, so after that they cannot be told apart: the tool says the loop has no permutation instead of guessing.
- **z⁵ + a.** The single zero is a five-fold collision. The group is cyclic of order 5, so it is solvable: not every quintic is unsolvable, only the general one.
- **Many zeros at once** (degree 6): the group is S₆ (720 permutations) and the chain stalls at A₆.

## FAQs

**Does this prove the quintic cannot be solved?** It shows the computation behind Arnold's argument for the families it tests. The formal proof is in Arnold's book and in Galois theory.

**Why one coefficient?** A path in one coefficient is easy to draw. For the general quintic all coefficients move, but the group is already S₅ with one.

**Is anything uploaded?** No. Everything runs in your browser and works offline once loaded.
