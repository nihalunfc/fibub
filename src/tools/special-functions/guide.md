---
name: Special functions
num: 3302
shelf: science
code: T1283
section: applied-mathematics
title: "Special functions: plot and evaluate Gamma, Bessel, Airy, Legendre, zeta, Lambert W and more (free)"
summary: "Plot and evaluate 30 special functions of mathematical physics (Gamma, Bessel, Airy, Legendre, Hermite, zeta, Lambert W, elliptic integrals and more) with an order slider, poles and zeros marked, a value table, 12-digit copy and PNG or CSV download."
seoTitle: "Special functions calculator and plotter, online"
status: live
ads: false
order: 3302
icon: sigma
works: offline
updated: 2026-12-07
related: [function-grapher, numerical-methods, distribution-explorer, ode-solver, symbolic-algebra, complex-plotter, series-lab, pde-explorer, equation-atlas, fractional-derivatives, integral-equations, functional-equations, drum-modes, precision-calculator, orthogonal-polynomials]
sources:
  - "Algorithms: Lanczos approximation for Gamma; Temme's method and Steed's continued fractions for Bessel functions (as in Numerical Recipes, 3rd edition, section 6.7); Euler-Maclaurin summation for zeta (DLMF 25.2); arithmetic-geometric mean for elliptic integrals (DLMF 19.8)."
  - "Checked against published values from the NIST Digital Library of Mathematical Functions (dlmf.nist.gov) and Abramowitz and Stegun, for example J0(1) = 0.7651976865579666, Gamma(1/2) = sqrt(pi), zeta(2) = pi^2/6, and the first zeros of zeta on the critical line (14.1347, 21.0220, 25.0109)."
flow:
  - { icon: search, label: "Pick one" }
  - { icon: sliders, label: "Set order" }
  - { icon: curve, label: "See graph" }
  - { icon: copy, label: "Copy value" }
---

## What it does

Special functions are the named functions that keep turning up when you solve equations from physics and engineering: the Gamma function that extends factorials, Bessel functions for waves in cylinders, Airy functions for rainbows, Legendre and Hermite polynomials for atoms, the Riemann zeta function for prime numbers, and many more. This tool plots them, evaluates them to 12 significant figures and tells you plainly where each one comes from.

Pick a function from the list and the graph appears. Each function shows its **defining equation** in one line (the differential equation, integral or series it comes from) and a note on **where it appears in science**. Functions with an order or degree have a slider: Bessel functions accept real orders such as 0.5 or 2.7, the polynomials take whole degrees. The tool marks poles (where the function blows up) with dashed lines, zeros with open circles, and shades the stretches where the function is not defined, such as Y₀(x) for x ≤ 0 or the Lambert W function below −1/e. Use it next to [[function-grapher]] when you need your own formula, [[distribution-explorer]] for the probability side of Gamma, Beta and erf, and [[ode-solver]] to see the differential equations that define these functions.

## How to use it

1. Choose a function. Move the order slider, or type an exact value in the box beside it.
2. Set the range with x from and x to, or use + and − to zoom. Fill in y from and y to to fix the vertical scale (leave them empty for automatic).
3. Tap or move over the graph to read values. Type an x under "Value at a point" to get the number to 12 significant figures, and press Copy.
4. Download the graph as a PNG, or the data as a CSV file with about 450 rows.

## What each setting does

- **Order ν, degree n, order m**: the parameter of the function. For associated Legendre functions m is limited to n.
- **x from, x to**: the plotted range. Scrolling over the graph on a computer zooms around the pointer.
- **y from, y to**: the vertical range. By default it is chosen from the middle 96 per cent of the values so that a pole does not squash the rest of the picture.
- **Special points** lists the zeros found in the range and the poles, and for zeta on the critical line the first zeros of Z(t).

## Worked example

Choose **Bessel J_ν(x)** with ν = 0. The curve starts at 1 and wiggles like a decaying cosine. Under "Special points" the first zero is x ≈ 2.4048256, the number every drum-head calculation uses for the lowest vibration mode of a circular membrane. Type 1 under "Value at a point" and the tool gives J₀(1) = 0.765197686558, matching the published table value 0.7651976865579666. Now set ν to 0.5: the curve becomes √(2/πx) sin x exactly, an elementary function, which is a handy check.

## New: incomplete gamma, Jacobi functions, hypergeometric and complex arguments
- **Incomplete gamma P(a, x) and Q(a, x)** (regularised): the chance that a gamma-distributed variable is below x, and its complement. P(1, 1) = 1 − 1/e = 0.6321; P(½, x) = erf(√x).
- **Jacobi sn, cn, dn** with the parameter m = k² and the **amplitude** am(u | m), the angle that goes in when u is the elliptic integral. At m = 0 they are sin, cos and 1; at m = 1 they are tanh, sech and sech. sn(0.5 | 0.3) = 0.47422.
- **Hypergeometric 2F1(a, b; c; x)** on the real line. Inside |x| < 1 it is the series; to the left of −1 it is continued by Pfaff's transformation, near 1 by the connection formula. x > 1 is the branch cut, so no real value is drawn there (a message in the domain note says so). 2F1(1, 1; 2; x) = −ln(1 − x)/x is a good test.
- **Complex argument** (colour maps): Γ(z), Bessel J_ν(z) and 2F1(a, b; c; z) drawn with domain colouring as in [[complex-plotter]]: hue is the direction of the value, brightness its size, black is a zero and white a pole. Type a complex number such as `1+2i` in the value box; tap the picture to read f(z). Grey means not computed (J beyond |z| = 14; 2F1 on the cut and far right of z = 1).

**Worked example.** Choose Gamma Γ(z) for complex z and type `i` as z: the box shows −0.1549 − 0.4980i. Choose Bessel J_ν(z), order 0, and type `i`: 1.2660, which is the modified Bessel I_0(1), because J_0(iy) = I_0(y).

## FAQs

**How accurate are the values?** The results are meant to be correct to about 12 to 14 digits for ordinary arguments, and are checked against published values in the site's test suite. Accuracy falls for very large arguments (Bessel and Airy beyond a few hundred, Fresnel beyond a few hundred) because rounding in the underlying arithmetic grows.

**Why does the graph stop or leave gaps?** Because the function is not defined there, or is infinite. Gamma has poles at 0, −1, −2, …, Y and K blow up at 0, E₁ is only defined for x > 0. The grey bands and dashed lines show this on purpose.

**Is the zeta function on the critical line really that simple?** Z(t) is a real function that has exactly the same zeros as ζ(½ + it), so you can see every sign change. The Riemann Hypothesis is the claim that all the non-trivial zeros of ζ lie on that line; here you can find the first dozen yourself.

**Which functions are left out?** Functions of two variables (hypergeometric with free parameters, incomplete Gamma, Jacobi elliptic functions), complex arguments (use the [[complex-plotter]] for Gamma and zeta in the complex plane) and very large orders. Nothing leaves your browser and the page works offline once loaded.
