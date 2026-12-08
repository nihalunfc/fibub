---
name: Bias and variance
num: 4361
shelf: science
code: T2061
section: data-science-and-machine-learning
title: "Bias and variance: why models overfit, with many training sets drawn live"
summary: "Draw many noisy training sets from a true curve, fit polynomials, k-nearest neighbours or splines to each, and see bias, variance and noise add up to test error, with ridge, lasso, cross-validation, learning curves and double descent."
seoTitle: "Bias-variance tradeoff visualiser: overfitting explained"
status: live
ads: false
order: 4361
icon: sliders
works: offline
updated: 2026-12-08
related: [decision-boundaries, curve-fitter, regression-workbench, genetic-algorithms, bayesian-updating, bootstrap-permutation]
sources:
  - "The decomposition of expected squared error into bias squared, variance and irreducible noise: S. Geman, E. Bienenstock and R. Doursat, Neural networks and the bias/variance dilemma, Neural Computation 4 (1992), 1-58. T. Hastie, R. Tibshirani and J. Friedman, The Elements of Statistical Learning, 2nd edition, Springer (2009), chapters 2 and 7."
  - "Ridge regression: A. E. Hoerl and R. W. Kennard, Technometrics 12 (1970), 55-67. Lasso: R. Tibshirani, Journal of the Royal Statistical Society B 58 (1996), 267-288 (solved here by coordinate descent, J. Friedman, T. Hastie and R. Tibshirani, Journal of Statistical Software 33, 2010)."
  - "Double descent: M. Belkin, D. Hsu, S. Ma and S. Mandal, Reconciling modern machine-learning practice and the classical bias-variance trade-off, Proceedings of the National Academy of Sciences 116 (2019), 15849-15854."
  - "Runge's phenomenon: C. Runge, Zeitschrift fuer Mathematik und Physik 46 (1901), 224-243."
flow:
  - { icon: sliders, label: "Set up" }
  - { icon: curve, label: "Draw fits" }
  - { icon: pencil, label: "Compare" }
  - { icon: check, label: "Choose" }
---

## What it does

Every model you fit to data is wrong in two different ways. It can be too rigid to follow the real pattern (bias), and it can be so flexible that it follows the noise in this particular sample and would look different on another (variance). This page makes both visible. You choose a true curve and a noise level; the page draws many training sets from it, fits your model to each one, and plots all the fitted curves at once. The spread of the thin lines is the variance, the gap between their average and the black truth is the bias, and on top of both sits the noise that no model can remove.

Because the truth is known, the page can compute the exact decomposition at every x: expected squared error = bias² + variance + noise. It checks the identity against fresh noisy points. It shows the same numbers as curves against model complexity (the famous U-shaped test error), and then goes on to the tools that manage the trade-off: ridge and lasso penalties, cross-validation, learning curves, and finally double descent, where flexible models that fit every training point exactly can still generalise. It covers polynomial, k-nearest-neighbour and cubic-spline regression in one dimension with squared error; it does not cover classification error or deep networks. To go on, see [[curve-fitter]], [[regression-workbench]] and [[decision-boundaries]].

## How to use it

1. Pick a true function (or type your own formula in x between 0 and 1), a noise level, the number of points per training set and how many training sets to draw.
2. Choose a model and move the complexity slider: polynomial degree, number of neighbours k (small k is flexible), or number of spline knots.
3. Read the picture: grey lines are the fits, blue is their average. Tap the picture to read bias², variance and the truth at one x.
4. Scroll to the complexity picture to see where test error is smallest, then try the Ridge and lasso card, the Cross-validation card, the Learning curves and the Double descent card.
5. Try the ready-made examples, including the two broken ones at the end.

## What each setting does

- **Noise σ**: the standard deviation of the random error added to every training point. Test error can never go below σ².
- **Points per training set**: more points shrink variance but not bias.
- **Training sets drawn**: more sets make the estimates of bias and variance steadier. Bias² here includes about variance divided by this number, because the average itself is noisy.
- **Where the points fall**: random points sometimes leave big gaps, which makes high-degree polynomials explode; "spread out" jitters one point per slot; "evenly spaced" uses the same points every time (the classic setting for Runge's phenomenon).
- **Ridge penalty λ**: adds λ times the sum of squared coefficients to the fitting error, shrinking the curve towards a smoother one. The lasso uses the sum of absolute values and can set coefficients exactly to zero.
- **Folds**: cross-validation splits the data into k parts and holds each out in turn.

## Worked example

True curve sin(2πx), noise σ = 0.3 (σ² = 0.09), 20 points per set, 100 sets. A straight line (degree 1) has bias² ≈ 0.20 and variance ≈ 0.009, so test error ≈ 0.30: the model is too simple. A cubic has bias² ≈ 0.005 and variance ≈ 0.019: test error ≈ 0.114, close to the best possible 0.09. Degree 7 has almost no bias (0.0005) but variance 0.06, and degree 12 has bias² 0.003 and variance 5.8: test error ≈ 5.9, sixty times the noise floor, even though its training error is only 0.03, far below σ². For a model with p free parameters fitted by least squares the average variance is about σ² p / n: for the cubic, 0.09 × 4 / 20 = 0.018, matching 0.019.

## When things go wrong

- **Degree n − 1 or more**: the curve passes through every noisy point. Training error is exactly 0 and test error explodes. With 15 evenly spaced points from Runge's function and degree 14, test error is about 4.3 against a noise floor of 0.0025.
- **Choosing the model on the test set**: choosing the best of 13 models on 8 hold-out points reports about 0.10, while the chosen models really score about 0.28 on new data. Use a separate untouched test set or cross-validation.
- **Peeking with the training error**: it always falls with complexity, so it would always choose the most flexible model.
- **Too few training sets**: with fewer than about 20 sets the bias and variance estimates are rough; the numbers wobble when you press "New random sets".

## FAQs

**Can bias and variance both be zero?** Not with noisy data. Noise is the floor. A model that contains the truth (a cubic for a cubic) has no bias, and its variance falls as n grows.

**Why does error rise and then fall in the double descent picture?** At p = n features the model has just enough freedom to hit every noisy point, so it must twist to do so. With many more features, there are many curves through the points and the smallest-coefficient one is gentle. The effect needs a good choice of features and small noise: it is not a licence to ignore overfitting.

**Does lasso always beat ridge?** No. Lasso helps when only a few terms matter; ridge helps when many small terms matter. Both need λ chosen by cross-validation.

**Is the decomposition exact?** Yes for squared error and a known truth. For classification or other losses there are several different decompositions and no single standard one.
