---
name: Equation discovery
num: 3968
shelf: science
code: T1669
section: applied-mathematics
title: "Equation discovery: find the differential equations behind time-series data (SINDy online)"
summary: "Paste or open a time series of 1 to 4 variables and get the sparse set of equations that drives it, with coefficients, a simulation against your data and a threshold sweep that shows how many terms the data support."
seoTitle: "Equation discovery: SINDy sparse regression online"
seoDescription: "Free equation discovery: recover differential equations from time series with sparse regression (SINDy), polynomial and trig libraries, in your browser."
status: live
ads: false
order: 3966
icon: sliders
works: offline
updated: 2026-12-08
related: [ode-solver, curve-fitter, chaos-explorer, signal-smoother]
sources:
  - "Brunton, S. L., Proctor, J. L. and Kutz, J. N. (2016), Discovering governing equations from data by sparse identification of nonlinear dynamical systems, PNAS 113, 3932-3937 (SINDy and sequentially thresholded least squares)."
  - "Chartrand, R. (2011), Numerical differentiation of noisy, nonsmooth data, ISRN Applied Mathematics 2011, 164564 (total-variation regularised derivative). Savitzky, A. and Golay, M. J. E. (1964), Analytical Chemistry 36, 1627 (smoothed derivative)."
  - "Checked against pysindy 2.1 (STLSQ with threshold 0.1 and ridge 0.05, polynomial libraries of degree 2 and 3 on simulated Lorenz data: coefficients agree to 1e-11), numpy.gradient and scipy.signal.savgol_filter. The example systems are generated in your browser."
flow:
  - { icon: table, label: "Data" }
  - { icon: sliders, label: "Library" }
  - { icon: curve, label: "Equations" }
  - { icon: check, label: "Simulate" }
---

## What it does

You have measurements of a system over time and you want its equations, not just a curve through the points. This tool does what people open the PySINDy package for. It estimates each variable's rate of change from the data, builds a library of candidate terms (constants, x, y, x squared, x times y, up to degree 5, and optionally sin and cos of each variable), and then finds the few terms that explain the rates. The method is sparse identification of nonlinear dynamics (SINDy): sequentially thresholded ridge regression, which fits all terms, throws away the small coefficients, refits what is left and repeats.

The result is written as ordinary equations, such as dx/dt = -9.995 x + 9.995 y, with a coefficient table, a simulation of the discovered model next to your data, and a threshold sweep that plots error against number of terms so you can pick the threshold rather than guess it. The built-in examples (Lorenz, Lotka-Volterra, damped and Duffing oscillators, Van der Pol, logistic growth) can be given noise to see how robust the recovery is. Before fitting, smooth noisy data with the [[signal-smoother]]; afterwards, integrate or explore the equations in the [[ode-solver]] and the [[chaos-explorer]].

## How to use it

1. Pick an example, or choose "My own data" and paste a table or open a CSV file. Use a header row, one row per time, and one column per variable. If you have a time column, choose it; otherwise give the time step dt.
2. Tick the columns that are state variables (up to four). Measure the state itself: for a second-order system such as a pendulum, include both the position and the velocity.
3. Choose how to get derivatives. Differences are exact on clean data. With noise use the smoothed (Savitzky-Golay) or total-variation option.
4. Choose the library: polynomial degree 1 to 5, and tick the sin and cos box if the system has angles or periodic forcing in the state.
5. Set the threshold, or press "Use the suggested threshold" after reading the sweep. Read the equations, check the simulation, and copy or download the results.

## What each setting does

- **Derivative from the data**: second- or fourth-order differences use neighbouring points; Savitzky-Golay fits a local polynomial over a window (larger window, smoother); total variation finds the derivative whose integral matches the data while penalising wiggles, which keeps sharp changes. Strength is a log slider.
- **Polynomial degree**: the highest total power of the variables in a term. Too high a degree gives many look-alike terms; start low.
- **Threshold**: coefficients smaller than this are removed. Higher gives fewer terms. It is an absolute size, so it depends on the units of your data.
- **Ridge alpha**: a small penalty that stabilises the fit when terms are nearly the same function. The default 0.05 is the PySINDy default.
- **Refit kept terms without ridge**: after the support is chosen, re-estimate the coefficients by ordinary least squares so the ridge does not shrink them (PySINDy does the same).
- **Noise and seed** (examples only): Gaussian noise as a percentage of each variable's own spread, reproducible with the seed.

## The method

For variables x(t) sampled at times t_i, the library matrix Theta has one column per candidate term evaluated at the data. The derivative matrix dX is estimated from the data. The model is dX = Theta Xi, with Xi sparse. Each equation is solved separately: Xi_k = argmin ||dX_k - Theta Xi_k||^2 + alpha ||Xi_k||^2, then every entry with |Xi| below the threshold is set to zero and the fit is repeated on the remaining terms until the set stops changing (at most 20 passes). The threshold sweep runs this over 40 thresholds from one hundred-thousandth of the largest coefficient up to the largest, and suggests the smallest model whose derivative error is within 1.5 times the best found.

## Worked example

Choose the Lorenz example with no noise: 2000 samples every 0.005 time units from x = -8, y = 8, z = 27, library degree 2, threshold 0.1, second-order differences. The tool keeps 7 of 30 terms: dx/dt = -9.995 x + 9.995 y, dy/dt = 27.95 x - 0.991 y - 0.999 x z, dz/dt = -2.665 z + 0.999 x y. The true values are 10, 28, 1, 8/3, so every coefficient is within 1 percent, and PySINDy with the same settings returns the same numbers. With fourth-order differences all coefficients are within 0.1 percent. Add 1 percent noise to the Lotka-Volterra example, switch to Savitzky-Golay with window 31, and you still recover dx/dt = 0.999 x - 0.100 x y and dy/dt = -1.497 y + 0.075 x y.

## Limits

PySINDy also offers weak-form SINDy, SR3 and other optimisers, ensembles, rational libraries, control inputs, partial differential equations and cross-validated model selection. This tool covers the everyday core: derivative estimation, polynomial and trig libraries, STLSQ, simulation and threshold choice. It does not use control inputs or time-delay embedding, and it proposes a model without proving it: check the simulation, try other thresholds and, if you can, test on data the fit has not seen.

## FAQs

**Why does the model fail even though the data look clean?** Usually a variable is missing (for a second-order system add the velocity), the library lacks the right terms (try a higher degree or the trig box), or the sampling is too coarse for differences. Fourth-order differences or a smaller time step help.

**What threshold should I use?** Read the sweep plot: the best model for each size falls steeply and then flattens. The corner is the number of terms the data support. The suggested threshold sits in the middle of the range that gives that model.

**Why does a chaotic simulation drift from the data?** Tiny coefficient errors grow exponentially in a chaotic system, so even exact equations separate from the data after a few Lyapunov times. Compare the attractor shape in the phase portrait instead.

**Is my data uploaded?** No. Everything is computed in your browser and works offline.
