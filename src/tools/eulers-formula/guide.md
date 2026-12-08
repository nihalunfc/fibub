---
name: Euler's formula
num: 4111
shelf: science
code: T1811
section: pure-mathematics
title: "Euler's formula: see e^{iθ} = cos θ + i sin θ, e^{iπ} + 1 = 0 and complex powers (free)"
seoTitle: "Euler's formula visualiser: e^iθ on the circle, free online"
summary: "Watch e^{iθ} move round the unit circle with its cos and sin shadows and as a helix, build it from (1 + iθ/n)^n and the power series, then try roots of unity, spirals and branch problems like i^i."
status: live
ads: false
order: 4111
icon: sliders
works: offline
updated: 2026-12-08
related: [complex-plotter, unit-circle, series-lab, conformal-maps, riemann-surfaces]
sources:
  - "Euler, L. (1748), Introductio in analysin infinitorum: the formula e^{ix} = cos x + i sin x."
  - "de Moivre's formula (cos x + i sin x)^n = cos nx + i sin nx; roots of unity as the corners of a regular polygon: any complex analysis text, for example Ahlfors, Complex Analysis (3rd ed., 1979), chapter 1."
  - "i^i = e^(-pi/2) = 0.2078795763507619 and the multi-valued logarithm ln z = ln|z| + i(arg z + 2 pi k): standard; see the NIST Digital Library of Mathematical Functions, section 4.2 (dlmf.nist.gov/4.2)."
  - "Checked in tests/eqviz2/eulers-formula.mjs: e^{i pi} + 1 = 0 to 2e-16, the Taylor remainder bound, the limit error theta^2/(2n), de Moivre, roots of unity (sum 0, product (-1)^(n+1)), angles adding, cos and sin from exponentials, i^i, the branch cases, and the spiral half-life ln 2/|a|."
flow:
  - { icon: pointer, label: "Pick angle" }
  - { icon: curve, label: "See circle" }
  - { icon: sliders, label: "Build it" }
  - { icon: check, label: "Try powers" }
---
## What it does

Euler's formula says that raising e to an imaginary power is a rotation: e^(iθ) = cos θ + i sin θ. The number e^(iθ) is the point on the unit circle at angle θ (in radians) from the real axis, so its horizontal shadow is cos θ and its vertical shadow is sin θ. Put θ = π, half a turn, and you land on −1, which gives the famous e^(iπ) + 1 = 0.

This page shows the formula five ways. The first card moves the point round the circle and draws it as a helix (a spring) as θ grows. The second builds e^(iθ) from two different definitions: the limit (1 + iθ/n)^n, which is n small rotations, and the power series 1 + iθ − θ²/2 − iθ³/6 ... The third shows that multiplying adds angles (so e^(iα) e^(iβ) = e^(i(α+β))) and draws the n-th roots of unity. The fourth draws the spirals e^((a+ib)t) behind every damped swing. The fifth calculates complex powers and shows where they go wrong: complex logarithms have many values, so z^w does too. To go on to whole functions of a complex variable use [[complex-plotter]], for the same circle with ordinary trigonometry see [[unit-circle]], and for series like the one here see [[series-lab]].

## How to use it

1. Type an angle in radians, drag the slider or tap π/6, π/4, π/2, π or 2π. The page reads the point, and for angles like π/3 gives the exact value.
2. Tick the box to see cos θ built as (e^(iθ) + e^(−iθ))/2: add the point and its mirror image and halve.
3. In the build card pick the limit or the series and move the slider to add pieces. The page prints the gap to the true point.
4. Move the angle sliders to multiply two points, and the roots slider to see the corners of a regular polygon.
5. In the powers card choose an example or type your own base and power, like 1+i and 2.

## What each setting does

- **Angle θ**: how far round the circle, in radians (2π is a full turn, about 6.283). Negative angles go clockwise.
- **View of the helix**: 0 shows the side view (the cos wave); 90 looks down the spring and shows the circle.
- **n or terms**: how many little rotations or how many series terms are used.
- **a and b**: a is the decay (negative) or growth (positive) rate, b the turning rate in radians per unit time.
- **Base and power**: type numbers like 2, −1, i, 1+2i, 1/3, pi or e. The list shows the principal value (k = 0) and the branches k = −2 to 2.

## Worked example

Take θ = 2 and the limit method. With n = 60 each step turns by arctan(2/60) = 0.03332 and stretches by about 1.0006, and after 60 steps the end point is within about θ²/(2n) = 0.0333 of e^(2i) = −0.41615 + 0.90930i. With 15 series terms the sum already matches to eight decimal places. For the roots card, n = 5 gives corners 72 degrees apart; they add to 0 and multiply to 1. And i^i: ln i = iπ/2, so i^i = e^(i · iπ/2) = e^(−π/2) = 0.20788, a real number.

## What can go wrong

- **(e^(2πi))^(1/2).** e^(2πi) = 1, so the answer should be the square root of 1, which is +1 or −1. Using the principal log gives +1; using the exponent rule (e^z)^w = e^(zw) gives e^(πi) = −1. The rule only holds on one branch.
- **(−1)^(1/3) has three answers**: 0.5 + 0.866i (what a computer's principal power gives), −1 (the real cube root) and 0.5 − 0.866i.
- **Irrational powers** such as i^π have infinitely many different values, one for each k.
- **Floating point.** On a computer e^(iπ) + 1 is 1.2246e−16 i, not 0, because π cannot be stored exactly.

## FAQs

**Why radians?** The formula only works if the angle is measured as arc length on the unit circle. In degrees you would need e^(iθπ/180).

**Is Euler's formula proved or defined?** It follows from the power series: put ix into the series for e^x and the real terms are the series of cos x and the imaginary terms those of sin x.

**What does the helix show?** Plot θ along an axis and the point (cos θ, sin θ) for each θ: it is a spring. Looked at from the side you see cos (or sin); from the end you see the circle.

**What can't it do?** It works with principal values and five branches; it is not a general complex calculator and does not do symbolic algebra.
