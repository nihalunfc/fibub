---
name: EC50 compare
num: 3706
shelf: science
code: T1591
section: statistics
title: "EC50 compare: test whether dose-response curves differ (free)"
summary: "Fit 4-parameter logistic curves to 2 to 6 dose-response data sets and test whether EC50 or slope differs: extra sum-of-squares F test, AICc, relative potency with intervals and a global fit."
seoTitle: "EC50 Comparison: Compare Dose-Response Curves (Free)"
seoDescription: "Compare 2 to 6 dose-response curves: F test for EC50 or Hill slope, AICc, relative potency and a global fit. Free, in your browser."
status: live
ads: false
order: 3706
icon: curve
works: offline
updated: 2026-12-08
related: [dose-response, binding-curve-fitter, curve-fitter, plot-maker]
sources:
  - "Method: the extra sum-of-squares F test and the corrected Akaike criterion for comparing nested nonlinear models, as described in Motulsky and Christopoulos, Fitting Models to Biological Data using Linear and Nonlinear Regression (GraphPad). Model: y = Bottom + (Top - Bottom) / (1 + (EC50 / x)^Hill). Example data made up."
flow:
  - { icon: table, label: "Paste curves" }
  - { icon: curve, label: "Global fit" }
  - { icon: target, label: "F test" }
  - { icon: download, label: "Report" }
---

## What it does

You have measured two or more dose-response curves (two drugs, a mutant and a wild type, treated and control) and want to know whether they really differ, not just whether the fitted numbers are different. This tool fits a **four-parameter logistic curve** to every data set and runs the comparison that GraphPad Prism calls "compare best-fit values": it fits one model where a chosen parameter (EC50, Hill slope, or all four) is **shared** by the curves and another where each curve has **its own**, then asks whether the extra freedom improves the fit by more than chance would.

You get an **extra sum-of-squares F test** with its p value, an **AICc comparison** that gives the probability of each model, the **relative potency** (the ratio of EC50 values) with a confidence interval, and a plot of the curves with the data. For a single curve, with ELISA read-off, use the [[dose-response]] fitter; to fit binding data see [[binding-curve-fitter]] and [[curve-fitter]].

## How to use it

1. Paste your table: doses in the first column, then one column per curve. Give replicate columns the same name (for example two columns called "Drug A"). Or paste three columns: dose, response, curve name. You can also open a CSV or Excel file.
2. Choose what to test: **EC50**, **Hill slope** or **any parameter**.
3. Pick the reference curve for relative potency. Fix the bottom at 0 or the top at 100 if your data are normalised.
4. Tick **share top and bottom** if all the curves should reach the same plateaus; the test then looks only at the EC50 or slope.
5. Read the F test and the plain sentence under it, check the plot, and download the report or the parameters as CSV.

## What each setting does

- **EC50 (potency)**: the null model uses one EC50 for all curves; bottom, top and slope stay separate (unless shared).
- **Hill slope**: the same, for the steepness of the curves.
- **Any parameter**: the null model is a single curve through all the data. A small p means the data sets are not the same curve.
- **Relative potency**: EC50 of the reference divided by the EC50 of another curve, with a confidence interval from the fit's covariance. Above 1, the other curve is more potent.
- **AICc**: another way to choose between the two models; it does not need a p value cut-off.

## Worked example (made-up data)

Three drugs, each measured twice at nine doses (18 points per curve). The separate fits give EC50 values of 4.57, 12.06 and 8.80 nM, with Hill slopes of -1.05, -0.94 and -0.98. Testing whether the EC50 is shared gives a sum of squares of 764.19 (shared, 44 df) against 181.94 (separate, 42 df): F = ((764.19 - 181.94) / 2) / (181.94 / 42) = **67.20**, p = 8.2e-14, so the EC50 values differ. Drug B is 0.379 times as potent as the reference Drug A (95 % CI 0.318 to 0.451). Testing the Hill slope instead gives F = 0.94, p = 0.40: the slopes do not clearly differ, and AICc prefers a shared slope.

## How it was checked

Parameters, sums of squares and degrees of freedom match scipy's curve_fit on the same stacked data for every sharing pattern (separate, shared EC50, shared Hill slope, shared top and bottom, all shared). The F statistic, its p value (scipy.stats.f.sf) and the AICc were computed by hand from those sums of squares.

## Frequently asked questions

**Why a global fit?** Fitting all the curves at once lets them share parameters, which uses all your data for the shared value and gives a fair test.

**Can I compare curves that go in opposite directions?** Not meaningfully; the tool warns you.

**What if the EC50 is outside my doses?** The curve is extrapolated and the EC50 is unreliable. Add doses that bracket it.

**Is my data uploaded?** No. Everything runs in your browser and works offline.
