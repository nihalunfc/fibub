---
name: Random polynomials
num: 3635
shelf: science
code: T1511
section: pure-mathematics
title: "Random polynomials: see where the roots of random polynomials land in the complex plane (free)"
summary: "Draw the complex roots of many random polynomials (Littlewood plus-or-minus-one fractal, Kac circle, Weyl and elliptic ensembles or your own rule), count real roots against theory, and see how tiny coefficient changes wreck the roots of Wilkinson's polynomial."
seoTitle: "Random polynomial roots in the complex plane"
status: live
ads: false
order: 3635
icon: chart
works: offline
updated: 2026-12-08
related: [complex-plotter, series-lab, equation-atlas, function-grapher, galois-solvability, polynomial-zeros]
sources:
  - "Kac (1943) On the average number of real roots of a random algebraic equation; Edelman and Kostlan (1995) How many zeros of a random polynomial are real? Bulletin of the AMS 32; Hughes and Nikeghbali (2008) on the zeros of random polynomials clustering at the unit circle."
  - "Littlewood polynomial pictures after Borwein and Jorgenson; Wilkinson (1964) Rounding Errors in Algebraic Processes, the polynomial with roots 1 to 20 and the change of 2^-23 in one coefficient."
  - "Roots by the Aberth-Ehrlich iteration. Checked in tests/eqviz2/random-polynomials.mjs: known roots, residuals, the Kac integral against simulation, sqrt(n) real roots for the elliptic ensemble, density 1/pi for the Weyl ensemble, the 1/2 < |z| < 2 ring for plus-or-minus-one coefficients, and Wilkinson's perturbed roots 16.7308 +- 2.8126i and 10.0953 +- 0.6435i."
flow:
  - { icon: sliders, label: "Pick type" }
  - { icon: play, label: "Sample" }
  - { icon: search, label: "Zoom roots" }
  - { icon: check, label: "Compare" }
---

## What it does

Every polynomial of degree n has exactly n roots in the complex plane. For a polynomial with random coefficients, where do they land? The answer is one of the surprises of probability: the roots are not spread anywhere at random but form striking patterns. With bell-curve (Kac) coefficients they pile up around the unit circle |z| = 1. With coefficients that are randomly +1 or −1 (Littlewood polynomials) they form a delicate fractal-looking figure, with a thick ring and ragged bumps near some of the roots of unity. With the Weyl ensemble they fill a disc evenly, and with the elliptic ensemble they spread uniformly over the Riemann sphere.

This tool draws the roots of hundreds or thousands of random polynomials at once, counts how many are real, compares that with the theory (about (2/π) ln n + 0.63 real roots for Kac, exactly √n for the elliptic ensemble) and lets you zoom in. A second mode takes a polynomial of your own and nudges one coefficient to show how sensitive its roots are. To explore one root pattern in detail use [[complex-plotter]], for the question of which polynomials can be solved at all see [[galois-solvability]], and for a single polynomial's roots [[polynomial-zeros]].

## How to use it

1. Pick an example, or choose the kind of coefficients.
2. Set the degree n and how many polynomials to draw. Press **New random sample** for a different draw (it changes the seed, so a sample can be repeated by typing the same seed).
3. Tap the picture to zoom in where the roots crowd. Tap a single dot to read its value. **Reset view** zooms out again.
4. For a typed rule such as `g/k`, each coefficient aₖ is that formula with k the power, n the degree, g a fresh bell-curve number, s a random sign and u a random number from 0 to 1.
5. For **My own fixed polynomial** type the coefficients highest power first, then choose a power and a change Δ. Grey rings are the roots before the change, orange dots after.

## What each setting does

- **Kac**: coefficients from the standard bell curve. Roots hug the unit circle; few are real.
- **Littlewood**: coefficients +1 or −1 at random. All roots lie in ½ < |z| < 2.
- **0 or 1**: coefficients 0 or 1; the roots spread inside a curved region.
- **Weyl**: bell curve divided by √(k!). Roots fill a disc of radius about √n with constant density 1/π.
- **Elliptic**: bell curve times √(binomial). Roots are uniform on the sphere, so about n/2 are inside the unit circle.
- **Degree and count**: more polynomials make the picture smoother; to stay quick the number is capped so that the total number of roots is at most 150000.

## Worked example

Take degree n = 50 and the Kac ensemble. The exact expected number of real roots (the Edelman–Kostlan integral) is 3.13, and the large-n formula (2/π) ln 50 + 0.6257 gives 3.12. With 100 polynomials the tool's average comes out close to 3, and most roots lie within 0.05 of the unit circle. At degree 200 the expected number of real roots is only 4.0, even though the polynomial has 200 roots: very few land on the real axis.

## When it breaks

Three examples show where root finding itself fails. **Wilkinson's polynomial** (x − 1)(x − 2)···(x − 20) has the roots 1 to 20, but changing the coefficient −210 of x¹⁹ by just −2⁻²³ (about 1.2 × 10⁻⁷) turns ten of the roots complex: 16.73 ± 2.81i, 10.10 ± 0.64i and so on. **A repeated root**, (x − 1)⁸, is moved to a circle of radius 0.32 by a change of 0.0001: the root moves as the eighth root of the error. And the **degree 25 Wilkinson polynomial** has coefficients above 10²⁵, which a double-precision number cannot hold exactly, so merely rounding them already scatters the roots. In each case the equation is perfectly well defined; it is the roots that are extremely sensitive to the coefficients (an ill-conditioned problem).

## FAQs

**Why do roots go to the unit circle?** For a random polynomial the terms are of similar size when |z| is near 1, so the sum has the best chance of cancelling to zero only there. Far from the circle one term dominates.

**How are the roots found?** By the Aberth–Ehrlich iteration, which refines all n roots together. The checks compare the answers against exact examples and against the residual p(z) at each root.

**Are the "real" roots exactly real?** A root is counted as real when its imaginary part is below one part in 10⁸ of its size.

**Is anything stored or sent?** No. Everything is computed on your device.
