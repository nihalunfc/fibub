---
name: ANCOVA calculator
num: 3405
shelf: science
code: T1345
section: statistics
title: "ANCOVA calculator: analysis of covariance with adjusted means online"
summary: "Compare groups after adjusting for 1 to 3 covariates: test for parallel slopes, ANCOVA table, adjusted means with standard errors and confidence intervals, Tukey, Holm or Bonferroni pairwise comparisons and a plot with parallel fitted lines. Free and private."
status: live
ads: false
order: 3406
icon: sigma
works: offline
updated: 2026-12-07
related: [anova-calculator, regression-workbench, hypothesis-tests, glm-calculator, mixed-models, manova-calculator]
sources:
  - "Sums of squares by comparing least-squares fits, as statsmodels anova_lm (Type III with sum-to-zero coding, Type I sequential). Adjusted means are predictions at the overall covariate means, as R emmeans. Tukey p-values from the studentized range distribution (sqrt(2)|t|, k, df), Holm and Bonferroni as in p.adjust. Equal-slopes test: F test comparing the additive model with the group x covariate model. Checked against statsmodels 0.15 and scipy on two data sets (1 and 2 covariates, unequal group sizes). Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick columns" }
  - { icon: sigma, label: "Run ANCOVA" }
  - { icon: chart, label: "Compare" }
---

## What it does

Analysis of covariance (ANCOVA) compares the means of two or more groups while adjusting for one or more continuous covariates, such as a pretest score, age or baseline weight. It removes the part of the outcome that the covariate explains, which usually shrinks the error and sharpens the comparison, and it corrects groups that started at different levels. This tool tests whether the group slopes are parallel (the key assumption), gives the ANCOVA table with partial η², adjusted means with standard errors and confidence intervals, pairwise comparisons with Tukey, Holm or Bonferroni adjustment, and a plot of the groups with their parallel fitted lines. It runs in your browser and your data stay on your device.

Without a covariate, use the one-way ANOVA in [[hypothesis-tests]] or the two-way tools in [[anova-calculator]]; for several predictors and no group focus, use [[regression-workbench]].

## How to use it

1. Paste a table with a header row (or open a CSV or Excel file): one row per subject, a group column, the outcome and one to three numeric covariates.
2. Choose the group column, the outcome and tick the covariates. Pick the pairwise adjustment and the confidence level.
3. Read the parallel-slopes check first. If it is fine, read the ANCOVA table, the adjusted means and the pairwise comparisons.
4. Download the tables as CSV, or the whole report as an image, PDF or Word file.

## What each setting does

- **Type II / III**: each term is tested after all the others. With no interaction in the model the two agree (SPSS Type III, R `car::Anova`). **Type I** enters the covariates first and the group last.
- **Adjusted means** are each group's predicted outcome with every covariate set to its overall average. They are the numbers to report instead of the raw means.
- **Pairwise adjustment**: Tukey (all pairs, the usual choice), Holm (stepwise, a little stronger than Bonferroni) or Bonferroni (multiply p by the number of pairs). Tukey and Bonferroni confidence limits are widened to match; Holm adjusts only the p-values, so its limits are the ordinary ones.
- **Plot against**: with several covariates the plot shows one of them, with the others held at their means, so the lines stay parallel.
- **Slope test**: an F test of the group × covariate interactions. A small p-value means the groups respond differently to the covariate, and the adjusted means then depend on where you compare them.

## Worked example

The built-in data are made up: 21 students taught by method A, B or C, with a pretest and a posttest score (7 each). Raw posttest means are 18.33, 20.43 and 17.16. After adjusting for the pretest (average 12.81), the means become 18.09, 20.19 and 17.63. The groups differ, F(2, 17) = 10.96, p = 0.0009, partial η² = 0.56. The pretest slope is 1.235 points per point (p < 0.0001). B beats A by 2.10 points (Tukey p = 0.006) and C by 2.57 (p = 0.001); A and C do not differ (p = 0.71). The slope test gives F(2, 15) = 0.39, p = 0.68, so parallel lines are reasonable. The same numbers come out of statsmodels.

## FAQs

**What if the slopes are not parallel?** Then the treatment effect depends on the covariate. Report the groups at several covariate values, or fit separate slopes in [[regression-workbench]]. Do not rely on a single adjusted mean.

**Can the covariate be affected by the treatment?** Then adjusting for it can hide part of the real effect. Use baseline (before treatment) covariates.

**Why are the raw and adjusted means different?** The groups differ on the covariate. Adjusted means compare them as if they had the same covariate average.

**How many covariates can I use?** One to three here. With small groups, keep to about one covariate for every 10 to 15 rows.

**Can I use it for a repeated-measures design?** No: rows must be independent. Use the repeated-measures ANOVA in [[anova-calculator]] or a mixed model in [[mixed-models]].
