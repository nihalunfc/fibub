---
name: Gaussian integers
num: 3978
shelf: science
code: T1678
section: pure-mathematics
title: "Gaussian integers: factorise a + bi, see Gaussian and Eisenstein primes, and Euclid's algorithm on the plane (free)"
summary: "Factorise Gaussian integers a + bi and Eisenstein integers into primes, map which numbers are prime in the plane, watch Euclid's algorithm with nearest-lattice-point division, count sums of two squares, and see unique factorisation fail in Z[√−5]."
seoTitle: "Gaussian integer factoriser and prime map"
status: live
ads: false
order: 3978
icon: calculator
works: offline
updated: 2026-12-08
related: [number-theory-toolkit, complex-plotter, exotic-algebra, galois-solvability, equation-atlas, continued-fractions, lattice-packings]
sources:
  - "Gauss (1832), Theoria residuorum biquadraticorum II; Hardy and Wright, An Introduction to the Theory of Numbers (6th ed.), chapter 12 (Gaussian integers, sums of two squares, r2(n) = 4(d1(n) - d3(n))) and chapter 14 (Z[sqrt -5]-type rings)."
  - "Eisenstein integers: Ireland and Rosen, A Classical Introduction to Modern Number Theory, chapter 1 section 4 and chapter 9. Z[sqrt -5]: Stewart and Tall, Algebraic Number Theory and Fermat's Last Theorem, chapter 1. Checked in tests/eqviz2/gaussian-integers.mjs against brute force counts and known factorisations (5 = (2 + i)(2 - i), 6 = 2.3 = (1 + sqrt -5)(1 - sqrt -5))."
flow:
  - { icon: pencil, label: "Type a+bi" }
  - { icon: calculator, label: "Factorise" }
  - { icon: target, label: "Prime map" }
  - { icon: check, label: "Euclid" }
---

## What it does

The **Gaussian integers** are the complex numbers a + bi with a and b whole numbers: a square grid of points in the plane. You can add, subtract and multiply them and stay on the grid, and they behave like ordinary whole numbers in a remarkable way: every one factors into **primes** in exactly one way (apart from order and the four units 1, −1, i, −i). The same holds for the **Eisenstein integers** a + bω, where ω = (−1 + √−3)/2: a grid of triangles, with six units.

This tool factorises any number you type, draws where all the primes sit in the plane, and shows why unique factorisation works (Euclid's algorithm) and where it breaks (Z[√−5], where 6 = 2 · 3 = (1 + √−5)(1 − √−5)). It also counts the ways a number is a sum of two squares. For ordinary whole numbers see the [[number-theory-toolkit]], and for the complex plane itself the [[complex-plotter]] and [[exotic-algebra]].

## How to use it

1. Pick an example, or choose a ring (Gaussian or Eisenstein) and type a and b.
2. Read the **factorisation** and the table of facts: norm, whether the number itself is prime, and how each prime lies over an ordinary prime.
3. On the **map of the primes**, tap any point to try that number. Slide the size to zoom out.
4. For **Euclid's algorithm** type a divisor β and step through the divisions: α, the lattice of multiples of β, the nearest multiple, the remainder.
5. Type n for the **sums of two squares** count r₂(n).
6. Scroll to **Z[√−5]**, type a whole number and see all of its factorisations into irreducibles.
7. Download the image, PDF or Word report, or the primes as CSV.

## What each part means

- **Norm** N(a + bi) = a² + b² (Eisenstein: a² − ab + b²): the squared distance from 0. It is multiplicative, N(αβ) = N(α)N(β), which is what makes factorising possible: factor the norm, then work out which primes above each ordinary prime divide α.
- **Split, inert, ramified**: an ordinary prime p is *split* into two different primes when p ≡ 1 mod 4 (Z[i]) or p ≡ 1 mod 3 (Z[ω]), *inert* (still prime, norm p²) when p ≡ 3 mod 4 or 2 mod 3, and *ramified* when it is a prime squared up to a unit: 2 in Z[i], 3 in Z[ω].
- **Unit × primes**: primes are shown in a standard form with a > 0 and b ≥ 0; the leftover unit is shown in front.

## Worked example

Take **5**. Its norm is 25, and 5 ≡ 1 mod 4 so it splits: 5 = −i(1 + 2i)(2 + i) = (2 + i)(2 − i). Take **−7 + 24i**: norm 625 = 5⁴, and it factors as (2 + i)⁴ up to a unit, which is why 625 = 7² + 24² = 15² + 20². For **65 = 5 · 13** the count is r₂(65) = 16: four ways to choose which primes of 5 and 13 to use, times 4 units, giving 1² + 8² and 4² + 7² with all signs and orders. And Euclid for 11 + 3i and 1 + 8i takes 3 divisions to reach the gcd 2 + i: for example 11 + 3i = (1 − i)(1 + 8i) + (2 − 4i), where 2 − 4i has norm 20, smaller than the divisor's norm 65.

## Where it breaks

- **Z[√−5]** is the classic failure: 6 = 2 · 3 = (1 + √−5)(1 − √−5) with all four factors irreducible. Euclid's algorithm fails there because the points of the lattice are too far apart: some points of the plane lie more than 1 from every multiple of a number. The fix is to factor *ideals* instead of numbers.
- **Whether a number is prime depends on the ring**: 2 is prime in Z[ω] but is −i(1 + i)² in Z[i]; 3 is prime in Z[i] but ramified in Z[ω].
- **Units and zero** have no prime factors and no factorisation.
- **Large numbers**: the page stops when the norm is above 9 trillion, because factoring the norm is the slow step.

## What it cannot do

It does not factor numbers in other quadratic rings except the special Z[√−5] card, does not handle arbitrarily large inputs, and the prime map shows only a window of the plane. Nothing is sent anywhere.

## FAQs

**Why is every Gaussian integer's factorisation unique?** Because of the division step: for any α and β ≠ 0 there is a multiple qβ of β with N(α − qβ) ≤ N(β)/2. This makes Z[i] a Euclidean ring, and every Euclidean ring has unique factorisation.

**Which numbers are a sum of two squares?** Fermat's theorem: n is a sum of two squares exactly when every prime ≡ 3 mod 4 divides n an even number of times. 21 = 3 · 7 is not; 45 = 3² · 5 is (36 + 9).

**What are the Gaussian primes on the axes?** The real axis (and imaginary axis) carry only the ordinary primes ≡ 3 mod 4 and their associates: 3, 7, 11, 19, ...

**What is the Eisenstein ring good for?** Triangular lattices, hexagonal packing, and the case n = 3 of Fermat's last theorem.
