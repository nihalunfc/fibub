---
name: Confirmatory factor analysis
num: 4184
shelf: science
code: T1884
section: statistics
title: "Confirmatory factor analysis: lavaan-style CFA, fit indices and modification indices online (free)"
summary: "Test a factor model for your questionnaire or test items: write it the way lavaan does (f =~ x1 + x2 + x3), fit it by maximum likelihood and read loadings, factor correlations, CFI, TLI, RMSEA, SRMR, modification indices, reliability and a diagram."
seoTitle: "Confirmatory factor analysis online: free CFA"
seoDescription: "Free CFA in your browser: lavaan-style factor models, loadings, CFI, RMSEA, SRMR, modification indices, omega and AVE, with a diagram. Private."
status: live
ads: false
order: 4184
icon: sliders
works: offline
updated: 2026-12-08
related: [path-analysis, factor-analysis, regression-workbench, correlation-matrix]
sources:
  - "Maximum-likelihood confirmatory factor analysis after Joreskog (1969), Psychometrika 34:183; fit indices after Bentler (1990, CFI), Tucker and Lewis (1973), Steiger and Lind (1980, RMSEA) and Hu and Bentler (1999, cut-offs); modification indices as score tests after Sorbom (1989); composite reliability and average variance extracted after Fornell and Larcker (1981), Journal of Marketing Research 18:39. Formulas follow the lavaan package (Rosseel 2012, Journal of Statistical Software 48); robust corrections after Satorra and Bentler (1994, Latent Variables Analysis, Sage) and Yuan and Bentler (2000, Sociological Methodology 30:165); ordinal estimation after Olsson (1979, Psychometrika 44:443), Muthen (1984, Psychometrika 49:115) and Asparouhov and Muthen (2010, Mplus Web Note 12). Results checked against R lavaan 0.6-17 (ML, MLM, MLR and WLSMV) on made-up data."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Write model" }
  - { icon: check, label: "Read fit" }
  - { icon: chart, label: "Diagram" }
---

## What it does

Confirmatory factor analysis (CFA) tests an idea you already have about what a set of questions or measurements is measuring. You say which items belong to which hidden factor (for example "items 1 to 3 measure visual skill, items 4 to 6 measure reading"), and the tool checks whether the correlations in your data are what that idea predicts. It is the everyday job people open lavaan `cfa` or AMOS measurement models for, without installing anything.

You paste the item scores (or a published covariance matrix and the sample size), write the model one line per factor, and get the loadings with standard errors, factor correlations, item error variances, chi-square, CFI, TLI, RMSEA with its 90 % interval, SRMR, AIC and BIC, modification indices that show where the model is strained, composite reliability and average variance extracted for every factor, and a drawn measurement diagram. Everything runs in your browser. To explore how many factors there might be before testing them, start with [[factor-analysis]]; for arrows between measured variables use [[path-analysis]], and for scale reliability on its own [[reliability-analysis]].

## How to use it

1. Paste your data (one column per item, a header row of names) or open a CSV or Excel file. With only a covariance or correlation matrix, switch to "Covariance matrix + N", paste it with the names on the first row and type N.
2. Write the model, one line per factor: `visual =~ x1 + x2 + x3`. The names after `=~` must match the column headers. Add `x7 ~~ x8` to let two items share error, or `f ~~ 0*g` to fix two factors apart.
3. Read the sentence at the top and the fit table, then the loadings. Look at the modification indices only if the fit is poor.
4. Download the diagram (SVG or PNG), a CSV of every table, or a PNG, PDF or Word report.

## What each setting does

