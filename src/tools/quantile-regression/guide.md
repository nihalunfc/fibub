---
name: Quantile regression
num: 4066
shelf: science
code: T1766
section: statistics
title: "Quantile regression: fit the median and other quantiles online (free)"
summary: "Fit an outcome at the 10th, 50th, 90th or any quantile: coefficients with kernel or bootstrap standard errors, pseudo-R1, fitted quantile lines, a coefficient-against-quantile plot and a Wald test that slopes differ across quantiles."
seoTitle: "Quantile regression online: free median regression"
seoDescription: "Quantile and median regression in your browser: exact fits, kernel or bootstrap SEs, pseudo-R1, quantile lines and a Wald test. Private."
status: live
ads: false
order: 4066
icon: curve
works: offline
updated: 2026-12-08
related: [regression-workbench, glm-calculator, curve-fitter, bootstrap-permutation, ancova-calculator]
sources:
  - "Koenker and Bassett (1978), Econometrica 46:33 (the estimator) and (1982), Econometrica 50:43 (tests across quantiles); interior-point solution after Portnoy and Koenker (1997), Statistical Science 12:279; kernel sandwich and IID covariances with the Hall-Sheather bandwidth, Epanechnikov kernel and Stata 12 scaling as in statsmodels QuantReg; pseudo-R1 of Koenker and Machado (1999). Checked against the exact linear-programming solution (scipy HiGHS) and statsmodels QuantReg. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick quantiles" }
  - { icon: check, label: "Read slopes" }
  - { icon: chart, label: "Plot" }
---

## What it does

Ordinary regression describes the average of an outcome. Quantile regression describes any chosen point of its distribution: the median (a regression that shrugs off outliers), the 10th percentile (the low end) or the 90th (the high end). It shows when a predictor matters more for some people than for others, for example when education raises top wages far more than low wages. It is the everyday job people open Stata `qreg` or R `quantreg` for.

You paste a table, pick the outcome and predictors and the quantiles, and get the coefficients at each quantile with standard errors, t tests and intervals, the pseudo-R1 (an R squared for quantiles), fitted quantile lines drawn over the scatter, a plot of each coefficient against the quantile with its confidence band beside the least-squares value, and a Wald test of whether the slopes are the same across quantiles. It runs in your browser. For the average effect see [[regression-workbench]], for non-normal outcomes [[glm-calculator]], and for resampling ideas [[bootstrap-permutation]].

## How to use it

1. Paste your data or open a CSV or Excel file. The example is 200 made-up wages with age, years of education and sex.
2. Choose the outcome, tick the predictors (text columns become 0/1 indicators) and type the quantiles, for example 0.1, 0.25, 0.5, 0.75, 0.9.
3. Read the coefficients, then the equality test and the two plots.
4. Download the tables as CSV, the plots as SVG or a PNG, PDF or Word report.

## What each setting does

- **Standard errors**: robust (a kernel sandwich, the default, as statsmodels), IID (assumes the spread is the same for all cases) or a pairs bootstrap (resamples whole rows; slower but makes no kernel choice).
- **Bootstrap resamples and seed**: more resamples give steadier intervals; the seed makes them repeatable. A Stop button ends a long run.
- **Quantiles**: up to nine values between 0 and 1.
- **Coefficient / predictor for the plots**: which coefficient the quantile curve shows, and which predictor is on the x axis of the lines plot.

## The method

The fit minimises the check-function loss, the sum of rho_tau(y - x'b) with rho_tau(u) = u (tau - 1 if u < 0). This tool solves it exactly: an interior-point barrier method followed by a polish to the vertex where the fitted plane passes through as many observations as there are coefficients. The robust covariance is (X'X)^-1 X'DX (X'X)^-1 with a kernel estimate of the density of the residuals at zero. The pseudo-R1 is 1 minus the loss of the model over the loss of an intercept-only fit. The equality test stacks the slopes of the chosen quantiles and tests the differences between neighbouring quantiles with a Wald chi-square from their joint covariance.

## Worked example

In the example wage data the median wage rises by 0.289 per year of age, 1.82 per year of education and 2.09 for men (pseudo-R1 0.285). But the education effect grows across the distribution: 0.72 at the 10th percentile, 0.96 at the 25th, 1.82 at the median, 2.22 at the 75th and 3.80 at the 90th. The Wald test of equal slopes across the 25th, 50th and 75th percentiles gives chi-square 54.6 on 6 df (p < 0.001): a single mean regression would hide this. The coefficients equal the exact linear-programming solution and the standard errors agree with statsmodels.

![Coefficient of education against the quantile, with its confidence band and the least-squares value](/guides/quantile-regression/example.png)

## Limits

Stata and R also fit censored quantile regression, quantile regression for panel and clustered data, non-crossing constraints, the Powell and rank-score inference variants and quantile regression forests. This tool fits linear models at separate quantiles; fitted lines at different quantiles may cross in sparse regions. Standard errors from kernel methods can be unreliable at extreme quantiles with few rows; use the bootstrap there.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**When should I prefer the median to the mean?** When the outcome is skewed or has outliers, as with wages or prices; the median regression is not pulled by extreme values.

**What does pseudo-R1 mean?** The share of the loss at that quantile that the predictors remove, compared with predicting a constant quantile.

**Why do the lines cross?** Each quantile is fitted separately. Crossing is a sign of too little data or a wrongly shaped model.

**How many rows do I need?** At least a few dozen, and many more for quantiles near 0 or 1.
