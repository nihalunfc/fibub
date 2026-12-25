---
name: Scientific calculator
num: 3141
shelf: everyday
code: T1122
section: maths-calcs
title: "Scientific calculator: free online calculator with trig, logs and powers"
summary: "A free online scientific calculator with a keypad and keyboard entry, degrees and radians, memory and history, trig functions and inverses, logs, powers, roots, factorials, permutations and combinations, and constants."
status: live
ads: false
order: 3141
icon: calculator
works: offline
updated: 2026-12-05
related: [matrix-calculator, unit-converter, percentage-calculator, equation-solver, triangle-calculator]
sources:
  - "Order of operations: brackets, then powers and factorials, then multiplication and division, then addition and subtraction, with a leading minus applied after the power (so -2^2 = -4), as in standard mathematical convention."
  - "Constants are the exact SI values fixed in 2019 for the speed of light, Planck constant, Boltzmann constant, Avogadro constant and elementary charge, plus standard gravity 9.80665 m/s2, G = 6.6743e-11 and R = 8.314462618 (NIST, physics.nist.gov/cuu/Constants, checked 2026-12-05)."
  - "nPr = n!/(n-r)! and nCr = n!/(r!(n-r)!). Results are shown to 12 significant digits."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: sigma, label: "Function" }
  - { icon: calculator, label: "Result" }
  - { icon: copy, label: "Copy" }
---

## What it does

This scientific calculator works out whole expressions, not one operation at a time. Type 2+3*4 and get 14, because multiplication comes first. It handles brackets, powers, roots, trigonometry in degrees or radians, logarithms, factorials, permutations and combinations, and a list of physical constants.

It reads what you type with its own small parser, so it needs no outside code, works offline and sends nothing anywhere. Use the keypad on a phone or your keyboard on a computer; the answer updates as you type. For vectors and grids use [[matrix-calculator]]; to change units first, [[unit-converter]]; for quick shares and discounts, [[percentage-calculator]].

## How to use it

1. Type the expression in the box or tap the keys. Press = or Enter to put it in the history.
2. Choose Degrees or Radians before using sin, cos or tan. Inverse functions answer in the same mode.
3. Use Ans to reuse the last answer, and M+, M−, MR and MC to keep a number in memory.
4. Tap an old line in History to bring it back. Copy result copies the number.

## What each setting does

- **Degrees or Radians**: sin(30) is 0.5 in degrees; sin(π/2) is 1 in radians.
- **log and ln**: log is base 10, ln is base e. log2 also works when typed.
- **n!, nPr, nCr**: factorial of a whole number up to 170; nPr(n, r) counts ordered picks; nCr(n, r) counts unordered picks.
- **Implicit multiplication**: 2π and 3(4) multiply. % divides by 100.
- **×10ˣ**: scientific notation; 1.5e3 also works.

## Worked example

sin(30)+2^3 in degrees: sin(30) = 0.5 and 2^3 = 8, so the answer is 8.5. nCr(5,2) = 5!/(2!×3!) = 10, and nPr(5,2) = 20. log(1000) = 3, and -2^2 = -4 because the power happens first. In radians, sin(π/2) = 1.

## FAQs

**Why does 1/0 give a message?** Dividing by zero has no answer, so the calculator says so instead of showing a wrong number.

**Why does tan(90) fail?** It is undefined in degrees; the line gets infinitely steep.

**Is this accurate?** It uses standard double-precision arithmetic and shows 12 digits, so tiny rounding noise like 0.1+0.2 is hidden.
