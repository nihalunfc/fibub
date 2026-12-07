---
name: Mixed models
num: 3408
shelf: science
code: T1348
section: statistics
title: "Mixed models: linear mixed-effects models with random intercepts and slopes online"
summary: "Fit a linear mixed model with random intercepts and an optional random slope by REML or ML: fixed effects with Satterthwaite p-values, variance components, ICC, group effects (BLUPs), AIC, BIC, likelihood-ratio tests and plots. Free and private."
status: live
ads: false
order: 3408
icon: wave
works: offline
updated: 2026-12-07
related: [anova-calculator, regression-workbench, reliability-analysis, glm-calculator, ancova-calculator]
sources:
  - "Model and profiled deviance as in Bates, Maechler, Bolker and Walker (2015), Fitting linear mixed-effects models using lme4, J. Statistical Software 67(1). Satterthwaite degrees of freedom from the Hessian of the REML deviance, as lmerTest (Kuznetsova, Brockhoff and Christensen 2017). Checked against lme4 on sleepstudy (Belenky et al. 2003): fixed effects 251.405 and 10.467, variances 612.09, 35.07 and 654.94, REML criterion 1743.628, Days df 17 and p = 3.3e-6; and against statsmodels MixedLM 0.15 (REML and ML) on simulated data. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick model" }
  - { icon: sigma, label: "Fit REML" }
  - { icon: chart, label: "Read effects" }
---

## What it does

Measurements are often clustered: several readings per patient, pupils within a school, plants in a plot. Ordinary regression treats every row as independent, which makes standard errors too small. A linear mixed model gives each group its own starting level (a random intercept) and, if you want, its own slope over time or dose (a random slope), and estimates how much groups vary. This tool fits that model for one grouping factor by REML (or ML), the same way lme4 and SPSS MIXED do. You get fixed effects with standard errors and p-values, variance components, the intraclass correlation (ICC), a prediction for every group (BLUPs), AIC, BIC and log-likelihood, likelihood-ratio tests and plots. It runs in your browser, so your data stay on your device.

For one-off group comparisons start with [[anova-calculator]], including its repeated-measures ANOVA; for independent rows use [[regression-workbench]]; for questionnaire scores across raters or items see [[reliability-analysis]].

## How to use it

1. Paste a long-format table with a header row (or open a CSV or Excel file): one row for each measurement, including a grouping column such as a subject or plant ID.
2. Choose the response, the grouping column and the fixed predictors. Text predictors become groups against a reference you choose; tick "treat as groups" for numeric codes.
3. Optionally pick a random slope (a numeric predictor, usually time).
4. Read the fixed effects, then the random effects and the ICC; check the residual plot and the group lines.

## What each setting does

- **Random intercept**: every group has its own baseline. Always included.
- **Random slope**: every group also has its own slope on the chosen predictor, correlated with its intercept (lme4's `(1 + x | group)`). It needs at least 3 groups and a few rows per group.
- **REML**: gives unbiased variance estimates and the usual tests of fixed effects. **ML**: use it to compare models with different fixed effects. The likelihood-ratio table always refits by ML.
- **p-values**: with REML, Satterthwaite degrees of freedom (as lmerTest) and t tests. With ML, or when a variance sits on zero, the normal curve (Wald z) is used, and the page says so.
- **ICC**: the share of unexplained variance that lies between groups (intercept variance over intercept plus residual variance). With a random slope it is shown at the mean of the slope variable.
- **BLUPs**: the model's best prediction of each group's deviation from the average, shrunk towards 0 for small groups.

## Worked example

The built-in data are made up: 10 plants measured weekly for 5 weeks, half on a basic and half on a rich diet. With a random intercept and a random slope for week, REML gives an average growth of 1.845 cm per week (SE 0.232, Satterthwaite df about 9, t = 7.95, p < 0.0001) and a diet effect of 1.545 cm (SE 0.802, df 8, p = 0.090). Plants differ in starting height (SD 1.32), in growth rate (SD 0.72 cm per week) and the two are slightly negatively correlated (−0.35); the residual SD is 0.48. The ICC at week 2 is 0.91. The REML log-likelihood is −66.31, matching statsmodels. The likelihood-ratio table shows the random slope is worth keeping (χ² = 44.9 on 2 df).

The classic lme4 check also works: reaction time against days of sleep deprivation for 18 subjects (sleepstudy) gives 251.405 and 10.467 for the fixed effects, with Days df 17 and p = 3.3e-6.

## FAQs

**How many groups do I need?** At least 5 or 6 for a random intercept, and more for a random slope. With very few groups, treat the group as a fixed effect instead.

**What does "singular fit" mean?** A variance came out at zero or the intercept and slope are perfectly correlated. The data do not support that much random structure; drop the random slope.

**Why do my p-values differ from SPSS or Stata?** Programs use different degrees-of-freedom methods (Satterthwaite, Kenward-Roger, containment, plain z). The estimates agree; only the p-values can differ in small samples.

**Can I have crossed or nested random effects?** Not here: one grouping factor with an intercept and one optional slope. Use R's lme4 for more.

**Can I use it for non-normal outcomes?** No: use the [[glm-calculator]] for counts and yes/no outcomes (without random effects).
