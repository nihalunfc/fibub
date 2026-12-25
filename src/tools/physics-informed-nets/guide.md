---
name: PINN playground
num: 3360
shelf: science
code: T1337
section: applied-mathematics
title: "PINN playground: train a physics-informed neural network on an ODE or PDE (free)"
summary: "Watch a tiny neural network learn y' = -y, a spring and a cooling rod from the equation alone, side by side with the exact answer, and see where it fails: stiff, fast-wave and missing-condition cases."
status: live
ads: false
order: 3360
icon: sliders
works: offline
updated: 2026-12-07
related: [ode-solver, pde-explorer, numerical-methods, function-grapher, equation-atlas, chaos-explorer, equation-finder, neural-fields]
sources:
  - "Physics-informed neural networks: Raissi, Perdikaris and Karniadakis (2019), Journal of Computational Physics 378, 686."
  - "Spectral bias of networks: Rahaman et al. (2019), On the spectral bias of neural networks, ICML. Failure modes of PINNs: Krishnapriyan et al. (2021), NeurIPS."
  - "The network, its derivatives and its gradients are written by hand in src/lib/sci/physics-informed-nets.ts; tests/eqviz2/physics-informed-nets.mjs checks them against finite differences and the exact solutions."
flow:
  - { icon: pointer, label: "Pick" }
  - { icon: play, label: "Train" }
  - { icon: curve, label: "Compare" }
  - { icon: target, label: "Break it" }
---

## What it does

A physics-informed neural network (PINN) is a small neural network that is trained not on data but on an equation. Instead of "make the output match these measurements", the training says "make the output obey this differential equation, and the starting condition". The tool builds a network of tanh neurons in your browser, works out by hand how its output changes with time and position (first and second derivatives), and nudges the weights so that the equation's error shrinks. Next to it, it draws the exact solution, so you can see how well it did.

The examples are y′ = −y, the harmonic oscillator, a damped oscillator and the one-dimensional heat equation. The more interesting ones are marked "Broken": a stiff decay, a fast oscillation, a run with no starting condition, and a heat pattern with four bumps. In each one the network ends up with a small equation loss and a wrong answer, and the page says why. Nothing is uploaded and no machine-learning library is used. To solve the same equations the classical way, see the [[ode-solver]] and [[pde-explorer]]; for how those methods work inside, read [[numerical-methods]].

## How to use it

1. Pick an example. Training starts at once; the bar shows progress.
2. Compare the black exact curve with the orange dashed network curve. The grey part of the picture is outside the window the network was trained on.
3. Read the status: Learned, Close, Failed or Fooled (tiny equation loss, wrong answer).
4. Change a setting (network size, learning rate, frequency, starting-condition weight) and watch the same run improve or break.

## What each setting does

- **Neurons per layer and hidden layers**: how big the network is. Bigger can bend more, but is slower.
- **Learning rate**: the size of each weight update. Too big is unstable, too small is slow.
- **Equation points per step**: how many random times (or places) are checked against the equation at each step.
- **Weight of the starting condition**: how much the start values count. At 0 the network is free to answer "zero everywhere".
- **Decay rate, frequency, friction, diffusion, pattern**: the physics. **Training window T**: how far in time the network learns; beyond it is extrapolation.
- **Random start (seed)**: a different set of starting weights, so you can see how lucky a run was.

## Worked example

Choose "Decay: y′ = −y". Its only information is y′ = −y and y(0) = 1. After 3,000 steps of a 321-weight network, the relative error against e^(−t) is about 1.2% (0.6% after 2,000 steps with the same seed in the tests). For comparison the classical RK4 method with 20 steps is off by 2.5 × 10⁻⁷ at t = 2 with no training: for simple equations, classical solvers win. Now choose "Broken: stiff decay" (y′ = −50y). The equation loss falls to about 0.01, yet the error is about 100%: the network learned y ≈ 0 and missed the quick drop. And in "forget the starting condition" the equation loss is 10⁻⁵ while the answer is 100% wrong.

## FAQs

**Why use a network at all if RK4 is better?** PINNs shine where grids are awkward: many dimensions, irregular shapes, or when you must also fit noisy measurements. This page is for seeing how they behave, including how they fail.

**What is spectral bias?** Networks learn smooth, slow shapes before fast, wiggly ones, so a fast wave can be out of reach in the training time.

**Is a small loss proof that the answer is right?** No. The equation loss only measures the equation. Without the right start or boundary conditions, many wrong answers (such as u = 0) also score near zero.

**Why does the network go wrong beyond the training window?** It was never asked to be right there. A network is an interpolator, not a law of physics, so extrapolation is unreliable (try the doubled window in the oscillator).
