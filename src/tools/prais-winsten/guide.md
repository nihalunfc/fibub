---
name: Prais-Winsten
num: 4182
shelf: science
code: T1882
section: statistics
title: "Prais-Winsten regression with AR(1) errors: Cochrane-Orcutt and interrupted time series online (free)"
summary: "Regression with first-order autocorrelated errors by Prais-Winsten or Cochrane-Orcutt iterated GLS: rho, coefficients, Durbin-Watson before and after, residual autocorrelation, and an interrupted time series option with level and slope change."
status: live
ads: false
order: 4182
icon: curve
works: offline
updated: 2026-12-08
related: [interrupted-time-series, time-series-analyser, regression-workbench]
sources:
  - "Prais and Winsten (1954), Trend estimators and serial correlation, Cowles Commission Discussion Paper 383; Cochrane and Orcutt (1949), Application of least squares regression to relationships containing auto-correlated error terms, Journal of the American Statistical Association 44:32-61; the rho estimators follow Stata prais (regress, tscorr, dw, theil, nagar); Bernal, Cummins and Gasparrini (2017), Interrupted time series regression for the evaluation of public health interventions, International Journal of Epidemiology 46:348. Checked against an independent numpy implementation of the iteration (10 estimator and rho-method combinations on 3 series), statsmodels GLSAR (Cochrane-Orcutt) and statsmodels GLS with the exact AR(1) covariance matrix (Prais-Winsten). Example data made up. Panel option: Beck and Katz (1995), What to do (and not to do) with time-series cross-section data, American Political Science Review 89:634-647, as Stata xtpcse with ar1 and psar1; checked against an independent numpy implementation that builds the full block covariance matrix."
flow:
  - { icon: table, label: "Paste series" }
  - { icon: sliders, label: "Pick model" }
  - { icon: check, label: "Read rho" }
  - { icon: chart, label: "Check errors" }
---

## What it does

When the errors of a regression follow the previous period, as they usually do in monthly counts, prices or any series over time, ordinary least squares gives standard errors that are too small and p-values that are too good. Prais-Winsten and Cochrane-Orcutt fix this by estimating the AR(1) correlation rho, transforming the data and refitting, again and again until rho settles. This is the job people open Stata `prais` or the R package `orcutt` for. You paste a series, choose between an interrupted time series (level and slope change at an intervention) and an ordinary regression on columns you choose, and get rho, the coefficients with standard errors, Durbin-Watson before and after, the residual autocorrelation and the iteration history. For the interrupted time series the tool also shows the ordinary least squares fit with Newey-West errors, so you can see whether the conclusion survives a different way of handling autocorrelation. See [[interrupted-time-series]] for the Newey-West approach and [[time-series-analyser]] for exploring the series first.

## How to use it

1. Paste a table with one row per period in time order, or open a CSV or Excel file. The example has 48 made-up months with a drop at month 25.
2. Choose the model. For an interrupted time series pick the outcome, the time column and the first time after the intervention. For a regression pick the outcome and tick the covariates.
3. Choose Prais-Winsten or Cochrane-Orcutt and how rho is estimated.
4. Read the coefficients, the checks on the errors, and the plots.

## What each option does

- **Prais-Winsten** keeps the first row (scaled by sqrt(1 - rho^2)); **Cochrane-Orcutt** drops it. They differ most in short series.
- **Estimate rho by**: regress the residuals on their lag (Stata's default), the autocorrelation of the residuals, 1 - DW/2, Theil, Theil-Nagar, or Yule-Walker (as in statsmodels).
- **Two-step only**: estimate rho once from the ordinary fit and refit once, without iterating.
- **Panel id column** (optional): for long-format data with one row per panel (country, site, patient) and period. Each panel is transformed with its own rho or one common rho, and the standard errors are the Beck-Katz panel-corrected ones, as Stata `xtpcse` with `correlation(ar1)` (common rho) or `correlation(psar1)` (a rho per panel). The tool shows a table of rho and Durbin-Watson for each panel. The panels must share the same periods (periods missing from any panel are dropped), and panel-corrected errors need enough periods per panel, roughly as many as panels. Unlike the single-series fit, the panel fit estimates rho once from the pooled ordinary residuals and does not iterate, as `xtpcse` does; tests use the normal distribution.

## The method

The model is y = X b + e with e_t = rho e_(t-1) + u_t. Each step transforms every column of X and y (the constant too), fits least squares, takes the residuals of the original model with the new coefficients and re-estimates rho; it stops when rho changes by less than 1e-6. Standard errors come from the transformed regression.

## Worked example

In the example, rho is estimated at 0.63 and the Durbin-Watson statistic falls from 0.75 (strong positive autocorrelation) to 2.01 after the transformation. Prais-Winsten gives a level change of -6.48 (SE 2.20, p = 0.005) and a slope change of -0.53 per month (SE 0.22, p = 0.022). Ordinary least squares gives similar estimates (-7.34 and -0.57) but standard errors of 1.67 and 0.12, which are too small. Newey-West errors on the ordinary fit give 2.40 and 0.21, close to the Prais-Winsten ones. Cochrane-Orcutt gives -7.02 and -0.67.

![Monthly rate with the Prais-Winsten fit and the counterfactual](/guides/prais-winsten/its-fit.png)

## Limits

Stata and R also handle higher-order autocorrelation (AR(2) and more) and report more fit statistics; panel mode has no panel fixed effects (add panel dummies as columns) and no unbalanced-panel pairwise option. This tool handles AR(1) errors with evenly spaced periods; the series must be in time order, and a lagged outcome among the covariates is not corrected for. If rho comes out near 1 the series may need differencing instead.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**Prais-Winsten or Newey-West?** They answer the same worry in different ways. Newey-West keeps the ordinary coefficients and corrects only the standard errors; Prais-Winsten also changes the coefficients, and is more efficient if the errors really are AR(1). If both agree you can be more confident.

**What is a good Durbin-Watson value?** Near 2. Below 1.5 or above 2.5 suggests autocorrelation. After the transformation it should be close to 2.

**Why does Cochrane-Orcutt give different numbers?** It drops the first observation, so it uses one row less and its estimate of rho and the coefficients differ a little.

**Common or per-panel rho?** A common rho is steadier when each panel has few periods; a rho per panel is better when panels clearly differ, but each one is estimated from only its own T periods and can be noisy.

**Can I add a seasonal term?** Add columns such as month dummies or sine and cosine terms to your table and tick them as covariates.
