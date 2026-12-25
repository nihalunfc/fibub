---
name: Mediation analysis
num: 3936
shelf: science
code: T1637
section: statistics
title: "Mediation analysis: indirect effect, bootstrap CI and moderation (free, online)"
seoTitle: "Mediation analysis online: free indirect effect calculator"
seoDescription: "Free mediation and moderation analysis online: paths a, b, c, c', bootstrap indirect effect, Sobel test, simple slopes, Johnson-Neyman. Private."
summary: "Test whether X affects Y through a mediator M, with a seeded bootstrap confidence interval for the indirect effect, the Sobel test and covariates. Or test moderation with simple slopes and the Johnson-Neyman region."
status: live
ads: false
order: 3702
icon: sigma
works: offline
updated: 2026-12-08
related: [regression-workbench, correlation-matrix, hypothesis-tests, anova-calculator, path-analysis]
sources:
  - "Mediation after Baron and Kenny (1986), Preacher and Hayes (2004, 2008) and Hayes (2022) PROCESS model 4 (percentile bootstrap, Sobel 1982); moderation after PROCESS model 1, simple slopes (Aiken and West 1991) and the Johnson-Neyman technique (Johnson and Neyman 1936; Bauer and Curran 2005). Numbers match statsmodels OLS and pingouin.mediation_analysis. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick X, M, Y" }
  - { icon: check, label: "Read paths" }
---

## What it does

Mediation asks **how** an effect happens. Does stress lead to low mood *because* it increases rumination? The model has three variables: a cause X, a mediator M and an outcome Y. The effect of X on M is path **a**, the effect of M on Y (holding X fixed) is path **b**, and what is left of X's effect on Y is the direct effect **c′**. The part that travels through M is the **indirect effect a × b**, and the total effect **c** is the sum of both. This tool fits the regressions, bootstraps the indirect effect (percentile interval, 5,000 resamples by default, seeded so you get the same answer again), and adds the Sobel test and the proportion mediated. You can control for covariates in every equation.

The second mode is **moderation**, which asks **when** an effect is stronger: does support soften the effect of stress on performance? It fits X, W and their product, tests the interaction, gives the effect of X at low, average and high W (simple slopes) and finds the Johnson-Neyman range where the effect is significant. Both modes match SPSS PROCESS models 4 and 1, and the numbers match statsmodels. For plain regression use [[regression-workbench]], and for the correlations to check first see [[correlation-matrix]].

## How to use it

1. Paste a table with a header row, or open a CSV or Excel file. Numbers only in the columns you use.
2. Choose Mediation or Moderation, then pick X, the mediator (or moderator) and Y.
3. Tick any covariates to control for.
4. Read the top sentence: for mediation, does the bootstrap interval exclude 0? For moderation, is the interaction significant, and where is the effect significant along W?
5. Read the paths table and the diagram or simple-slopes plot. Copy the result, or download the CSV, SVG figure, or a PNG, PDF or Word report.

## What each setting does

- **Bootstrap resamples and seed**: how many times rows are drawn with replacement to build the interval of a × b. More resamples make the interval steadier; the seed makes it repeatable.
- **Confidence level**: 95 % by default.
- **Centre X and W** (moderation): subtracts the mean first, so the X coefficient is the effect at average W and the numbers are easier to read. Simple slopes and Johnson-Neyman values do not change.
- **Covariates**: added to every equation, so a, b and c are adjusted for them.
- **Sobel test**: z = a×b divided by its approximate standard error. It assumes a × b is normal, which it usually is not, so it is shown for reference and the bootstrap is the main result.

## Worked example

The built-in table has 40 people, with age (centred) as a covariate. Stress raises rumination: a = 0.656 (SE 0.106, p < 0.001). Rumination raises low mood a little once stress is held fixed: b = 0.396 (SE 0.225, p = 0.086). The total effect is c = 0.577 and the direct effect c′ = 0.317 (p = 0.134), so the indirect effect is a × b = 0.260. With 5,000 resamples and seed 1 the 95 % interval is 0.003 to 0.591, which only just excludes 0 (a 40,000-resample run gives 0.010 to 0.582). Sobel gives z = 1.69, p = 0.090, a reminder that the two methods can disagree near the edge. About 45 % of the total effect goes through rumination. In moderation mode the performance outcome has an interaction of 0.353 (SE 0.148, p = 0.023): the effect of stress is 0.894 at low support, 1.230 at average and 1.565 at high.

## FAQs

**Does this prove causation?** No. Mediation is a statement about a model. It supports a causal story only if the design (randomised X, measured order in time, no hidden common causes) does.

**Why does a × b equal c − c′?** With the same rows and ordinary least squares in all three equations the two are mathematically equal.

**What sample size do I need?** At least about 50 to 100 rows for medium paths. Small samples give wide, unstable intervals.

**Can M be a yes/no variable?** This version uses linear regression for all equations, so use numeric variables (0/1 is allowed for X or a covariate).

**What if the Johnson-Neyman range is outside my data?** Then the effect is significant (or not) across all your observed values, and the page says so.
