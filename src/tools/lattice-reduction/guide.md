---
name: Lattice reduction
num: 4249
shelf: science
code: T1949
section: pure-mathematics
title: "Lattice reduction: LLL and BKZ, shortest vector, closest vector, integer relations and knapsack online"
seoTitle: "Lattice reduction calculator: LLL, BKZ, shortest vector"
summary: "Reduce a lattice basis with exact LLL or BKZ (whole numbers of any size), find the shortest and closest vector, discover integer relations and minimal polynomials of numbers such as √2 + √3, and solve knapsack puzzles, with the steps and a picture."
status: live
ads: true
order: 4249
icon: sliders
works: offline
updated: 2026-12-08
related: [constant-finder, number-theory-toolkit, matrix-console, continued-fractions, groebner-bases]
sources:
  - "Lenstra, A. K., Lenstra, H. W. and Lovász, L. (1982), Factoring polynomials with rational coefficients, Mathematische Annalen 261, 515-534 (LLL)."
  - "Cohen, H. (1993), A Course in Computational Algebraic Number Theory, Algorithm 2.6.7 (integral LLL, exact whole-number arithmetic)."
  - "Schnorr, C. P. and Euchner, M. (1994), Lattice basis reduction: improved practical algorithms and solving subset sum problems, Mathematical Programming 66, 181-199 (BKZ and enumeration)."
  - "Babai, L. (1986), On Lovász' lattice reduction and the nearest lattice point problem, Combinatorica 6, 1-13."
  - "Lagarias, J. C. and Odlyzko, A. M. (1985), Solving low-density subset sum problems, J. ACM 32, 229-246; Coster, M. J. et al. (1992), Improved low-density subset sum algorithms, Computational Complexity 2, 111-128."
  - "Checked against sympy's LLL, sympy's Gram-Schmidt, brute-force search over small coefficient boxes and mpmath's pslq and findpoly, written for the tests. Constants (pi, e, logs, roots, zeta(3)) are computed here to full precision with whole numbers and checked against mpmath."
flow:
  - { icon: table, label: "Basis" }
  - { icon: sliders, label: "Reduce" }
  - { icon: target, label: "Vector" }
  - { icon: check, label: "Check" }
---

## What it does

A lattice is the set of all whole-number combinations of some vectors, like the dots of graph paper but in any number of dimensions and with a slanted grid. The same lattice can be described by a long, nearly parallel basis or by a short, nearly perpendicular one, and finding the short one is a surprisingly powerful trick. This tool does the everyday jobs people open fplll or Sage for: **LLL reduction**, **BKZ reduction**, the **shortest vector**, the **closest vector** to a point, **integer relations** between numbers (and the minimal polynomial of an algebraic number), and **knapsack (subset-sum) puzzles**.

All the arithmetic is done with exact whole numbers of any size (not floating point), so entries with hundreds of digits are fine and there is no rounding error in the reduction itself. Shortest and closest vectors use a floating-point search that is then checked exactly. Everything runs in your browser, in a background worker that you can stop, and nothing is sent anywhere.

If you want to guess a closed form for a decimal number, try [[constant-finder]] first and come here when you want a relation with a guarantee; for matrices and number theory see [[matrix-console]] and [[number-theory-toolkit]].

## How to use it

1. Pick a job at the top: **Reduce a basis**, **Shortest vector**, **Closest vector**, **Integer relation** or **Knapsack**. Choose an example to see how it looks, or type your own.
2. For the first three jobs, write the basis with one vector per line, whole numbers separated by spaces or commas. For a closest vector, add a target of the same length.
3. For an integer relation, list the numbers one per line as decimals (as many digits as you have) or by name (pi, e, phi, sqrt(2), cbrt(5), root(7,3), ln(3), zeta(3)); sums and whole-number multiples like `2*sqrt(2) + ln(5)/2` work. For a minimal polynomial, give one number and the degree to try.
4. For a knapsack, give the weights and the target sum, or press **Make a random puzzle**.
5. The result updates as you type. Use **Copy result**, **Download CSV**, the figure as SVG, or a PNG, PDF or Word report.

