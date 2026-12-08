---
name: Propensity matching
num: 3718
shelf: science
code: T1588
section: statistics
title: "Propensity score matching calculator with balance table and Love plot (free)"
summary: "Estimate propensity scores with logistic regression, match treated and control rows (1:1 or 1:k, caliper, with or without replacement), or weight them, then check balance and the effect. Runs in your browser."
seoTitle: "Propensity Score Matching Calculator (Free, Online)"
seoDescription: "Match treated and control rows on propensity scores or weight them, then check balance with a Love plot and estimate the effect. Free, in your browser."
status: live
ads: false
order: 3705
icon: sliders
works: offline
updated: 2026-12-08
related: [regression-workbench, glm-calculator, difference-in-differences, plot-maker]
sources:
  - "Method: Rosenbaum and Rubin (1983) propensity scores; nearest-neighbour matching on the logit with a caliper in standard deviations (Austin 2011); standardised mean differences and the 0.1 rule of thumb (Austin 2009); inverse probability weights for ATE and ATT (Hernan and Robins). Matching order and caliper follow the defaults of the R package MatchIt. Example data made up."
flow:
  - { icon: table, label: "Your table" }
  - { icon: sliders, label: "Match" }
  - { icon: chart, label: "Balance" }
  - { icon: download, label: "Download" }
---

## What it does

When people were not assigned to a treatment at random, the treated and untreated groups usually differ in other ways too: older, richer, sicker. A **propensity score** is each row's chance of being treated, given the things you measured about it. Comparing treated and untreated rows that have **similar scores** takes much of that difference away.

This tool fits the score with a logistic regression, then either **matches** each treated row to the nearest control rows, or **weights** every row by the inverse of its probability of the group it is in. It then shows whether the groups really look alike afterwards (a balance table with standardised mean differences, a Love plot and overlap histograms) and, if you give an outcome column, the effect with a confidence interval. Prepare and check your table first with the [[regression-workbench]], or model the effect over time with [[difference-in-differences]].

## How to use it

1. Paste a table with a header row, or open a CSV or Excel file. One row per person or unit.
2. Choose the **treatment column** (two values, such as 1 and 0 or yes and no) and, if you have one, the **outcome column**.
3. Tick the **covariates**: things measured before the treatment that may affect both who gets it and the outcome. Text columns are turned into 0/1 columns for you.
4. Read the balance table. Differences under 0.1 are green. If some are still large, try a caliper, more controls per treated row, or add covariates.
5. Download the matched sample as CSV, or the whole report as an image, PDF or Word file.

## What each setting does

- **Controls per treated row (1:k)**: how many controls each treated row gets. More controls use more data but match less closely.
- **Caliper**: the largest allowed distance, in standard deviations of the logit of the score. A treated row with no control that close is dropped. 0.2 is a common choice; 0 means no limit.
- **With replacement**: a control may serve several treated rows. Matches are closer, and the control gets a higher weight.
- **Inverse probability weights**: every row gets a weight instead. **ATE** answers "what if everyone were treated?", **ATT** "what did it do for those treated?". **Stabilised** weights are scaled to average about 1, which keeps the standard errors steadier.
- **Standardised mean difference (SMD)**: the difference in means divided by the pooled standard deviation before matching. It lets you compare covariates measured in different units.

## Worked example (made-up data)

The sample has 60 people, 24 of whom took a training course; the outcome is income afterwards. Before matching the groups differ a lot: the SMD is 0.675 for age, 0.482 for education and 0.362 for marriage, and the raw income gap is 5,800.9 (95 % CI 3,813.7 to 7,788.1). With 1:1 matching without replacement and a caliper of 0.2, 6 treated rows find no close control and are dropped. In the 18 matched pairs the SMDs fall to 0.178 for age, -0.100 for education and 0 for marriage, and the effect on the treated is **3,107.4** (SE 1,254.2, 95 % CI 649.3 to 5,565.6). The raw gap was too large: part of it was because the trained group was older and more educated. The made-up data were built with a true effect of 2,500.

## How it was checked

Propensity coefficients and scores match statsmodels' Logit; the SMDs match numpy; effect estimates, standard errors and p values match statsmodels' weighted least squares with HC1 robust errors. The greedy matching (highest score first, nearest control, rounds for 1:k) was compared with an independent implementation on a 60-row data set, with and without replacement and with a caliper.

## Frequently asked questions

**Does matching remove hidden differences?** No. It only balances what you measured. If an unmeasured factor drives both treatment and outcome, the estimate is still biased.

**Why were treated rows dropped?** Their nearest control was outside the caliper, or controls ran out when matching without replacement. The tool lists how many; the effect then applies to the matched treated rows only.

**Are the standard errors exact?** They treat the scores as known, so they can be slightly too small. Bootstrapping the whole procedure is better for a paper.

**Is my data uploaded?** No. Everything runs in your browser and works offline.
