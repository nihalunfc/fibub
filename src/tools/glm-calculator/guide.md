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
updated: 2026-12-07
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
- **Binomial** (logit, probit or complementary log-log): a yes/no response. exp(coefficient) is an odds ratio with logit and a hazard ratio with cloglog. Pick which value counts as "yes".
- **Exposure (offset)**: adds log(exposure) with its coefficient fixed at 1, so counts of different observation time or population size are comparable.
- **Estimate the dispersion** (quasi-Poisson, quasi-binomial): scales the standard errors by Pearson chi-square / df and uses t tests; a quick guard when counts are overdispersed.
- **Compare with**: the reference group for each text predictor. Changing it changes the coefficients, not the fit.

## Worked example

The built-in example has 16 observation sessions at two sites, control or treated, with the hours watched and the number of visits. With a Poisson model, a log link and hours as the exposure, the treated group has a rate ratio of 1.743 (95 % CI 1.315 to 2.311, p = 0.0001): visits come about 74 % more often per hour. Site B against site A gives a rate ratio of 0.870 (CI 0.663 to 1.143, p = 0.32), no clear difference. The deviance is 14.83 on 13 df and the Pearson chi-square / df is 1.17, so there is no sign of overdispersion. The whole-model likelihood-ratio test gives χ² = 16.51 on 2 df, p = 0.0003. The same numbers come out of statsmodels.

## FAQs

**What is overdispersion?** Counts that vary more than a Poisson model allows (Pearson chi-square / df well above 1). The standard errors are then too small. Switch to negative binomial, or tick the dispersion box.

**How do I get a rate rather than a count?** Choose the exposure column (person-years, hours, population). The offset is log(exposure).

**Why is the binomial overdispersion check greyed out?** With 0/1 outcomes the Pearson ratio says little; it needs grouped counts.

**Why do AIC values differ from another program?** Programs count parameters differently for gamma and negative binomial (the extra dispersion parameter). Here the extra parameter is counted, and gamma follows R. Compare AIC only between models in the same program on the same rows.

**Can I use this for logistic regression?** Yes: binomial with the logit link. [[regression-workbench]] has a dedicated logistic mode with extra diagnostics.