## What each setting does

- **Method: LLL or BKZ.** LLL is fast and gives a good basis. BKZ spends more time to make the first vector shorter. The **block size** is how many vectors BKZ treats at once (larger is stronger and slower; 10 to 20 is typical here).
- **LLL quality δ.** Between 1/4 and 1; closer to 1 means a better basis. 3/4 is the original paper's choice, 0.99 is the usual practical one.
- **Digits used** (relations). How many decimal digits of each number are used. More digits allow bigger relations to be trusted.
- **Degree to try** (minimal polynomial). The highest power of x allowed.
- **Reduction** (knapsack). LLL is enough for low-density puzzles; BKZ helps at higher density.

## The method

Write the basis as rows b_1, ..., b_n and the Gram-Schmidt vectors as b*_i, with coefficients μ_ij. A basis is **LLL-reduced** with parameter δ when every |μ_ij| ≤ 1/2 (size reduced) and every consecutive pair satisfies the Lovász condition |b*_i|² ≥ (δ − μ_i,i−1²) |b*_i−1|². LLL swaps neighbouring vectors whenever the second condition fails and subtracts multiples to restore the first. It always stops, and the first vector is at most (4/3)^((n−1)/4) times the volume^(1/n) for δ = 3/4. In practice it does far better: the root Hermite factor is about 1.02.

The tool shows the **Hermite factor** |b_1| / vol^(1/n), the **orthogonality defect** (product of the |b_i| divided by the volume, which is 1 for an orthogonal basis) and the Gram-Schmidt profile (log2 |b*_i|). For a two-dimensional lattice it also draws the lattice points with the old and new basis.

**Integer relations** use the Lagarias-Odlyzko lattice: scale each number to a whole number x_i = round(10^D · value) and reduce the rows (e_i, x_i). A short vector with a tiny last coordinate is a relation Σ m_i x_i ≈ 0. It is reported as real only if the leftover is within rounding noise **and** the coefficients are far smaller than the roughly 10^(D/n) that chance would give.

**Knapsack** uses the lattice of Coster, LaMacchia, Odlyzko and Schnorr: the answer vector (2x_i − 1) with entries ±1 is very short. It works when the **density** n / log2(max weight) is below about 0.94.

## Worked example

Reduce the basis (1, 1, 1), (−1, 0, 2), (3, 5, 6) with δ = 3/4. LLL returns (0, 1, 0), (1, 0, 1), (−1, 0, 2): the same lattice with lengths 1, 1.414 and 2.236 instead of 1.73, 2.24 and 8.37. This is the same answer sympy's LLL gives, and the transformation matrix has determinant ±1.

For an integer relation, enter ln(2), ln(3) and ln(6) with 40 digits: the tool returns 1, 1, −1, meaning ln 2 + ln 3 − ln 6 = 0. For a minimal polynomial, enter `sqrt(2)+sqrt(3)` with degree 4 and 50 digits: you get x^4 − 10x^2 + 1 = 0, as mpmath.findpoly does. Enter 1, pi and e instead and the tool says it finds nothing convincing, which is the right answer.

## Limits

- fplll and Sage have faster floating-point and heuristic code (pruned enumeration, sieving, dozens of strategies); this tool uses exact LLL and plain BKZ, good for dimensions up to about 40 to 60 and the learning, checking and small research cases.
- The exact shortest and closest vector searches are exponential; very high dimensions stop at a node limit and say so.
- The rows must be independent (a basis). Generating sets with dependent rows are not reduced to a basis here.
- Integer relations are as good as the digits you give. Use the digits you truly know.

## FAQs

**What is LLL used for?** Factoring polynomials, finding integer relations and minimal polynomials, breaking weak public-key systems, simultaneous Diophantine approximation, and as the first step of nearly every lattice algorithm.

**Why does the first vector not always come out shortest?** LLL only guarantees a short first vector within a factor. Use BKZ or the Shortest vector job for the exact one.

**Can I reduce a basis with huge entries?** Yes. The arithmetic is exact. Time grows with the size of the numbers and the dimension.

**Is my data uploaded?** No. Everything runs in your browser.
