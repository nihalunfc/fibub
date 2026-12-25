---
name: Interrupted time series
num: 4002
shelf: science
code: T1702
section: statistics
title: "Interrupted time series analysis: segmented regression with Newey-West errors online (free)"
summary: "Fit a segmented regression to a series with a known change point: level and slope change with Newey-West standard errors, optional seasonality and control series, counterfactual chart, autocorrelation checks and the effect at chosen times."
seoTitle: "Interrupted time series online: free segmented regression"
seoDescription: "Segmented regression for interrupted time series in your browser: level and slope change, Newey-West errors, seasonality, counterfactual plot. Private."
status: live
ads: false
order: 4002
icon: curve
works: offline
updated: 2026-12-08
related: [regression-workbench, time-series-analyser, trend-analyser, correlation-matrix, prais-winsten]
sources:
  - "Segmented regression for interrupted time series: Wagner, Soumerai, Zhang and Ross-Degnan (2002), Journal of Clinical Pharmacy and Therapeutics 27; Bernal, Cummins and Gasparrini (2017), International Journal of Epidemiology 46. Newey and West (1987), Econometrica 55; automatic lag from Newey and West (1994). Checked against statsmodels OLS with HAC covariance. Example data made up."
flow:
  - { icon: table, label: "Paste series" }
  - { icon: sliders, label: "Set change" }
  - { icon: curve, label: "See fit" }
  - { icon: check, label: "Read effect" }
---

## What it does

An interrupted time series asks whether something that happened at a known time (a new law, a policy, a clinic opening, a change in procedure) changed a measurement that you track over time. The method, segmented regression, fits a line before the change and a line after it. The model is y = b0 + b1 time + b2 after + b3 time since: b2 is the immediate jump in level, b3 is the change in slope, and the gap between the fitted line after the change and the line it would have followed is the effect. This tool does the everyday job people use Stata's itsa or an R segmented-regression script for. Standard errors are Newey-West (HAC), so the autocorrelation that nearly all time series have does not make the results look more certain than they are. You can add seasonality (a dummy per month, or sine and cosine pairs), a control series (comparative ITS), choose the lag, read Durbin-Watson and the residual autocorrelation plot, see the counterfactual on the chart, and get the effect with a confidence interval, in absolute and relative terms, at times you choose. For plain trend fitting use [[time-series-analyser]] or [[trend-analyser]], and for a general regression [[regression-workbench]].

## How to use it

1. Paste one row per period in time order, with a header row: an outcome column, optionally a time column (numbers that increase) and a control series. Or open a CSV or Excel file.
2. Say which column is the time, the outcome and the control. Enter the first period after the change, in the units of the time column.
3. Add seasonality if the series repeats every year (season length 12 for monthly data), pick the lag or leave it on automatic.
4. Read the top sentence, the coefficient table (level and slope change with CIs), the effect table and the chart. Check the residual autocorrelation.
5. Copy the result, or download the CSV, fitted values, SVG chart, or a PNG, PDF or Word report.

## What each setting does

- **First period after the change**: where the second segment starts. The first period after the change has "time since" equal to 0, so the level change is the jump at that period.
- **Seasonality**: dummies give one adjustment per season (11 for months); Fourier pairs use smooth sine and cosine waves, which need fewer parameters. "Season of the first row" says where in the cycle row 1 falls.
- **Lag**: how many periods of autocorrelation the standard errors allow for. Automatic uses floor(4 (T/100)^(2/9)). Larger lags are safer but need long series.
- **Small-sample correction**: multiplies the variance by n/(n-k), as Stata's newey does.
- **Control series**: fits treated and control together. The effect is "treated minus control" in level and slope, and the counterfactual keeps what happened to the control.
- **Effect at these times**: the effect of the change at each time is level change + slope change times periods since the change; the relative change divides it by the counterfactual.

## Worked example

The built-in data are 48 months of hospital admissions (made-up numbers) with a policy change at month 25 and a yearly pattern, fitted with one sine and cosine pair and an automatic lag of 3. The trend before the change is +0.205 per month. At the change, admissions drop by 4.59 (SE 0.66, p < 0.001) and the trend then falls by a further 0.385 per month (p < 0.001). By month 48 the effect is -13.45, which is 45.0 % below the 29.86 expected without the change (95 % CI -50.5 % to -39.6 %). Durbin-Watson is 1.45, so residuals are mildly autocorrelated, which is why HAC errors matter. With the control clinics added, treated minus control level change is -4.93 and slope change -0.395. The SEs and coefficients match statsmodels OLS with HAC covariance.

![Interrupted time series chart: observed points, fitted line and dashed counterfactual](/guides/interrupted-time-series/example.png)

## Limits

This is segmented OLS with HAC errors. Stata's itsa can also use Prais-Winsten (itsa with prais), and R packages fit ARIMA errors, Poisson or negative binomial segmented models for counts, and synthetic controls. For count data with small numbers, a count model is better. Also, one intervention only, and no lagged or phased-in effects. A good ITS needs enough points: aim for 8 or more before and after, and 12 or more for seasonal data. The comparative design adds up scores per time point before the Newey-West step (like statsmodels' hac-groupsum).

## Privacy

Your series stays in your browser. Nothing is uploaded or stored.

## FAQs

**Does a significant jump prove the policy worked?** No. Other things may have changed at the same time. A control series, or a check that earlier "fake" dates show nothing, makes the case stronger.

**What if I have no pre-trend?** You need at least 3 points before and after, and the more the better. A short pre-period gives a poor idea of what would have happened.

**Why are there two standard errors?** OLS SE assumes independent errors. HAC SE allows for autocorrelation and is the one used for tests and intervals.

**Can the change be gradual?** The model assumes the change starts at one period. For a lag in the effect, start the second segment later or drop the transition periods from your data.
