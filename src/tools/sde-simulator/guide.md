---
name: SDE simulator
num: 3348
shelf: science
code: T1325
section: applied-mathematics
title: "SDE simulator: Brownian motion, Ornstein-Uhlenbeck, geometric Brownian motion and your own (free)"
summary: "Simulate stochastic differential equations with thousands of paths, see the spreading density next to its Fokker–Planck equation, compare with exact means and variances, and measure Euler versus Milstein error."
seoTitle: "Stochastic differential equation simulator, online"
status: live
ads: false
order: 3348
icon: sliders
works: offline
updated: 2026-12-07
related: [distribution-explorer, ode-solver, chaos-explorer, pde-explorer, numerical-methods, equation-atlas, delay-equations, neural-fields, branching-processes, fokker-planck]
sources:
  - "Euler–Maruyama and Milstein schemes: Kloeden and Platen, Numerical Solution of Stochastic Differential Equations (Springer, 1992). Strong order 1/2 and 1."
  - "Exact moments: Brownian motion, Ornstein–Uhlenbeck and geometric Brownian motion (Oksendal, Stochastic Differential Equations, 6th ed., chapter 5); Cox, Ingersoll and Ross, Econometrica 53 (1985) for the CIR mean and variance. Fokker–Planck equation from Risken, The Fokker–Planck Equation (Springer, 1989)."
  - "Super-linear drifts and Euler: Hutzenthaler, Jentzen and Kloeden, Proc. R. Soc. A 467 (2011)."
  - "Checked in tests/eqviz2/sde-simulator.mjs: mean and variance of Brownian motion, OU, GBM and CIR; mass conservation and Gaussian shape of the Fokker–Planck solver; measured strong orders 0.5 and 1."
flow:
  - { icon: pencil, label: "Equation" }
  - { icon: sliders, label: "Settings" }
  - { icon: curve, label: "Watch" }
  - { icon: target, label: "Break it" }
---

## What it does

A stochastic differential equation (SDE) is an ordinary equation with random kicks added: dX = a(t, X) dt + b(t, X) dW. The drift a is the steady push, the noise b the size of the kicks, and dW the kick itself (Brownian motion, a random number of size √dt each step). SDEs model share prices, interest rates, particles in a fluid, neurons and populations.

This tool simulates thousands of paths at once and draws three views of the same thing: the paths themselves, the density of where they are over time (a histogram per moment) and the Fokker–Planck equation, which is the same density worked out directly by solving a differential equation with no random numbers. When the two pictures agree you have seen that an SDE and its Fokker–Planck equation are the same object. Where the answer is known (Brownian motion, Ornstein–Uhlenbeck, geometric Brownian motion, CIR) the exact mean, variance and density are drawn too. For the bell curves and lognormals that appear see [[distribution-explorer]]; for the noise-free version of any equation try the [[ode-solver]]; for heat flow, which is the Fokker–Planck equation of Brownian motion, see the [[pde-explorer]].

## How to use it

1. Pick an example or type your own drift and noise using t, x and the slider names shown.
2. Set the start x₀, the end time, the number of paths and time steps. Choose Euler–Maruyama or Milstein.
3. Drag the time slider (or tap any picture) to look at one moment: histogram, Fokker–Planck curve and exact density.
4. Press "New paths" to see the run-to-run scatter; the seed makes a run repeatable.

## What each setting does

- **Drift** a(t, x): where X is pushed on average. **Noise** b(t, x): the size of the random kicks (constant, or proportional to x as for prices).
- **Paths**: more paths make the histogram smoother; the statistical error of the average falls like 1/√paths.
- **Time steps**: smaller steps follow the equation more closely. The default is 500.
- **Euler–Maruyama** is the simplest scheme (strong order ½); **Milstein** adds a correction using b′ and reaches order 1 for scalar equations.
- **Itô convention**: the equation is read in the Itô sense (the noise at the start of the step), which is what finance and most statistics use.

## Worked example

Ornstein–Uhlenbeck: dX = 1.5 (1 − X) dt + 0.6 dW from X = −1. After t = 2 the exact mean is 1 + (−1 − 1) e^(−3) = 0.9004 and the exact variance 0.6²/(2 × 1.5) (1 − e^(−6)) = 0.1197. The cloud of paths narrows onto a bell curve at 1 of that width, and the Fokker–Planck solution lies on top of the histogram. Geometric Brownian motion with μ = 0.1, σ = 0.4 and X₀ = 1 has mean e^(0.1 t) and a lognormal density, so the typical path (the median) ends below the mean.

## What the broken examples show

Euler with too large a step on a strong restoring force (−x³) overshoots and every path explodes. A CIR rate with σ² above 2κθ really does hit zero and the Euler step then takes the square root of a negative number: those paths are counted as lost. A drift like X² has a true finite-time explosion. In all cases the tool counts and tells you.

## FAQs

**Why are my averages not exactly the exact values?** A finite number of paths has a statistical error of about σ/√N; the tool shows the standard error and turns the status pill amber only beyond 4 standard errors.

**Does it handle several noise sources or several variables?** No: one variable, one Brownian motion.

**Is the Fokker–Planck solution exact?** It is a conservative finite-volume solution (Crank–Nicolson) on 360 cells, so total probability stays 1 except where the density leaves the picture. Narrow or very sharp densities need a finer grid than 360 cells.
