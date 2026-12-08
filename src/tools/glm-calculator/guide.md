---
name: GLM calculator
num: 3404
shelf: science
code: T1344
section: statistics
title: "GLM calculator: Poisson, negative binomial, gamma and logistic regression online"
summary: "Fit generalized linear models in the browser: Poisson, negative binomial, gamma and binomial (logit, probit, cloglog) with exposure offsets and categorical predictors. Rate ratios, deviance, AIC, overdispersion check and predictions. Free and private."
status: live
ads: false
order: 3405
icon: sliders
works: offline
updated: 2026-12-08
related: [regression-workbench, hypothesis-tests, descriptive-stats, p-value-adjuster, mixed-models, ordinal-regression, quantile-regression]
sources:
  - "Fisher scoring (iteratively reweighted least squares), as in McCullagh and Nelder, Generalized Linear Models (2nd ed., 1989). Negative binomial NB2 with alpha by maximum likelihood, as R MASS::glm.nb and statsmodels. Gamma log-likelihood and AIC with dispersion = deviance / n, as R. Checked against statsmodels GLM 0.15 on simulated data (coefficients, standard errors, deviance, Pearson chi-square, log-likelihood, AIC, predictions). Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick model" }
  - { icon: sigma, label: "Fit it" }
  - { icon: chart, label: "Read ratios" }
---

## What it does

A generalized linear model (GLM) is ordinary regression for responses that are not bell-shaped numbers: counts of events, yes/no outcomes, costs and other positive, skewed values. You choose a family (Poisson, negative binomial, gamma or binomial) and a link (how the average is tied to the predictors) and the tool fits it by maximum likelihood, the way SPSS, R's `glm` and Stata do. You get coefficients with standard errors, z or t tests and confidence intervals, rate or odds ratios, deviance, Pearson chi-square, dispersion, AIC and BIC, a likelihood-ratio test against the intercept-only model, an overdispersion check, residual plots and predictions. Everything runs in your browser; your data never leave the page.

For a plain numeric response with a straight-line model, start with [[regression-workbench]]; to compare groups without a model, use [[hypothesis-tests]]; to see what your columns look like first, try [[descriptive-stats]].

## How to use it

1. Paste a table with a header row (or open a CSV or Excel file). Pick the example to see the layout.
2. Choose the response column, the family and the link. For counts per unit of time or population, pick an **exposure** column: the tool uses its logarithm as an offset, so the coefficients become rates.
3. Tick the predictors. Text columns become groups against a reference group you choose; tick "treat as groups" for numbers such as a dose code or a year that should be categories.
4. Read the coefficient table, the fit facts and the overdispersion note, and try the Predict card.

## What each setting does

- **Poisson** (log link): average counts. exp(coefficient) is a rate ratio. It assumes the variance equals the mean.
- **Negative binomial** (log link): counts with extra spread. The spread parameter alpha is found by maximum likelihood (variance = mean + alpha × mean²), and the standard errors are conditional on it, as in R's `glm.nb`.
- **Gamma** (log or inverse link): positive, right-skewed values such as costs or waiting times. The dispersion is estimated from the data and tests use t.
- **Binomial** (logit, probit or complementary log-log): a yes/no response. exp(coefficient) is an odds ratio with logit and a hazard ratio with cloglog. Pick which value counts as "yes". For grouped counts (see below) pick a **trials column** instead.
- **Trials column (binomial only)**: for grouped data. The response column holds the number of events in each row and the trials column the number of cases tried, as most published logistic models are printed ("12 of 40 died at dose 3"). Leave it at "None" for one row per case.
- **Weights column (binomial only)**: each row counts that many times (a frequency weight). With a trials column the weight multiplies the trials.
- **Exposure (offset)**: adds log(exposure) with its coefficient fixed at 1, so counts of different observation time or population size are comparable.
- **Estimate the dispersion** (quasi-Poisson, quasi-binomial): scales the standard errors by Pearson chi-square / df and uses t tests; a quick guard when counts are overdispersed.
- **Compare with**: the reference group for each text predictor. Changing it changes the coefficients, not the fit.

