---
name: Wigner symbols
num: 3323
shelf: science
code: T1300
section: quantum-mechanics
title: "Wigner symbols: 3j, 6j, 9j, Clebsch-Gordan coefficients and Racah W, exact"
summary: "Exact Wigner 3j, 6j and 9j symbols, Clebsch-Gordan coefficients and Racah W as ±√(p/q), with half-integer inputs, the reason when a value is zero, and the full coupling table for j1 ⊗ j2."
seoTitle: "Wigner 3j, 6j, 9j and Clebsch-Gordan calculator"
status: live
ads: true
order: 3323
icon: sigma
works: offline
updated: 2026-12-07
related: [operator-algebra, hydrogen-orbitals, perturbation-theory, matrix-calculator, lie-algebras, spherical-harmonics]
sources:
  - "Racah, G. (1942), Theory of complex spectra II, Physical Review 62, 438: the closed formulas for the 3j sum, the 6j sum and the Racah coefficient. Edmonds, A. R. (1957), Angular Momentum in Quantum Mechanics, Princeton University Press, chapters 3 and 6 for the phase conventions used here (Condon-Shortley)."
  - "Checked against sympy.physics.wigner (clebsch_gordan, wigner_3j, wigner_6j, wigner_9j, racah) for 51 cases written for the tests, including j up to 20 and half-integer values: the squares of the values agree exactly as fractions and the decimals to 12 digits."
  - "The numbers in the worked example come from the same checks; nothing is copied from a table."
flow:
  - { icon: sliders, label: "Pick symbol" }
  - { icon: pencil, label: "Type j, m" }
  - { icon: sigma, label: "Exact value" }
  - { icon: table, label: "Table" }
---

## What it does

When you add two angular momenta in quantum mechanics (two spins, an orbital and a spin, two electrons in an atom), the numbers that tell you how the combined states are built from the single ones are Clebsch-Gordan coefficients, Wigner 3j symbols, and, when three or four momenta are involved, 6j and 9j symbols. This tool does the everyday jobs people open Mathematica for with ClebschGordan, ThreeJSymbol, SixJSymbol and NineJSymbol: it gives the **exact value** as a sign times a square root of a fraction, such as −√(2/15), plus the decimal, using big-integer factorials so even j = 20 is exact.

Type whole or half-integers (`2`, `3/2`, `1.5`). If a symbol is zero it says **why**: the m values do not add up, a triangle rule fails, or j and m do not match. A second panel builds the **full coupling table for j1 ⊗ j2**: every coupled state |J M⟩ written in terms of the products |m1 m2⟩, as a grid and as a list, with a CSV of all coefficients.

Work out matrix elements with [[operator-algebra]], see where angular momentum shows up in atoms with [[hydrogen-orbitals]], and use the coefficients in [[perturbation-theory]].

## How to use it

1. Choose the symbol: Clebsch-Gordan coefficient, 3j, 6j, Racah W or 9j.
2. Fill in the boxes. For a 3j the top row holds the j values and the bottom row the m values. For a 6j the two rows are (j1 j2 j3) and (j4 j5 j6). For a 9j the three rows are the rows of the symbol.
3. Read the exact value, its square, the decimal and the method. **Copy as LaTeX** or **Copy as SymPy** gives you the same symbol for a paper or a script.
4. In the second panel, type j1 and j2. The table lists |J M⟩ for every J from |j1 − j2| up to j1 + j2. Press the CSV button for all coefficients.

## What each option does

- **Clebsch-Gordan ⟨j1 m1 j2 m2 | J M⟩**: how much of the coupled state |J M⟩ is the product state |j1 m1⟩|j2 m2⟩. Zero unless M = m1 + m2 and J obeys the triangle rule. It uses the Condon-Shortley phase convention, the same as the usual textbooks and sympy.
- **3j symbol**: a more symmetric form of the same numbers: ⟨j1 m1 j2 m2 | J M⟩ = (−1)^(j1−j2+M) √(2J+1) (j1 j2 J; m1 m2 −M).
- **6j symbol**: the overlap between two ways of coupling three angular momenta. It needs four triangles: (j1 j2 j3), (j1 j5 j6), (j4 j2 j6) and (j4 j5 j3).
- **Racah W**: the same information as a 6j with a sign: W(a b c d; e f) = (−1)^(a+b+c+d) {a b e; d c f}.
- **9j symbol**: the overlap between two ways of coupling four angular momenta (for example LS and jj coupling). Every row and column must make a triangle. A 9j value is a sum of several square roots in general, and the tool shows it as such.

## The method

Racah's formula for the 3j symbol is a prefactor, a square root of factorials, times a short alternating sum over an integer t. The tool keeps every factorial as an exact integer, adds the sum as an exact fraction, and keeps the square-root part as a list of prime powers, so nothing is rounded: the result is the sign, a rational number and the square root of a square-free integer. The 6j symbol uses Racah's sum over t with (t+1)! on top and seven factorials below, multiplied by four triangle factors. The 9j symbol is the sum over x of (−1)^(2x)(2x+1) times three 6j symbols, added as exact sums of radicals. All j are stored as 2j, so half-integers need no floating point.

## Worked example

Two spin-1 particles: ⟨1 0; 1 0 | 2 0⟩ = √(2/3) ≈ 0.816497, and ⟨1 0; 1 0 | 0 0⟩ = −√(1/3) ≈ −0.577350. The matching 3j symbol (1 1 2; 0 0 0) is √(2/15) ≈ 0.365148. The 6j symbol {1 1 1; 1 1 1} is 1/6 and {2 2 2; 2 2 2} is −3/70; all of them were checked against sympy. For large values, (20 20 20; 0 0 0) = √(110938033492/126902256463843) ≈ 0.029567, exact.

In the coupling table for 1/2 ⊗ 1/2 you see the triplet |1 0⟩ = √(1/2)|↑↓⟩ + √(1/2)|↓↑⟩ and the singlet |0 0⟩ = √(1/2)|↑↓⟩ − √(1/2)|↓↑⟩, written with m = ±1/2.

## Limits

Mathematica and SymPy can also give symbolic results for symbolic arguments, sums over several symbols, and spherical harmonics integrals (Gaunt coefficients); this tool takes numbers only and works up to j = 200 for a single symbol. Tables are limited to 400 states. Phase conventions differ between books (some define 6j or W with other signs); this one follows Edmonds and sympy.

## FAQs

**What does it mean when the symbol is zero?** Either a selection rule forbids it (m values not adding up, triangle rule broken, j and m of different kind), or the terms of Racah's sum cancel. The tool tells you which.

**Why ±√(p/q) and not just a decimal?** Exact values let you check textbook tables, spot patterns and write results in a paper. The decimal is shown beside it.

**Are these the same as sympy's?** Yes: the tests compare squares as exact fractions and the sign with sympy.physics.wigner for many cases.

**Is anything sent anywhere?** No. It all runs in your browser and works offline once loaded.
