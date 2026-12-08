---
name: Fine-Gray model
num: 4180
shelf: science
code: T1880
section: biostatistics
title: "Fine-Gray model: subdistribution hazard regression for competing risks online (free)"
summary: "Regression for the cumulative incidence when other events compete: Fine-Gray subdistribution hazard ratios with robust errors, Wald, score and likelihood-ratio tests, baseline hazard, predicted incidence curves and a residual check."
status: live
ads: false
order: 4180
icon: curve
works: offline
updated: 2026-12-08
related: [competing-risks, survival-analysis, regression-workbench, sample-size, survival-sample-size]
sources:
  - "Fine and Gray (1999), A proportional hazards model for the subdistribution of a competing risk, Journal of the American Statistical Association 94:496-509; Kaplan-Meier censoring weights and the robust variance as in R cmprsk crr (Gray). Checked against R cmprsk::crr on three data sets (coefficients to about 1e-5, which is the stopping tolerance of crr; robust variances, pseudo log-likelihoods, baseline hazard jumps, predicted curves and residuals). Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick model" }
  - { icon: check, label: "Read sHR" }
  - { icon: chart, label: "Predict" }
---

## What it does

When one event can stop another from ever happening, such as death before relapse, the usual Cox model describes the rate of the event among people still event-free, which is not the same as the chance of the event. The Fine-Gray model describes the cumulative incidence itself: each covariate gets a subdistribution hazard ratio (sHR), and an sHR above 1 means a higher cumulative incidence of the cause you chose. This is the everyday job people open Stata `stcrreg` or R `cmprsk::crr` for. You paste time, status (0 censored, 1, 2, 3 ... for the type of event) and covariates, pick the cause of interest, and get the sHRs with robust confidence intervals, three tests of the whole model, predicted cumulative incidence curves for covariate values you choose, the baseline hazard and a residual check. Everything runs in your browser. For the cumulative incidence curves and Gray's test first, see [[competing-risks]]; for ordinary survival see [[survival-analysis]], and to plan a study see [[survival-sample-size]].

## How to use it

1. Paste your data or open a CSV or Excel file. The example has 200 made-up patients: months to relapse (status 1) or death without relapse (status 2), treatment (0 or 1) and age.
2. Choose the time and status columns, the cause of interest and the confidence level. Tick the covariates for the model. Text columns become 0/1 columns against their first value.
3. Read the sHR table, then the tests, the predicted curves and the residual check.
4. Edit the covariate values of curves A, B and C to ask "what is the chance for this kind of person?" and type the times you want reported.

## What each part means

- **sHR**: exp(coefficient). Above 1 raises the cumulative incidence of the cause of interest, below 1 lowers it.
- **Robust SE**: the sandwich standard error of Fine and Gray, which also allows for the weights being estimated, as R does.
- **Wald, pseudo likelihood ratio and score tests**: three tests that all coefficients are zero. The Wald test uses the robust variance; the other two treat the weighted likelihood as real, so they are approximate.
- **Predicted curves**: 1 - exp(-L0(t) exp(x b)), where L0 is the baseline cumulative subdistribution hazard.
- **Residual check**: Schoenfeld-type residuals against event time. A drift (shown by the correlation with the time rank) suggests an effect that changes over time.

## The method

People who had a competing event stay in the risk set after it, with weight G(t) / G(T_i), where G is the Kaplan-Meier curve of the censoring times; everyone else has weight 1. The coefficients maximise the weighted partial likelihood by Newton-Raphson with step halving, the baseline hazard is the Breslow-type estimate d/L0(t) = d(t) / sum of w_j exp(x_j b), and the variance is A^-1 B A^-1 with B including the influence of estimating G.

## Worked example

In the example, 43 of 200 patients relapse, 34 die without relapse and 123 are censored. The sHR for treatment is 0.49 (95 % CI 0.26 to 0.95, p = 0.035): the new treatment roughly halves the cumulative incidence of relapse at any time, after allowing for death as a competing event. The sHR for age is 1.02 per year (0.98 to 1.06, p = 0.38). The Wald, likelihood-ratio and score tests give 4.85, 5.14 and 5.01 on 2 degrees of freedom. The predicted curves (below) show the cumulative incidence of relapse by month 40 near 39 % for an untreated patient of average age and near 22 % for a treated one. Choosing status 2 as the cause of interest refits the model for death without relapse (treatment sHR 1.64, p = 0.15).

![Predicted cumulative incidence of relapse for treatment 0, 1 and the average](/guides/fine-gray-regression/predicted-cif.png)

## Limits

R and Stata also fit time-varying covariates (cov2 and tf in crr), stratified models and the Fine-Gray model for left-truncated data, and give predicted curves with confidence bands. This tool has no time-varying covariates, no strata and no bands on the curves; its proportional-hazards check is a correlation of residuals with the rank of time, not a formal time-varying fit. With fewer than about 10 events per covariate the estimates are unstable and the tool warns you.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**Fine-Gray or cause-specific Cox?** Use cause-specific Cox models to understand how a covariate acts on the rate of one event (etiology), and Fine-Gray to predict or compare the chance of the event in the presence of competing events.

**Why do my numbers differ from crr in the fifth digit?** crr stops when its own step is below 1e-6; this tool iterates a little further. Everything else is the same formulas.

**What if there is only one event type?** Then there is no competing risk and the model equals a Cox model; use [[survival-analysis]].

**Can I include a categorical covariate?** Yes: a text column such as sex is turned into 0/1 columns against its first value, and the note under the results says which is the reference.