## Grouped counts: events out of trials

Published logistic, probit and complementary log-log models usually come as counts: events and trials for each combination of the predictors. Give the tool one row per combination, the events as the response and the number of trials as the trials column. It fits events / trials with the trials as weights, which is what R's `glm(cbind(events, trials - events) ~ ...)` and statsmodels' `GLM` with a two-column response do. Everything that depends on the rows follows that convention: the residual degrees of freedom are rows minus coefficients, the deviance and Pearson chi-square are summed over rows, the deviance and Pearson residuals are per row, and the log-likelihood and AIC include the binomial coefficients.

**Why the deviance differs from the 0/1 form of the same data.** The coefficients and standard errors are identical whether you enter 400 individual 0/1 rows or 10 grouped rows. The deviance is not. The deviance compares the model with a saturated model that has one free probability per row. With individual cases that saturated model predicts each 0 or 1 exactly, so its likelihood is 1 and the deviance only restates the fitted model's own likelihood; it says nothing about fit and has one row per case minus p degrees of freedom. With grouped rows the saturated model has one free proportion per group, so the deviance measures how far the fitted proportions are from the observed ones, on rows minus p degrees of freedom. That is why a paper's "residual deviance 8.56 on 7 df" cannot be reproduced from 0/1 rows. The same is true of Pearson chi-square, and of the log-likelihood and AIC (which differ by the constant binomial coefficients, and so agree for comparing models).

The tool then adds the **goodness-of-fit test**: the deviance against a chi-square with the residual df, and the Pearson version. A small p means the model leaves more spread between groups than a binomial allows (a missing term, or overdispersion). It is reliable only when most rows have at least 5 expected events and 5 expected non-events; with fewer, do not trust it. If Pearson chi-square / df is well above 1, tick "Estimate the dispersion" for quasi-binomial standard errors (the dispersion is then a decimal, Pearson chi-square / residual df, not a whole number). A model with as many coefficients as rows is saturated and has nothing left to test.

## Worked example

The built-in example has 16 observation sessions at two sites, control or treated, with the hours watched and the number of visits. With a Poisson model, a log link and hours as the exposure, the treated group has a rate ratio of 1.743 (95 % CI 1.315 to 2.311, p = 0.0001): visits come about 74 % more often per hour. Site B against site A gives a rate ratio of 0.870 (CI 0.663 to 1.143, p = 0.32), no clear difference. The deviance is 14.83 on 13 df and the Pearson chi-square / df is 1.17, so there is no sign of overdispersion. The whole-model likelihood-ratio test gives χ² = 16.51 on 2 df, p = 0.0003. The same numbers come out of statsmodels.

For grouped counts, the built-in "Deaths out of trials" example has 10 rows (5 doses in each of 2 groups, 40 or 30 trials per row). A logistic model on dose and group gives an odds ratio of 2.47 per dose step (coefficient 0.905, standard error 0.109), group B against A 1.06 (p = 0.82), a residual deviance of 8.560 on 7 df (p = 0.29) and Pearson chi-square 8.490, which is 1.21 per df, so no sign of overdispersion. The same data entered as 350 separate 0/1 rows give the same coefficients and standard errors but a deviance of 352.5 on 347 df.

## FAQs

**What is overdispersion?** Counts that vary more than a Poisson model allows (Pearson chi-square / df well above 1). The standard errors are then too small. Switch to negative binomial, or tick the dispersion box.

**How do I get a rate rather than a count?** Choose the exposure column (person-years, hours, population). The offset is log(exposure).

**Why is the binomial overdispersion check greyed out?** With 0/1 outcomes the Pearson ratio says little; it needs grouped counts. Give the tool events and trials and the check and the goodness-of-fit test appear.

**Why do AIC values differ from another program?** Programs count parameters differently for gamma and negative binomial (the extra dispersion parameter). Here the extra parameter is counted, and gamma follows R. Compare AIC only between models in the same program on the same rows.

**Can I use this for logistic regression?** Yes: binomial with the logit link. [[regression-workbench]] has a dedicated logistic mode with extra diagnostics.
