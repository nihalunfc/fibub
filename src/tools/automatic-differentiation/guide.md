---
name: Automatic differentiation
num: 4399
shelf: science
code: T2099
section: applied-mathematics
title: "Automatic differentiation: forward mode, reverse mode and backpropagation"
summary: "Type a formula and see how a computer takes its exact derivative: the computational graph, forward mode with dual numbers, reverse mode with adjoints, a comparison with symbolic and finite-difference derivatives, the step-size trap, and a tiny neural network trained by backpropagation."
seoTitle: "Automatic differentiation: forward and reverse mode"
status: live
ads: false
order: 4399
icon: sliders
works: offline
updated: 2026-12-08
related: [derivative-slope, symbolic-algebra, numerical-methods, optimiser-paths, neural-network-toys]
sources:
  - "R. E. Wengert, A simple automatic derivative evaluation program, Communications of the ACM 7 (1964), 463-464: the first description of forward-mode automatic differentiation."
  - "D. E. Rumelhart, G. E. Hinton and R. J. Williams, Learning representations by back-propagating errors, Nature 323 (1986), 533-536: backpropagation, which is reverse-mode automatic differentiation applied to a network."
  - "A. G. Baydin, B. A. Pearlmutter, A. A. Radul and J. M. Siskind, Automatic differentiation in machine learning: a survey, Journal of Machine Learning Research 18 (2018): the modes, their cost, and the way libraries use them."
  - "A. Griewank and A. Walther, Evaluating Derivatives: Principles and Techniques of Algorithmic Differentiation (SIAM, 2nd edition 2008): the cost rule that reverse mode takes a small constant times the cost of the function, however many inputs there are."
  - "Machine epsilon 2.22e-16 for 64-bit numbers gives the best step sizes of about 1.5e-8 (forward difference) and 6e-6 (central difference), as in any numerical analysis text. Formulas are read by this site's own safe parser; nothing is uploaded."
flow:
  - { icon: pencil, label: "Type formula" }
  - { icon: curve, label: "See graph" }
  - { icon: play, label: "Step through" }
  - { icon: check, label: "Compare" }
---

## What it does

Computers need derivatives constantly: to train a neural network, to fit a curve, to find the lowest point of a surface. There are three common ways to get one. You can differentiate the formula by hand or with a symbolic algebra system (exact but the formula can swell enormously). You can use a finite difference, (f(x + h) − f(x)) / h (easy but only approximate, and the choice of h is a trap). Or you can use automatic differentiation (AD): the computer records the arithmetic it does while evaluating the function, as a graph of simple steps, and applies the chain rule to that graph. The answer is exact up to rounding, whatever the function, even when it is a program with loops.

This tool draws that graph for a formula you type (any formula in one to six variables) or for a small program. **Forward mode** carries a derivative along with each value, using dual numbers; one sweep gives the derivative with respect to one input. **Reverse mode** stores the values, then sends adjoints backward from the output; one sweep gives the derivative with respect to every input. For the slope by eye see [[derivative-slope]], for exact algebra [[symbolic-algebra]], and for what gradients are used for, [[optimiser-paths]].

## How to use it

1. Pick an example, or type a formula such as `x*y + sin(x)` and give each variable a number.
2. Choose which variable to differentiate by (this matters for forward mode, the finite-difference plot and the symbolic result).
3. In the graph card, step through forward mode or reverse mode. In forward mode each box shows its value v and its tangent ẋ. In reverse mode, each box shows its adjoint.
4. Read the table: forward AD, reverse AD, symbolic and the two finite differences, for every input.
5. Slide the step size h to see the finite-difference error curve and where AD sits against it.
6. Choose the neural network example and press Train to see backpropagation do its job.

## What each part shows

- **Graph**: one box per operation, with the local slope of each edge printed when the graph is small.
- **Notes in red**: places where the derivative does not exist or a rule had to choose, such as a corner of |x|, the infinite slope of √x at 0, a division by zero, or a staircase function like floor.
- **Symbolic result and sizes**: the derivative as text, with its node count against the formula and the tape. A product of six factors has a symbolic derivative several times bigger than the formula, which is expression swell.
- **Cost card**: forward mode needs n sweeps for n inputs; reverse mode needs m for m outputs. A network loss has millions of inputs and one output.
- **Branches**: a program with an `if` is differentiated along the branch it took. The page tells you which.

## Worked example

Take f(x, y) = x·y + sin x at x = 2, y = 3. The tape has five steps: v₁ = x = 2, v₂ = y = 3, v₃ = v₁·v₂ = 6, v₄ = sin v₁ = 0.9093 and v₅ = v₃ + v₄ = 6.9093. In reverse mode the adjoint of v₅ is 1. It sends 1 to v₃ and 1 to v₄. The product sends 1 × y = 3 to v₁ and 1 × x = 2 to v₂; the sine sends 1 × cos 2 = −0.4161 to v₁. So ∂f/∂x = 3 − 0.4161 = 2.5839 (= y + cos x) and ∂f/∂y = 2, both from one backward sweep. Forward mode gets the same numbers in two sweeps.

## FAQs

**Is automatic differentiation the same as numerical differentiation?** No. Numerical (finite-difference) differentiation approximates the slope from nearby values and suffers from the step-size trap. AD applies exact rules to each operation, so it has no truncation error. Compare the two in the plot.

**Why is reverse mode used in machine learning?** Because the loss is one number that depends on a huge number of weights, and reverse mode gets all those gradients for a small constant multiple of the cost of evaluating the loss once. The price is that it must store the values of the forward sweep.

**What goes wrong?** AD faithfully differentiates what the program did, which can differ from what you meant. At a corner (|x| at 0) it returns whatever the rule says. At sqrt(x) at 0 it gives an infinite slope, and infinity times zero gives an undefined result (the sqrt(x²) example). A branch that depends on x is differentiated on one side only. A function that is a staircase has slope 0 almost everywhere and AD cannot see the jumps.

**Which functions are supported?** The usual arithmetic, powers, sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, exp, ln, log, log2, sqrt, cbrt, abs, floor, ceil, round, sign, atan2, hypot, min, max and mod. Special functions of the formula reader without a rule here, such as the Kepler solvers, give a clear message. It is a teaching tool for small functions, not a replacement for a library on large models.
