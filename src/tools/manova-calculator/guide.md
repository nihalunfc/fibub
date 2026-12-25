---
name: MANOVA
num: 4064
shelf: science
code: T1764
section: statistics
title: "MANOVA: one-way and two-way multivariate analysis of variance online (free)"
summary: "Test whether groups differ on several outcomes at once: Pillai, Wilks, Hotelling-Lawley and Roy with F and p, Box's M, Levene, follow-up ANOVAs with Holm, discriminant functions and a scores plot. Free and private."
seoTitle: "MANOVA online: free one-way and two-way calculator"
seoDescription: "Run one-way or two-way MANOVA in your browser: Pillai, Wilks, Roy, Box's M, follow-up ANOVAs and a discriminant scores plot. Private."
status: live
ads: false
order: 4064
icon: sigma
works: offline
updated: 2026-12-08
related: [ancova-calculator, path-analysis, anova-calculator, correlation-matrix, regression-workbench]
sources:
  - "Multivariate linear model with sum-to-zero coding, Type III tests. Pillai (1955), Wilks (1932) with Rao's F, Hotelling-Lawley with the F of McKeon (as in SAS), Roy (1945) with the upper-bound F; Box (1949) for Box's M; Holm (1979) for the follow-up adjustment; discriminant functions after Fisher (1936) with Bartlett's chi-square for the dimensions. Checked against R manova() on balanced data and statsmodels MANOVA on unbalanced data, scipy for Levene and numpy for Box's M. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick columns" }
  - { icon: check, label: "Read tests" }
  - { icon: chart, label: "Scores plot" }
---

## What it does

MANOVA (multivariate analysis of variance) asks whether groups differ on several outcomes taken together, for example three test scores for pupils taught by three methods. Running one ANOVA per outcome gives you extra chances of a false alarm and ignores how the outcomes move together; MANOVA tests them as one. It is the everyday job people open SPSS (General Linear Model, Multivariate) or R `manova()` for.

You paste a table, choose one or two group columns and two or more numeric outcome columns, and get the four classic multivariate tests with F approximations and p values, an effect size, follow-up ANOVAs for each outcome (Holm-adjusted), the group means, Box's M and Levene's tests for the assumptions, the discriminant functions that show which outcomes carry the difference, and a plot of the group clouds in discriminant space. Everything runs in your browser. After MANOVA, [[ancova-calculator]] adds a covariate, [[anova-calculator]] handles a single outcome, and [[path-analysis]] models how the outcomes relate to each other.

## How to use it

1. Paste your data (header row, one row per subject) or open a CSV or Excel file. The example has 60 pupils, a teaching method, a school type and three scores.
2. Choose Factor A. Add Factor B for a two-way design (with the interaction). Tick the outcome columns.
3. Read the sentence at the top, then the multivariate tests. If an effect is significant, read the follow-up ANOVAs (use the Holm p) and the discriminant functions to see where.
4. Download the tables as CSV, the plot as SVG, or a PNG, PDF or Word report.

## What each setting does

- **Factor A and Factor B**: the grouping columns. Text or numeric codes both work. Leave B at none for a one-way analysis.
- **Outcomes**: the numeric columns tested together. Two or more.
- **Plot discriminant scores of**: which effect the discriminant functions and the scores plot describe.
- **Significance level**: the cut-off used in the summary sentence.

## The method

The model is Y = XB + E fitted by least squares with sum-to-zero coding, so each effect is tested after all the others (Type III, the SPSS default; for balanced data this equals R's sequential tests). For an effect, H is the hypothesis (between-group) matrix and E the error matrix; the eigenvalues of E^-1 H give Pillai's trace, Wilks' lambda, the Hotelling-Lawley trace and Roy's greatest root. Pillai is the most robust to unequal groups and to non-normal data, Wilks is the most quoted, Roy is most powerful when a single dimension carries the effect (its F is an upper bound). The multivariate partial eta squared is 1 - Lambda^(1/s). Follow-up F tests use the diagonal of H and E. Discriminant coefficients are eigenvectors of E^-1 H scaled so each function has unit pooled within-group variance.

## Worked example

With the built-in data and both factors, teaching method has Wilks' lambda 0.4977, F(6, 104) = 7.236, p < 0.001 (Pillai 0.5217, F(6, 106) = 6.234, p < 0.001), school type has lambda 0.8999, F(3, 52) = 1.928, p = 0.136, and the interaction is not significant (p = 0.245). Box's M = 39.07, chi-square(30) = 33.58, p = 0.298, so equal covariance matrices are plausible. The follow-up ANOVAs show method matters for maths (F(2, 54) = 18.15) and science (F = 17.7) more than for reading (F = 7.21), and the first discriminant function (96 % of the separation) is mostly maths and science. These numbers match R `manova()` on the same data.

![Scores of the pupils on the two discriminant functions for the three teaching methods, with group means and ellipses](/guides/manova-calculator/example.png)

## Limits

SPSS and R also offer repeated-measures (within-subject) MANOVA, covariates (MANCOVA), more than two factors, Type I and II sums of squares, robust and permutation versions and post-hoc contrasts on the multivariate effect. This tool does one-way and two-way between-subjects designs only. Box's M is very sensitive to non-normality; treat it as an alarm bell, not a verdict.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**Why not just run several ANOVAs?** Each test has its own chance of a false positive, and separate ANOVAs ignore the correlation between outcomes. MANOVA gives one overall answer first; the follow-ups use a Holm adjustment.

**Which of the four tests should I report?** Pillai's trace is the safe default, particularly with unequal group sizes. With two groups all four tests give the same p.

**How many rows do I need?** Every group needs more rows than there are outcomes for Box's M, and a common rule is at least 20 per group.

**What if Box's M is significant?** Use Pillai's trace, keep group sizes similar, and consider that the test over-reacts to non-normal data.
