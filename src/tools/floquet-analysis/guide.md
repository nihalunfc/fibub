---
name: Floquet analysis
num: 3967
shelf: science
code: T1668
section: classical-mechanics
title: "Floquet analysis: multipliers, Mathieu stability chart and parametric resonance online"
summary: "Floquet multipliers, exponents and stability for linear periodic systems x' = A(t)x, with a stability map, the Mathieu (Ince-Strutt) chart, Hill, Kapitza and damped parametric oscillators."
status: live
ads: true
order: 3965
icon: sliders
works: offline
updated: 2026-12-08
related: [ode-solver, chaos-explorer, poincare-sections, chebyshev-solver, coupled-oscillators, eigen-visualiser]
sources:
  - "G. Floquet, Sur les équations différentielles linéaires à coefficients périodiques, Ann. Sci. École Norm. Sup. 12 (1883)."
  - "M. Abramowitz and I. A. Stegun, Handbook of Mathematical Functions, chapter 20: Mathieu functions and their characteristic values."
  - "N. W. McLachlan, Theory and Application of Mathieu Functions (1947); L. D. Landau and E. M. Lifshitz, Mechanics, section 27: parametric resonance and the pendulum with a vibrating pivot."
  - "J. R. Dormand and P. J. Prince, A family of embedded Runge-Kutta formulae, J. Comput. Appl. Math. 6 (1980)."
flow:
  - { icon: sliders, label: "Type A(t)" }
  - { icon: curve, label: "Multipliers" }
  - { icon: check, label: "Stability" }
---

## What it does

Many systems are driven periodically: a pendulum whose pivot is shaken, a particle in an ion trap, a swing pumped by a child, a star in a periodic potential, an electrical circuit with a modulated capacitor. When the equations are linear with periodic coefficients, x' = A(t)x with A(t+T) = A(t), Floquet theory says everything about stability sits in one matrix, the monodromy matrix M, which carries any solution forward by one period. Its eigenvalues, the Floquet multipliers, tell you whether solutions grow, decay or stay bounded. The usual way to get them is a short script that integrates the equation over one period; this tool does that job in the browser, with no scripting.

Type the entries of A(t) as formulas in t and your own parameters, give the period, and you get the monodromy matrix, the multipliers and exponents, a stability verdict, Floquet modes, the solution over many periods, and a two-parameter stability map. For the Mathieu equation x'' + (a − 2q cos 2t) x = 0 the map is the classic Ince–Strutt chart with the characteristic curves a_n(q) and b_n(q) drawn on it and your point marked. Examples include Hill's equation, the Meissner square wave, the inverted pendulum with a vibrating pivot (Kapitza), a damped parametric oscillator and a 4 × 4 coupled pair. To integrate the same equation from any starting point use the [[ode-solver]], to explore what nonlinearity adds see the [[chaos-explorer]], and for Mathieu eigenvalue problems on an interval try the [[chebyshev-solver]].

## How to use it

1. Pick an example or choose the size n and type A(t): one formula per entry, using t, pi and your parameters (empty means 0). A second-order equation x'' + c x' + θ(t) x = 0 is the 2 × 2 matrix [[0, 1], [−θ, −c]].
2. List the parameters as name = value (for example a = 1, q = 0.4) and give the period T as a formula (it may use the parameters, such as 2*pi/W).
3. Read the verdict, the multipliers (in a table and on the unit circle), the monodromy matrix and the checks. Choose which multiplier's Floquet mode to draw.
4. Set the stability map's two parameters and ranges; the map recomputes as you change them, and a dot shows where your current parameters sit.

## What each setting does

- **Multipliers ρ** are the eigenvalues of M. If all |ρ| ≤ 1 the system is stable; if one has |ρ| > 1 it is unstable. A multiplier exactly on the unit circle means neutral stability, which is where parametric resonance tongues begin and end.
- **Exponents μ = ln ρ / T**: the real part is the growth rate, the imaginary part is the frequency modulo 2π/T. A negative real multiplier means the solution flips sign each period (period doubling).
- **Floquet mode**: the solution is x(t) = e^{μt} p(t) with p periodic; the plot shows p over one period.
- **Split the period into pieces**: the integrator restarts at the end of each piece; use it when A(t) jumps (a square wave jumps twice per period, so use 2).
- **Stability map**: for each parameter pair a monodromy matrix is computed with RK4 (150 steps per period) and coloured green if stable, red if unstable (darker means faster growth).

## Method

The fundamental matrix Φ(t) with Φ(0) = I solves Φ' = A(t)Φ; the monodromy matrix is M = Φ(T). It is integrated with the Dormand–Prince 5(4) pair with tolerances 10⁻¹¹ (relative) and 10⁻¹³ (absolute), together with ∫tr A dt so that Liouville's formula det M = exp(∫₀ᵀ tr A dt) can be checked. For constant A, M = exp(AT). The Mathieu characteristic values are the eigenvalues of the symmetric tridiagonal matrices from the Fourier recursions of ce_n and se_n (even and odd, period π or 2π), found by Sturm bisection; the stable regions lie between b_n(q) and a_n(q) of the next index: a₀ < a < b₁, a₁ < a < b₂, and so on. For the pendulum with a vibrating pivot of amplitude A and frequency Ω the Mathieu parameters are a = ∓4g/(LΩ²) (minus for the inverted pendulum) and q = 2A/L, so the inverted position is stable when approximately (AΩ)² > 2gL.

## Worked example

The first example is the Mathieu equation with a = 1 and q = 0.4. Integrating over T = π gives M = [[−1.19648, −0.65644], [−0.65745, −1.19648]], multipliers ρ = −1.853428 and −0.539541 (their product is 1, as det M = 1 requires), so the system is unstable with growth rate ln(1.853428)/π = 0.1964. It sits inside the first tongue, between b₁(0.4) = 0.5810 and a₁(0.4) = 1.3790. Changing a to 2 gives trace M = −0.7026, |trace| < 2, multipliers e^{±iφ} with cos φ = −0.3513, and the verdict stable (neutral). For the inverted pendulum (w0 = 1, r = A/L = 0.1, W = 20) the multipliers lie on the unit circle: stable, as the Kapitza condition W > √2·w0/r = 14.1 says. The reference values for the monodromy matrix, characteristic values and matrix exponentials were computed with scipy.

## Limits

This is Floquet analysis of the linearised equation; it does not follow nonlinear motion, find periodic orbits, or compute Floquet multipliers of a nonlinear limit cycle (linearise first, or use the [[poincare-sections]] and the [[ode-solver]]). Matrices up to 5 × 5 are supported. Square waves and other discontinuities need the period split at the jumps. The stability map classifies each cell from a fixed-step integration, so cells very close to a boundary can be misjudged; the multipliers table uses the accurate adaptive integrator.

## FAQs

**What does "stable (neutral)" mean?** All multipliers lie on the unit circle: solutions neither decay nor grow, which is the normal case for undamped systems. Any damping moves the multipliers inside the circle.

**Why are the multipliers real and negative in the first tongue?** At a resonance a = n² the solution changes sign after each period for odd n, so the multipliers are negative; the larger one gives the growth.

**Can I use a different period than the drive?** Yes: any common period works, for instance 2π/W for a drive cos(Wt); using a multiple of the true period gives the powers of the multipliers.

**How do I get Hill's equation?** Choose the Hill example and edit θ(t); the Mathieu equation is the case with a single cosine.
