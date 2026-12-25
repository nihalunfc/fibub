---
name: Path analysis
num: 4000
shelf: science
code: T1700
section: statistics
title: "Path analysis: lavaan-style path models, fit indices and indirect effects online (free)"
summary: "Write a path model the way lavaan does (y ~ x1 + x2), fit it by maximum likelihood and read standardised paths, chi-square, CFI, TLI, RMSEA, SRMR, bootstrap indirect and total effects, and a path diagram."
seoTitle: "Path analysis online: free lavaan-style path models"
seoDescription: "Fit lavaan-style path models in your browser: paths, chi-square, CFI, RMSEA, SRMR, bootstrap indirect effects and a path diagram. Private."
status: live
ads: false
order: 4000
icon: sigma
works: offline
updated: 2026-12-08
related: [mediation-analysis, regression-workbench, correlation-matrix, factor-analysis, manova-calculator, cfa-model]
sources:
  - "Maximum-likelihood path analysis for recursive observed-variable models, with fit indices after Bentler (1990, CFI), Tucker and Lewis (1973), Steiger and Lind (1980, RMSEA) and Hu and Bentler (1999, cut-offs); formulas follow the lavaan package (Rosseel 2012, Journal of Statistical Software 48). Percentile bootstrap after Preacher and Hayes (2008). Checked against numpy. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Write model" }
  - { icon: check, label: "Read fit" }
  - { icon: chart, label: "Diagram" }
---

## What it does

Path analysis tests a chain of cause-and-effect ideas between measured variables. You write the model the way lavaan users do (`grade ~ study_hours + anxiety`), and the tool estimates every arrow, tests whether the whole drawing reproduces the correlations in your data, and works out the indirect and total effects along the chains. It is the everyday job people open lavaan or AMOS for when every variable is something you measured directly (no hidden "latent" factors).

It handles recursive models: arrows run one way, with no loops, and the leftover noise in different outcomes is assumed unrelated. For that kind of model the maximum-likelihood answer is the same as running one regression per outcome (with the residual variance divided by N), so the fit is exact and instant. You get unstandardised and standardised paths with standard errors, z tests and p values, the observed and implied covariance matrices, chi-square, CFI, TLI, RMSEA with its 90 % interval and SRMR, bootstrap intervals for indirect and total effects, and a drawn path diagram you can save as SVG or PNG. Everything runs in your browser and nothing is uploaded. For a single mediator with a covariate or a moderator use [[mediation-analysis]], for one regression use [[regression-workbench]], and to look at the correlations first use [[correlation-matrix]].

## How to use it

1. Paste your data (one column per variable, a header row of names) or open a CSV or Excel file. If you only have a published covariance or correlation matrix, switch to "Covariance matrix + N", paste it with the names on the first row and type the sample size.
2. Write the model, one line per outcome: `study_hours ~ motivation + sleep`. A variable can be an outcome in one line and a predictor in another. Names must match the column headers (spaces become underscores).
3. Read the sentence at the top and the fit table. Check the paths table for the arrows that matter, then the effects table for indirect and total effects.
4. Download the diagram (SVG or PNG), a CSV of every table, or a PNG, PDF or Word report.

## What each setting does

- **Bootstrap resamples and seed**: how many times the rows are redrawn to build the intervals for indirect and total effects. More resamples give steadier intervals; the seed makes them repeatable. With a covariance matrix only, new samples of N rows are drawn from a normal distribution with that covariance (a parametric bootstrap).
- **Confidence level**: for path and effect intervals. The RMSEA interval is always 90 %.
- **Diagram shows**: standardised paths (comparable across arrows) or the raw ones. Solid dark arrows are significant at 0.05, dashed grey ones are not.

## The method

Each outcome y with predictors x is fitted by maximum likelihood: b = Sxx^-1 sxy and residual variance psi = syy - sxy' b, where S is the sample covariance matrix with divisor N. The model-implied covariance matrix is Sigma = (I - B)^-1 Theta (I - B)^-T. Exogenous variables are held at their sample variances and covariances (lavaan's fixed.x = TRUE), so degrees of freedom = p(p+1)/2 - nx(nx+1)/2 minus the number of paths and residual variances. Chi-square = N (ln|Sigma| - ln|S| + trace(S Sigma^-1) - p). CFI and TLI compare it with a baseline where outcomes are unrelated to everything. RMSEA = sqrt(max(chi2 - df, 0) / (df N)) with a noncentral chi-square interval. Standard errors come from the expected information, so they are large-sample z tests; standardised paths use model-implied variances with delta-method standard errors.

## Worked example

The built-in data are 120 students with motivation, sleep, study hours, anxiety and grade (made-up numbers). The model is: study hours from motivation and sleep, anxiety from sleep, and grade from study hours, anxiety and motivation. Fit: chi-square(3) = 6.82, p = 0.078, CFI = 0.982, TLI = 0.947, RMSEA = 0.103 (90 % CI 0 to 0.208), SRMR = 0.043: the CFI and SRMR are good, the RMSEA interval is wide because there are only 3 degrees of freedom. Each extra hour of study goes with 3.43 more grade points (standardised 0.545, p < 0.001) and each point of anxiety with 2.70 fewer. Motivation affects grade directly (1.79) and through study hours (indirect 2.12, bootstrap 95 % CI 1.46 to 2.86), for a total of 3.91 (2.88 to 4.91). Sleep reaches grade only through study hours and anxiety (indirect 2.26, CI 1.43 to 3.10). The numbers match a numpy implementation of the lavaan formulas.

![Path diagram of the worked example: standardised paths between motivation, sleep, study hours, anxiety and grade](/guides/path-analysis/example.png)

## Limits

lavaan and AMOS also fit latent variables (factor analysis, full SEM), correlated disturbances, loops, multiple groups, equality constraints, categorical outcomes, missing data by full-information ML and robust (MLR) tests. This tool does none of those. SRMR here counts every variance and covariance; lavaan's exact count with fixed exogenous variables can differ slightly in the third decimal. Results are checked against an independent numpy implementation of the formulas, not against a lavaan run.

## Privacy

Your data and covariance matrices stay in your browser. Nothing is uploaded or stored.

## FAQs

**Does a good fit prove the causal story?** No. Fit only says the model does not contradict the correlations. Other arrow patterns can fit equally well, and only design (timing, randomisation) supports causation.

**Why does my saturated model show χ² = 0, CFI = 1 and RMSEA = 0?** When every possible arrow among the variables is included there is nothing left to test (df = 0), so the page says "Saturated, no fit information". Those numbers are not a sign of a perfect model: any saturated model gives them, whatever the data. They are kept in the table (marked as such) only so you can compare them with a paper that prints them. Remove an arrow you believe is zero to get a testable model.

**How many rows do I need?** At least 10 rows per estimated parameter is a common guide, and 100 or more for stable fit indices.

**Can I use ordinal or yes/no variables?** Treat them as numbers only if that makes sense (0/1 predictors are fine). For yes/no outcomes use logistic regression in the [[regression-workbench]].
