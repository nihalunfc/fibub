---
name: Integral equations
num: 3349
shelf: science
code: T1326
section: applied-mathematics
title: "Integral equations: Volterra, Fredholm and Abel equation solver with iteration steps (free)"
summary: "Solve Volterra and Fredholm integral equations directly and by iteration with every pass drawn, find the characteristic values, and see why first-kind equations (deblurring, Abel) are ill-posed: noise explodes until you regularise."
seoTitle: "Integral equation solver: Volterra, Fredholm, Abel, online"
status: live
ads: false
order: 3349
icon: sigma
works: offline
updated: 2026-12-07
related: [numerical-methods, ode-solver, riemann-sums, function-grapher, special-functions, equation-atlas, transform-visualiser, fractional-derivatives]
sources:
  - "Methods: Nyström method with Gauss–Legendre quadrature and the trapezoid rule for Volterra equations (Atkinson, The Numerical Solution of Integral Equations of the Second Kind, Cambridge 1997; Press et al., Numerical Recipes, chapter 19). Tikhonov regularisation, truncated SVD and the discrepancy principle: Hansen, Discrete Inverse Problems (SIAM 2010)."
  - "Abel's equation (1823) and the half-derivative inversion y = (1/π) d/dx ∫ g(t)/√(x−t) dt: Polyanin and Manzhirov, Handbook of Integral Equations (CRC, 2nd ed. 2008), section 1.1; Fredholm alternative and characteristic values: Courant and Hilbert, Methods of Mathematical Physics, vol. 1, chapter 3."
  - "Checked in tests/eqviz2/integral-equations.mjs: Volterra with known solutions eˣ and sin x, Picard iterates equal to Taylor polynomials, the Fredholm solution 3x/(3−λ), characteristic values (π/2)² and (3π/2)² for min(x, t), singular values of a Gaussian blur, and Abel pairs xᵖ and B(p+1, ½) xᵖ⁺¹ᐟ²."
flow:
  - { icon: pencil, label: "Kernel" }
  - { icon: sliders, label: "Settings" }
  - { icon: curve, label: "Passes" }
  - { icon: target, label: "Break it" }
---

## What it does

In an integral equation the unknown function sits inside an integral: y(x) = f(x) + λ ∫ K(x, t) y(t) dt. The kernel K says how much the value at t influences the value at x. In a **Volterra** equation the integral runs from 0 up to x (the past influences the present, as in memory and population models); in a **Fredholm** equation it runs over a fixed interval (everything influences everything, as in radiation and potential problems). When y appears only inside the integral (the **first kind**) the equation is usually *ill-posed*: tiny errors in the data make huge errors in the answer. Abel's equation (1823, the tautochrone) and image deblurring are the classic examples.

The tool solves each kind directly, and for the second kind it also draws every pass of the iteration y₍ₖ₊₁₎ = f + λ ∫ K y₍ₖ₎ so you can watch it converge or run away. It shows the characteristic values of the kernel (the λ where the equation has no unique solution), the singular values behind the ill-posedness, and compares with an exact solution whenever you give one. Before this, [[numerical-methods]] explains the quadrature rules used; [[ode-solver]] covers the differential equations that many Volterra equations are disguised as; [[riemann-sums]] shows what the integral itself is.

## How to use it

1. Pick a kind (Volterra, Fredholm, First kind, Abel) and an example, or type your own kernel K(x, t) and right-hand side f(x) with x, t and the slider letters (λ is written lam).
2. Move λ, the interval and the grid. For the second kind, move "Iteration passes shown" to see the series build up.
3. For the first kind and Abel, set the noise, then use the regularisation slider (α) or press "Suggest α": it picks the smallest α for which the fit is as bad as the noise, the discrepancy principle.
4. Tap the graph to read values. Download a PNG or the numbers as CSV.

## What each setting does

- **λ**: the strength of the integral term. Too large and the iteration diverges, and at certain values the equation has no unique solution.
- **Grid**: number of Gauss–Legendre points (Fredholm), steps (Volterra) or cells (Abel). Smooth kernels need only 20 to 40 Gauss points.
- **Iteration passes**: how many passes of y₍ₖ₊₁₎ = f + λ K y₍ₖ₎ are drawn (pass 0 is f).
- **Noise**: the relative size of random error added to the data g in first-kind problems.
- **Tikhonov α**: damps the directions that only carry noise. Too small: noise explodes. Too large: the answer is washed out.
- **Truncated SVD**: instead keeps only the first k singular directions.

## Worked example

Take y(x) = x + λ ∫₀¹ x t y(t) dt. Write c = ∫₀¹ t y dt; then y = x (1 + λ c) and c = (1 + λ c)/3, so c = 1/(3 − λ) and y = 3x/(3 − λ). For λ = 1, y = 1.5 x. The iteration multiplies its error by λ/3 each pass: for λ = 1 the 10th pass changes the answer by 10⁻⁵; for λ = 4 it multiplies by 4/3 and diverges, although the exact solution y = −3x is perfectly fine and the direct solve finds it. At λ = 3 the equation has no solution at all: 3 is the characteristic value of this kernel.

## What the broken examples show

Divergent iteration with a fine equation (λ beyond the first characteristic value); a singular system at a characteristic value (the Fredholm alternative); deblurring where even the 10⁻¹⁶ rounding error of the computer is magnified by a condition number of about 10¹⁷; and Abel's equation, which is a half-derivative of the data and so amplifies noise by a factor that grows with the resolution.

## FAQs

**Why does the Volterra iteration always converge?** The integral runs only up to x, so each pass gains a factor of about (λ K x)/k for pass k: a factorial in the denominator beats any λ.

**What is the difference between direct solution and iteration?** The direct solve turns the equation into a matrix equation (Nyström). The iteration is the Neumann series; it is slower and needs |λ|·(spectral radius) < 1, but it is the way the equation is often analysed.

**Can I trust the regularised answer?** It is the best compromise between fit and noise, but it is a different answer from the exact one. The tool shows the error against the true y so you can see the cost.

**What does it not do?** Kernels that are singular other than Abel's, equations in two or more variables, or non-linear integral equations are not covered.