- **Scaling**: a hidden factor has no natural unit. "Marker" fixes the first loading of each factor at 1, so the factor is measured in that item's units. "Standardised" fixes each factor's variance at 1 so every loading is free. Fit, standardised loadings and factor correlations are identical either way.
- **Factor correlations**: free lets factors correlate (the usual choice); zero forces them apart, which is a much stronger claim and usually fits worse.
- **Estimator** (what the paper's methods section says it used):
  - *Maximum likelihood* (default): continuous, roughly normal items. Papers say "ML" or "maximum likelihood".
  - *Robust ML, Satorra-Bentler*: the same estimates, but the chi-square is divided by a scaling factor c and the standard errors are robust to skewed or heavy-tailed items. Papers say "Satorra-Bentler scaled chi-square", "robust ML", "MLM" (lavaan) or "ML with robust standard errors". It needs the raw rows, because the correction uses the fourth moments of the data.
  - *Robust ML, Yuan-Bentler*: the correction behind Mplus "MLR" and lavaan `estimator = "MLR"`, with the observed information. It is the most common choice when a paper says "robust maximum likelihood (MLR)". For complete data it differs from Satorra-Bentler by a percent or two. Raw rows needed.
  - *Ordinal items, WLSMV*: for Likert-type items with a few ordered categories (agree to disagree, yes/no). The items are treated as cut-up versions of hidden normal variables; thresholds and polychoric (tetrachoric for two categories) correlations are estimated first, then the model is fitted to them by diagonally weighted least squares, with a mean-and-variance adjusted chi-square. Papers say "WLSMV", "DWLS", "polychoric correlations" or "ordinal CFA", and "robust CFI/TLI/RMSEA". The loadings are on the hidden-variable scale, so they are not comparable with ML loadings. Raw rows needed, items with up to 12 categories.
  With a robust estimator the table shows the unscaled chi-square, the scaling factor, the scaled chi-square and its p, and CFI, TLI and RMSEA worked out from the scaled statistics (lavaan's "scaled" values). The headline uses the scaled values.
- **Confidence level**: for the intervals on loadings. The RMSEA interval is always 90 %.

## The method

Each item is a loading times its factor plus its own error, so the covariance matrix of the items is Sigma = Lambda Phi Lambda' + Theta, with Lambda the loadings, Phi the factor variances and covariances and Theta the error variances. The tool finds the numbers that minimise F = ln|Sigma| + trace(S Sigma^-1) - ln|S| - p, where S is the sample covariance matrix with divisor N, using Fisher scoring with exact derivatives. Chi-square = N F on df = p(p+1)/2 minus the number of free numbers. CFI and TLI compare it with a model in which the items are uncorrelated. RMSEA = sqrt(max(chi-square - df, 0) / (df N)), with a 90 % interval from the noncentral chi-square distribution. SRMR is the root mean square of the standardised residuals.

Standard errors come from the expected information (as lavaan reports by default); standardised values use the delta method. A modification index is the score test for one fixed-at-zero number (a cross-loading or a shared error): N g^2 / (4 k), roughly the drop in chi-square if you freed it. Composite reliability (omega) = (sum of loadings)^2 phi / ((sum of loadings)^2 phi + sum of error variances); the average variance extracted (AVE) is the mean share of each item's variance that the factor explains. The model is checked for identification before fitting, so an under-identified model gets a plain message instead of nonsense.

## Worked example

The built-in data are 300 made-up respondents answering nine items: x1 to x3 are meant to measure "visual", x4 to x6 "textual" and x7 to x9 "speed". With the first model (three correlated factors, each item on one factor) the fit is chi-square(24) = 44.15, p = 0.007, CFI = 0.981, TLI = 0.972, RMSEA = 0.053 (90 % CI 0.027 to 0.077), SRMR = 0.039: good by the usual cut-offs, but the chi-square test objects. The largest modification index is "visual =~ x9" at 21.1: item 9 also picks up visual skill. Freeing that one loading (button "Add the cross-loading") gives chi-square(23) = 24.73, p = 0.36, CFI = 0.998, RMSEA = 0.016; the new loading is 0.46 (SE 0.09). The factors correlate 0.57 (visual and textual), 0.62 (visual and speed) and 0.40 (textual and speed). The "textual" factor is very reliable (omega 0.92, AVE 0.79) while "visual" is weaker (omega 0.65, AVE 0.40). Forcing all nine items onto one factor gives chi-square(27) = 271.3, CFI = 0.77 and RMSEA = 0.17: a clearly poor fit. All of these agree with R lavaan on the same data.

![Measurement diagram of the worked example: three factors, nine items, standardised loadings and factor correlations](/guides/cfa-model/diagram.png)

## Limits

lavaan and AMOS also fit full structural models, several groups with invariance tests, missing data by full-information ML, the Brosseau-Liard "robust" variants of RMSEA and CFI, weighted least squares with the full weight matrix (ADF, WLS) and ordinal models with covariates (MIMIC) or thresholds that differ between groups, bifactor and second-order models with labelled constraints and bootstrap standard errors. This tool fits first-order models for continuous items (ML, MLM, MLR) or ordinal items (WLSMV, delta parameterisation, no modification indices and no AIC/BIC) with complete rows; use a path or SEM program for the rest. Two correlated factors with two items each can be identified, but a factor with fewer than three items is fragile. With small samples (under about 200) fit indices are unstable, and chi-square flags tiny misfits in large ones.

## Privacy

Your data and covariance matrices stay in your browser. Nothing is uploaded or stored.

## FAQs

**What is the difference between this and exploratory factor analysis?** Exploratory analysis lets the data suggest the factors. CFA fixes which items belong to which factor in advance and tests that claim. Do not run both on the same sample and report only the CFA.

**Which estimator should I choose to match a paper?** Use the one the paper names. If it only says "robust" for continuous items, MLR (Yuan-Bentler) is the most likely, and Satorra-Bentler when the software was EQS, Mplus MLM or lavaan MLM. Five or more categories that are not badly skewed are often analysed as continuous with MLR; four or fewer categories or strong floor and ceiling effects call for WLSMV. Fit indices from WLSMV and from ML are different quantities and should not be compared with each other.

**Why do robust and plain standard errors differ?** The plain ones assume normal items. With skewed or heavy-tailed items they are too small or too large; the robust ones use the data's own fourth moments. With normal data the two agree closely.

**Can I add paths between factors?** No. Factor covariances are estimated; regression paths between factors need a full SEM program.

**My model says it is not identified. What do I do?** Each factor needs three items (two if it correlates with another factor). Remove a free number or add items.

**Should I add every suggested modification?** No. Add one only when it makes sense in terms of the items (similar wording, the same method) and re-test on new data if you can.

**What do the cut-offs mean?** They are the rules of thumb of Hu and Bentler (1999): CFI and TLI at least 0.95, RMSEA at most 0.06 and SRMR at most 0.08. They are guides, not laws.
