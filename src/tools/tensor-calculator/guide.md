---
name: Tensor calculator
num: 3322
shelf: science
code: T1299
section: relativity-and-gravitation
title: "Tensor calculator: Christoffel symbols, Riemann, Ricci and Einstein tensors for any metric"
summary: "Type coordinates and a metric and get exact Christoffel symbols, the Riemann and Ricci tensors, the Ricci scalar, the Einstein tensor, the Kretschmann scalar and the geodesic equations, as LaTeX, each checked numerically."
seoTitle: "Tensor calculator: Christoffel, Riemann, Ricci, Einstein"
status: live
ads: true
order: 3322
icon: sigma
works: offline
updated: 2026-12-08
related: [schwarzschild-orbits, spacetime-diagram, tensor-fields, symbolic-algebra, gw-chirp, elastic-tensor, geometric-algebra]
sources:
  - "Misner, C. W., Thorne, K. S. and Wheeler, J. A. (1973), Gravitation, W. H. Freeman: the sign and index conventions used here (R^a_bcd = ∂_c Γ^a_db − ..., R_bd = R^a_bad, G_ab = R_ab − R g_ab / 2). Carroll, S. M. (2004), Spacetime and Geometry, Addison-Wesley, chapters 3 and 7 for the example metrics."
  - "Checked against sympy for 12 metrics (sphere, polar plane, Schwarzschild, FLRW, Reissner-Nordström, de Sitter, Gödel, Kasner-type, and metrics with sqrt, ln, atan, sinh and off-diagonal terms): every Christoffel, Riemann, Ricci and Einstein component, R and K agree to better than 1e-9 at a test point."
  - "Reference values: Schwarzschild Kretschmann scalar 48M²/r⁶, 2-sphere R = 2/a², de Sitter R = 12/L²; all reproduced exactly."
flow:
  - { icon: pencil, label: "Metric" }
  - { icon: sigma, label: "Exact" }
  - { icon: check, label: "Checked" }
  - { icon: copy, label: "Copy" }
---

## What it does

General relativity starts with a metric and ends with curvature. This tool does the everyday jobs people open Mathematica with xAct or GRTensor, or Maxima's ctensor, for. Enter 2 to 4 coordinates and the metric (a diagonal list or a full symmetric matrix, with entries written as formulas) and it returns, in exact symbolic form, the **Christoffel symbols**, the **Riemann** and **Ricci** tensors, the **Ricci scalar**, the **Einstein tensor**, the **Kretschmann scalar** and the **geodesic equations**, typeset as maths, with Copy as LaTeX and as a SymPy script.

Every answer is also **checked numerically**: the tool takes the metric at a random point, differentiates it by finite differences, rebuilds all the curvature numbers and compares them with the symbolic result. You see "Checked numerically" or a warning. It works out whether the space is flat, Ricci-flat or an Einstein space.

Follow particles in the result with [[schwarzschild-orbits]], draw light cones with the [[spacetime-diagram]], and tidy an expression with [[symbolic-algebra]].

## How to use it

1. Pick an example (Schwarzschild, 2-sphere, polar plane, FLRW, Reissner-Nordström, de Sitter) or type your own coordinates, such as `t, r, θ, φ`.
2. Choose diagonal (one entry per coordinate) or a full symmetric matrix (one row per line, entries separated by commas).
3. Type formulas with + - * / ^, sin, cos, tan, exp, ln, sqrt, atan, asin, acos, sinh, cosh. Any other letter is a constant. Write `a(t)` for an unknown function of one coordinate.
4. Results update after you stop typing. Copy all as LaTeX, copy the SymPy script, or download the components as CSV; PDF and Word reports are available.

## What each result means

- **Christoffel symbols** Γ^a_bc: how the coordinate basis changes from point to point; only non-zero ones are listed.
- **Riemann tensor** R^a_bcd: curvature itself; zero everywhere exactly when the space is flat.
- **Ricci tensor and scalar**: Riemann contracted once and twice; in four dimensions Einstein's equations tie G_ab to matter.
- **Kretschmann scalar** K: a coordinate-independent curvature size; a real singularity has K → ∞.
- **Geodesic equations**: ẍ^a + Γ^a_bc ẋ^b ẋ^c = 0, the paths of free fall.

## The method

The metric entries are turned into exact rational functions of the coordinates, the constants and functions such as sin θ, treated as extra variables with known derivatives. Fractions are cancelled with a polynomial gcd, and sin² + cos² = 1 (and cosh² − sinh² = 1) is applied as a rewriting rule so trigonometric terms collapse. Christoffel symbols come from ½ g^ad (∂_b g_dc + ∂_c g_db − ∂_d g_bc), Riemann from the usual derivative and product terms, K from R^ab_cd R^cd_ab. The numerical check uses fourth-order central differences.

## Worked example

Schwarzschild, `-(1-2M/r), 1/(1-2M/r), r^2, r^2 sin(θ)^2`: Γ^r_tt = M(r − 2M)/r³, Γ^t_tr = M/(r(r − 2M)), the Ricci tensor is zero, and K = 48M²/r⁶, so at r = 6M it is 1/(972 M⁴). The 2-sphere `a^2, a^2 sin(θ)^2` gives R = 2/a². Both match sympy.

## Fractional powers

Powers with a fixed fraction work: `r^(1/3)`, `M^(2/3)`, `r^(-2/3)`, `(1+r^2)^(1/3)` and `cbrt(r)`. A cube root (or fourth, fifth, and so on, up to the twelfth) is kept as an exact object g with g³ = the thing under the root, so g³ turns back into r, derivatives come out as exact fractions (d/dr of r^(1/3) is g/(3r)), and the Ricci scalar prints with `root(r, 3)` in the Python (sympy) form and a cube-root sign in LaTeX. The preset "Regular black hole with M^(2/3)" is f = 1 − (2M/r) exp(−aM^(2/3)/r²), whose Ricci scalar 4aM^(5/3)(2aM^(2/3) − r²)e^(−aM^(2/3)/r²)/r⁷ matches the form published in a 2025 paper. Because g³ and r are the same number, two exact forms of one answer can look different (for example r/g and g²); the finite-difference check below the result is the safeguard, and the research checks compare five fractional-power metrics with sympy to 1e-9. Roots are taken as the positive real root, so keep r positive.

## Limits

Mathematica packages handle abstract index notation, Weyl and Petrov classification, perturbations, and arbitrary functions of several variables; this tool takes explicit metrics. Kerr is not a preset because it takes minutes in the browser (you can still type it; use Stop if it runs long). Powers must be whole numbers or fractions with a denominator up to 12 (not a variable or a decimal like 0.3333), and unknown functions must depend on one coordinate.

## FAQs

**Why "Division by zero"?** A metric entry has a zero denominator, for example 1/0.

**The numerical check warns; is the result wrong?** Usually the random point is near a singularity. Edit a constant and run again.

**Which sign convention?** MTW: signature as you type it, R^a_bcd = ∂_c Γ^a_db − ∂_d Γ^a_cb + ΓΓ − ΓΓ, R_bd = R^a_bad.

**Is anything sent anywhere?** No; it runs in your browser and works offline.
