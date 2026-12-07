---
name: Equation finder
num: 3359
shelf: science
code: T1336
section: applied-mathematics
title: "Equation finder: discover the equation behind your data (SINDy and symbolic regression, free)"
summary: "Paste a table of numbers and find the simplest equation behind it: sparse regression over a library of terms (SINDy) or a small symbolic regression, ranked by fit against complexity, all in your browser."
status: live
ads: false
order: 3359
icon: sliders
works: offline
updated: 2026-12-07
related: [function-grapher, ode-solver, chaos-explorer, pde-explorer, series-lab, equation-atlas, physics-informed-nets, recurrence-explorer]
sources:
  - "Sparse identification of nonlinear dynamics: Brunton, Proctor and Kutz (2016), PNAS 113(15), 3932; sequential thresholded least squares as in that paper."
  - "Symbolic regression with linear scaling: Keijzer (2003), Improving symbolic regression with interval arithmetic and linear scaling, EuroGP; genetic programming after Koza (1992)."
  - "Checked in tests/eqviz2/equation-finder.mjs: y = 3x^2 + 2, the Lorenz system (sigma 10, rho 28, beta 8/3) and a damped oscillator are recovered from clean data."
flow:
  - { icon: table, label: "Paste" }
  - { icon: sliders, label: "Pick terms" }
  - { icon: curve, label: "Rank" }
  - { icon: check, label: "Check" }
---

## What it does

Give this tool a table of numbers and it tries to write down the equation that made them. It does not just draw a curve through the points: it looks for the **simplest** formula that explains them, and shows you a ranked list from very simple and rough to complicated and exact, so you can see where adding another term stops helping.

There are two methods. **Sparse regression** (the idea behind SINDy, "sparse identification of nonlinear dynamics") builds a library of candidate terms, such as 1, x, x², x·y, sin(x), and fits them all at once with least squares; then it repeatedly throws away the terms with tiny coefficients and refits. What survives is usually the real equation. **Symbolic regression** grows formulas like a tiny evolution: random formulas are mutated and mixed, the fit is scored, and the best formula at each size is kept. It can find shapes like x·e^(−x) that are not in any fixed library, but it is random and slower.

Two kinds of table work. "y from x": one column is predicted from the others. "Dynamics": one column is time and the others are things that change (positions, populations); the tool estimates how fast each changes and finds equations like dx/dt = −10x + 10y. Everything runs on your device and nothing is uploaded. To look at the curves you find, use the [[function-grapher]]; to run the discovered differential equations forward, use the [[ode-solver]] or see them misbehave in the [[chaos-explorer]].

## How to use it

1. Pick an example, or paste your own table. A first row of column names is fine.
2. Choose "y from x" or "Dynamics (time + states)" and pick the column to predict, or the time column.
3. Tick the extra functions (sin, cos, exp, 1/x, √, log) that could plausibly be in the answer, and set the highest power.
4. Read "Best equation", then look at the ranked table and the elbow plot. Tap a row to see that candidate on the graph.

## What each setting does

- **Highest power**: the biggest exponent in the library. Higher can fit more but invites false answers.
- **sin, cos, exp, 1/x, √, log**: add these functions of each input as candidate terms.
- **Slope estimate** (dynamics): how the slope of each column is worked out from neighbouring rows; the 4-point version is more accurate on clean data.
- **Add noise**: adds random scatter to your data, to test how well the answer holds up.
- **Method**: sparse regression is exact and quick; symbolic regression is for formulas outside the library.

## Worked example

Choose "y = 3x² + 2". The library has powers up to 4 plus sin, cos and exp, so 10 terms for 40 points. The best equation comes out as y = 2 + 3·x², with error near 10⁻¹⁵; the one-term model y = 3.358·x² is the "simpler but worse" row, with error 1.3. Now the Lorenz example: from x, y, z sampled every 0.002 the finder returns dx/dt = −10x + 10y, dy/dt = 28x − y − x·z, dz/dt = x·y − 2.667·z, which are the true σ = 10, ρ = 28, β = 8/3, each coefficient right to better than 10⁻⁶ in the checks.

## FAQs

**Will it find the truth in noisy data?** Not always. Slopes are computed by subtracting neighbouring values, which magnifies noise; the "noisy Lorenz" example shows wrong terms creeping in. Smooth the data, sample more finely, or use fewer candidate terms.

**What if the right term is not in the library?** You still get an answer, usually a longer polynomial that fits inside your data range and fails outside it. The "right term missing" example shows this; watch the error column and the elbow.

**Why can two different equations fit equally well?** On a narrow range of x, the terms x, x² and x³ look alike, so many combinations fit. The "tiny range" example shows it.

**Is chaos a problem?** Finding the equations is fine, but running a chaotic system forward from slightly different numbers drifts away from the data. That is a property of chaos, not an error in the finder.
