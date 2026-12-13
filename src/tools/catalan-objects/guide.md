---
name: Catalan objects
num: 3983
shelf: science
code: T1683
section: pure-mathematics
title: "Catalan objects: Dyck paths, trees, triangulations and brackets, drawn and matched"
seoTitle: "Catalan numbers: Dyck paths, trees and triangulations"
summary: "See the Catalan numbers 1, 1, 2, 5, 14, 42 as pictures: every Dyck path, bracket string, binary tree, polygon triangulation, handshake and mountain range for n up to 8, with the matches between them lit up."
status: live
ads: false
order: 3983
icon: curve
works: offline
updated: 2026-12-08
related: [number-patterns, recurrence-explorer, integer-partitions, sequence-explorer, series-lab, polyominoes]
sources:
  - "Catalan numbers: OEIS A000108; Stanley, R. P. (2015), Catalan Numbers (Cambridge University Press), which lists over 200 families counted by them. Euler's 1751 count of triangulations and Catalan's 1838 count of bracketings are the historical sources."
  - "The asymptotic C(n) ~ 4^n / (n^(3/2) sqrt(pi)) and the expansion 1 - 9/(8n) + 145/(128 n^2): Flajolet, P. and Sedgewick, R. (2009), Analytic Combinatorics, section VI.1. The ballot formula (a - b)/(a + b) x C(a + b, a): Bertrand (1887)."
  - "Checked in tests/eqviz2/catalan-objects.mjs: C(0..10), C(30) = 3,814,986,502,092,304, all six kinds of object listed for n = 1 to 8 with C(n) distinct members each, the recurrence, the Narayana row 1, 6, 6, 1 for n = 4, and the ballot counts."
flow:
  - { icon: sliders, label: "Choose n" }
  - { icon: eye, label: "Six pictures" }
  - { icon: play, label: "Match them" }
  - { icon: chart, label: "Count" }
---
## What it does

The Catalan numbers 1, 1, 2, 5, 14, 42, 132, 429, 1430, ... count an astonishing range of things. The tool shows six of them side by side for the same n: **Dyck paths** (staircases that stay under the diagonal), **balanced brackets** like (()()), **binary trees** with n nodes, **triangulations** of a polygon with n + 2 corners, **handshakes** of 2n people round a table with no arms crossing, and **mountain ranges** of n ups and n downs. Each has exactly C(n) members, and they can be matched one to one.

Press Play and pair 1, then pair 2, and so on light up in all six pictures at once: a matching bracket pair is a matching up-step and down-step, a tree node, a triangle and a handshake. The gallery lists every object of one kind for n up to 8 (1,430 of them), and a tap puts one in the six pictures. The numbers section gives C(n) = (2n choose n) / (n + 1), the recurrence and generating function, a ballot-problem counter and a graph of how closely 4<sup>n</sup>/(n<sup>1.5</sup>√π) follows the true values. See [[number-patterns]] for more sequences like this, [[recurrence-explorer]] for the recurrence, and [[series-lab]] for the generating function.

## How to use it

1. Pick a ready-made example or set n with the box or the slider (1 to 30).
2. Study the six pictures. Press Play to light up one matching pair at a time, or Next pair to step.
3. Choose a kind of picture under "Every object of this kind" and tap a tile to inspect that object above. Tap a picture in the six to switch the gallery to that kind.
4. Read the numbers: the exact count, the recurrence terms, the Narayana numbers (how many have 1, 2, ... peaks) and the ballot counter.
5. Tap the growth graph to read the ratio at any n up to 60.

## What each part does

- **n**: the size. Above 8 there are too many objects to list, so the page shows the count and one random object, chosen uniformly (every object equally likely) by a rotation argument called the cycle lemma.
- **New random one**: another object of the same size.
- **Ballot problem**: A gets a votes and B gets b votes; it counts orders in which A is always strictly ahead, or never behind.

## Worked example

For n = 4, a polygon with 6 corners (a hexagon) can be cut into 4 triangles in C(4) = 70 / 5 = 14 ways. The recurrence gives the same: C(4) = 1×5 + 1×2 + 2×1 + 5×1 = 14, where each term splits the object at its first return to the ground. The 14 objects fall by number of peaks into 1, 6, 6, 1 (the Narayana numbers). In a vote of 5 to 3, 14 of the 56 possible orders keep A strictly ahead, which is (5 − 3)/(5 + 3) × 56.

## FAQs

**Why are all these things counted by the same numbers?** Each has a split into "first piece" and "the rest" that gives C(n+1) = C(0)C(n) + C(1)C(n−1) + ... + C(n)C(0). Matching their first pieces gives the one-to-one correspondence you see lit up.

**What goes wrong for large n?** The lists explode: C(15) is 9,694,845 and C(30) is 3.8 quadrillion, which would take 44 days to list at a billion a second. That is why the gallery stops at 8 and the rest shows counts and a random sample.

**How good is the asymptotic formula?** Poor for small n (it says 2.26 for n = 1, the truth is 1) and within about 1% by n = 100: the ratio is about 1 − 9/(8n).

**What it cannot do**: it does not cover the other 200 or so Catalan families (such as stack-sortable permutations) and it draws one correspondence per kind, the standard one.
