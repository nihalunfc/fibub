---
name: Zeta explorer
num: 3613
shelf: science
code: T1389
section: pure-mathematics
title: "Zeta explorer: the Riemann zeta function, its zeros on the critical line and the primes (free)"
summary: "See the Riemann zeta function on the critical line, find its zeros, watch the spiral, colour the critical strip and rebuild the prime staircase from the zeros. Includes the pole and the series that diverges."
status: live
ads: false
order: 3613
icon: sigma
works: offline
updated: 2026-12-29
related: [complex-plotter, number-theory-toolkit, series-lab, special-functions, riemann-surfaces]
sources:
  - "Euler-Maclaurin summation for zeta(s), the functional equation, Riemann-Siegel theta and Hardy's Z function: Edwards, Riemann's Zeta Function (1974), chapters 6 and 7; NIST DLMF chapter 25."
  - "Zeros 14.134725141734693, 21.022039638771555, 25.010857580145688 ...: A. Odlyzko's published tables of zeta zeros, checked against the tool in the site's tests. Gram's law first fails at g_126, t = 282.455: Edwards chapter 6.5."
  - "Explicit formula psi(x) = x - sum x^rho/rho - ln 2pi - (1/2) ln(1 - x^-2): von Mangoldt 1895; Davenport, Multiplicative Number Theory, chapter 17."
flow:
  - { icon: sliders, label: "Pick a view" }
  - { icon: curve, label: "See zeros" }
  - { icon: pointer, label: "Tap to read" }
  - { icon: check, label: "Check" }
---

## What it does

The Riemann zeta function ζ(s) = 1 + 1/2ˢ + 1/3ˢ + … is the bridge between the whole numbers and the primes. Written for complex s it has a famous pattern: apart from the "trivial" zeros at −2, −4, −6 …, every zero that anybody has found lies on the vertical line where the real part of s is 1/2, the **critical line**. That this is always true is the Riemann hypothesis, one of the best known statements in mathematics.

This tool has five views. **Critical line** draws Hardy's Z(t), a real function with the same size as ζ(1/2 + it), so every sign change is a zero, and lists the zeros it finds (the first is t = 14.134725). Orange ticks are Gram points, where a handy rule of thumb says the zeros should be. **Spiral** draws the curve ζ(σ + it) in the plane: at σ = 1/2 it keeps passing through the origin. **Colour map** colours the complex plane by the angle and size of ζ(s) so zeros, the pole at s = 1 and the strip itself are visible. **Primes** rebuilds the staircase ψ(x) = Σ ln p over prime powers up to x from the zeros, using Riemann's explicit formula, and you choose how many zeros. **Series** shows the partial sums of 1 + 2⁻ˢ + 3⁻ˢ + … so you can see where they stop working. It does not prove anything and works for t up to about 300 in the plots (the colour map and the readouts go higher). Use it with [[complex-plotter]] for any other complex function, [[number-theory-toolkit]] for primes and [[series-lab]] for convergence of other series.

## How to use it

1. Pick an example from the list, or pick a view with the buttons. Each example has a one-line explanation under the controls.
2. Move the sliders: start height and window width choose which part of the line you look at; σ moves the spiral off the critical line; the primes view has "x" and "zeros used".
3. Tap or slide a finger over the picture. The line under it gives exact values at that point (t, Z(t), ζ, the nearest zero).
4. Download the picture as PNG, the zeros as CSV, or copy the result text.

## What each setting does

- **Start height t / Window width**: the part of the critical line you see. Zeros get denser as t grows.
- **Real part σ** (spiral): 1/2 is the critical line. Other values show curves that miss the origin.
- **Colour map shows**: the critical strip, or a wide view around the pole s = 1 with the trivial zeros.
- **Zeros used** (primes): 0 gives only the smooth part x − ln 2π; more zeros give sharper steps.
- **σ and t, Terms N** (series): the point s where you add up n⁻ˢ, and how many terms to add.

## Worked example

Pick **The first zeros** and slide over the first dip: the readout gives t ≈ 14.1347 and |ζ| near 0. Now open **Primes from zeros: ψ(x) with 10 zeros** and tap at x = 30.5: the true ψ(30.5) = ln(2329089562800) = 28.4 (that is the log of lcm(1…30)), while the ten-zero formula gives a number within a fraction of one unit of it. Ten numbers (the zeros) have encoded where the primes up to 30 sit.

## Broken and edge cases

- **The pole at s = 1.** ζ(s) ≈ 1/(s − 1) + 0.5772 near 1: it goes to infinity, shown white with a full turn of colours around it.
- **Series that diverge.** For Re s ≤ 1 the sum Σ n⁻ˢ does not converge (at s = 1 it is the harmonic series, at s = 1/2 it grows like √N). The value ζ(1/2) = −1.4604 exists only by analytic continuation. The alternating eta series converges for Re s > 0 and recovers it.
- **At a zero** the plain series wanders forever although ζ itself is 0.
- **Gram's law fails** first at g₁₂₆ (t = 282.455): a useful rule, not a theorem.
- **Explicit formula** needs many zeros at big x and overshoots at jumps (Gibbs effect).

## FAQs

**Is the Riemann hypothesis proved?** A proof made with AI, about 17 million lines of computer-checked code, was announced in November 2026, and mathematicians are still working to understand it (as of 29 December 2026). This tool cannot settle it: it only shows zeros on the line. Others have checked more than 12 trillion zeros, but a check of that kind is not a proof.

**How accurate are the zeros?** About 10 digits. They match the published tables (14.134725141734693 …) in the site's tests.

**Why does ζ exist at 1/2 if the series diverges?** Analytic continuation: ζ is extended from Re s > 1 to the whole plane (except s = 1) in the only way that keeps it complex-differentiable. The tool computes it with Euler–Maclaurin summation and the functional equation.

**Is anything uploaded?** No. Everything runs in your browser and works offline once loaded.
