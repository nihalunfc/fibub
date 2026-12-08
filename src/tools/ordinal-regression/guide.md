---
name: Ordinal regression
num: 4065
shelf: science
code: T1765
section: statistics
title: "Ordinal regression: proportional-odds and multinomial logistic regression online (free)"
summary: "Fit proportional-odds (ordinal logit or probit) and multinomial logistic regression on pasted data: odds ratios with intervals, thresholds, likelihood-ratio test, AIC and BIC, a Brant test, a classification table and a probability plot."
seoTitle: "Ordinal regression online: free proportional odds"
seoDescription: "Ordinal and multinomial logistic regression in your browser: odds ratios, thresholds, Brant test, AIC and BIC, probability plot. Private."
status: live
ads: false
order: 4065
icon: sigma
works: offline
updated: 2026-12-08
related: [regression-workbench, glm-calculator, path-analysis, odds-risk-ratio, correlation-matrix]
sources:
  - "Proportional-odds (cumulative link) model of McCullagh (1980), JRSS B 42:109, fitted by maximum likelihood with exact derivatives. Multinomial logit by Newton-Raphson. Brant (1990), Biometrics 46:1171 for the proportional-odds test. Checked against statsmodels OrderedModel (logit and probit) and MNLogit, R MASS::polr, and an independent numpy implementation of the Brant test. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick model" }
  - { icon: check, label: "Read odds" }
  - { icon: chart, label: "Probabilities" }
---

## What it does

Ordinal regression models an outcome with ordered categories, such as poor, fair, good and excellent, or a 1 to 5 rating, from one or more predictors. The proportional-odds model gives each predictor a single odds ratio that applies at every step up the scale. When the categories have no order (bus, car, bike) the multinomial model gives one set of odds ratios per category against a reference. This is the everyday job people open SPSS (PLUM and multinomial logistic), R `polr` and `multinom` or Stata `ologit` for.

You paste a table, choose the outcome, type the category order, tick the predictors (numbers or text groups) and read coefficients with standard errors, z tests and odds ratios with intervals, the thresholds, the log-likelihood, AIC, BIC and a likelihood-ratio test against a model with no predictors, pseudo-R squared, a Brant test of the proportional-odds assumption, a classification table and a plot of the predicted probability of each category. It all runs in your browser. For a yes/no outcome use [[regression-workbench]] or [[glm-calculator]]; to turn an odds ratio into a risk ratio use [[odds-risk-ratio]].

## How to use it

1. Paste your data or open a CSV or Excel file. The example has 240 customers: satisfaction (ordered), how they travel (unordered), age, income and plan.
2. Choose Ordinal or Multinomial, then the outcome column. Type its categories from lowest to highest, separated by commas (numbers are sorted for you; words are listed alphabetically, so fix the order).
3. Tick the predictors. Text columns become 0/1 indicators against their first level.
4. Read the likelihood-ratio line, the odds ratios and the Brant test, then check the probability plot.

## What each setting does

- **Link**: logit gives odds ratios; probit assumes a normal latent variable and gives coefficients in standard-deviation units. Both fit alike in practice.
- **Reference category** (multinomial): the category the others are compared with.
- **Confidence level**: for coefficient and odds-ratio intervals.
- **Predictor on the x axis**: which predictor the probability plot varies (the others sit at their averages).

## The method

For ordered categories, P(Y <= j) = F(theta_j - x'beta) with F the logistic or normal distribution function and thresholds theta_1 < theta_2 < ... The log-likelihood is maximised by Newton-Raphson with exact first and second derivatives; standard errors come from the inverse observed information. Odds ratios are exp(beta) with Wald intervals. The multinomial model has log(P(Y=k)/P(Y=ref)) = x'beta_k. AIC = -2LL + 2k, BIC = -2LL + k ln(N). The Brant test fits a separate binary logit for every cut point, builds their joint covariance from the fitted probabilities and tests with a Wald chi-square whether the slopes are equal, overall and per predictor.

## Worked example

With satisfaction ordered Poor, Fair, Good, Excellent and predictors age, income and plan, the logit model has log-likelihood -305.56 (AIC 625.1) and a likelihood-ratio chi-square of 44.64 on 4 df (p < 0.001). Each extra unit of income multiplies the odds of a higher category by 1.03 (95 % CI 1.01 to 1.05), and the Premium plan against Basic by 5.23 (2.75 to 9.95). Age (OR 1.01) and the Standard plan (OR 0.97) show no clear effect. The thresholds are 0.92, 2.60 and 3.72. The Brant test gives chi-square 5.09 on 8 df (p = 0.75): no sign that the proportional-odds assumption fails. These match statsmodels and R `polr`. The multinomial model for how people travel has log-likelihood -244.98.

![Predicted probability of each satisfaction category as income rises](/guides/ordinal-regression/example.png)

## Limits

The real packages also fit partial proportional-odds and generalised ordered models, other links (complementary log-log), random effects, survey weights, interaction terms and offsets, and give more pseudo-R squared measures. This tool has main effects only. If a category is perfectly separated by a predictor the estimate is infinite and the tool says so rather than printing a huge number. The Brant test is available for the logit link.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**What does an odds ratio of 1.03 mean?** For each extra unit of the predictor, the odds of being in a higher category rather than a lower one (at any cut point) are multiplied by 1.03.

**Ordinal or multinomial?** Use ordinal when the categories have a natural order and the Brant test does not object; it needs fewer parameters. Otherwise use multinomial.

**Can I treat a 1 to 5 rating as a number?** You can with ordinary regression, but ordinal regression respects that the gaps between ratings need not be equal.

**How many rows do I need?** Roughly ten rows per predictor and category beyond the first, and some rows in every category.
