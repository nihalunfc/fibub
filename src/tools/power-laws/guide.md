---
name: Power laws
num: 4102
shelf: science
code: T1802
section: statistics
title: "Power law fitting tool: exponent, x_min, log-normal test, Zipf and 80/20"
summary: "Fit a power law to your numbers or a pasted text: maximum-likelihood exponent with x_min by KS distance, tests against log-normal and exponential, Zipf plot, Pareto 80/20, Lorenz curve and Gini."
status: live
ads: false
order: 4102
icon: sliders
works: offline
updated: 2026-12-08
related: [curve-fitter, distribution-explorer, benford-law, entropy-calculator, network-metrics]
sources:
  - "Clauset, A., Shalizi, C. R. and Newman, M. E. J. (2009), Power-law distributions in empirical data, SIAM Review 51(4), 661-703: maximum-likelihood exponents (continuous and discrete), x_min chosen by Kolmogorov-Smirnov distance, bootstrap goodness of fit, Vuong likelihood-ratio tests against log-normal and exponential alternatives."
  - "Zipf, G. K. (1949), Human Behavior and the Principle of Least Effort; Pareto, V. (1896), Cours d'economie politique; Newman, M. E. J. (2005), Power laws, Pareto distributions and Zipf's law, Contemporary Physics 46, 323-351 (Gini 1/(2a-3) and the top-share law for a tail exponent a)."
  - "Checked in tests/eqviz2/power-laws.mjs: Hurwitz zeta values zeta(2) = pi^2/6 and zeta(3) = 1.2020569, the hand-worked exponent 1 + 1/ln 2 for the data 1, 2, 4, the 80/20 exponent 2.161 (Gini 0.756), recovery of simulated exponents, and the bias of least-squares fits. All data in the examples are simulated; none are real city, income or word counts. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: curve, label: "Log-log plot" }
  - { icon: check, label: "Fit and test" }
---

## What it does

A **power law** says the chance of a value x falls like x to the minus α: big things are rare but not very rare, so there is no typical size. City populations, word counts, followers and wealth are often said to follow one. On a log-log plot a power law is a straight line, which is why people fit lines by eye or by least squares. That is the wrong tool: it gives a biased exponent, no honest error bar, and many other shapes (a log-normal especially) also look straight.

This tool does it the careful way, following Clauset, Shalizi and Newman (2009). It finds the start of the power-law tail (x_min) by the smallest Kolmogorov-Smirnov distance, gives the **maximum-likelihood exponent** α with its standard error (continuous or whole-number data), and tests the power law against a **log-normal** and an **exponential** with Vuong's likelihood ratio. It also draws the tail (CCDF) and the rank-size (Zipf) plots, the 80/20 rule, the Lorenz curve and the Gini coefficient. You can paste numbers, paste a text to count its words, or simulate data with a known exponent. Compare shapes with [[distribution-explorer]], fit other curves with [[curve-fitter]], and check digits with [[benford-law]].

## How to use it

1. Pick an example, or paste your numbers (any separators) or a text. Ten numbers are enough for the tool to fit (the fit needs at least 10 points in the tail); below about 50 points in the tail it fits anyway but shows a **Few points** warning with the exponent's 95% range, because the error bar is wide and the rival-model tests can rarely tell anything apart.
2. Leave "Where the tail starts" on Find it, or type your own x_min.
3. Read the Fit card: the exponent ± error, x_min and how many points are in the tail.
4. Read the rival table. A p-value below 0.1 means one model clearly wins; above, the data cannot tell them apart.
5. Switch the plot between the tail (CCDF) and rank-size, tap a point to read it, and try the goodness-of-fit simulation.

## Three exponents side by side: auditing a published fit

The Fit card prints the maximum-likelihood exponent and, directly under it, the two **least-squares** exponents that most published fits used: a straight line through the log-log **CCDF** (the tail plot), and a straight line through a **log-binned histogram**. Each shows how far it sits from the likelihood value ("−0.40 vs likelihood"). This is the quickest way to audit a Lotka, Zipf or Pareto exponent from a paper: paste or simulate data like the paper's, then see which of the three numbers the paper's method would have given. If the paper's value matches a least-squares line rather than the likelihood, its exponent is probably biased, and the gap on the page shows by how much. A least-squares fit also has no honest error bar, because the points of a CCDF are not independent.

Worked example: choose **Broken: least-squares slope is biased**. The data are 400 numbers from a true power law with α = 2.5 and x_min = 1. The likelihood gives 2.537, the CCDF line 2.404 (0.13 low) and the log-binned histogram line 2.139 (0.40 low), because the sparse tail bins are noisy and bend the line. Another sample would scatter these a little, but the least-squares values are low on average and the likelihood is not.

Very strong rejections: when a rival is rejected by a huge margin, the table shows p as "< 1e-16" (or a number such as 5.1e−15) and the goodness-of-fit simulation shows "p < 0.01" when none of its 100 simulated data sets fit worse. A p of exactly 0 is never printed, because it is only a limit of the arithmetic.

## What each setting does

- **Kind of data**: counts and other whole numbers use the exact discrete power law; anything else uses the continuous one. "Decide for me" chooses whole numbers when all values are whole and the median is 100 or less.
- **Where the tail starts**: the minimum value for which the power law is assumed. Too low and the body spoils the fit; too high and too few points remain.
- **Exponent α, x_min, size** (simulation): the true values to generate. Compare them with what the fit recovers.
- **Goodness-of-fit simulation**: makes 100 data sets from the fitted power law, refits each and reports the share that fit worse than yours. Below 0.1 rules the power law out.

## Worked example

With the default simulation of 1,000 numbers with a true exponent 2.5 and x_min 1, the fit finds x_min = 1.018, 971 points in the tail and α = 2.507 ± 0.048; the exponential rival is rejected (p below 0.0001) while the log-normal cannot be separated (p = 0.86). Now choose "Broken: least-squares slope is biased": the true exponent is 2.5, the likelihood gives 2.537, but a least-squares line through a log-binned histogram gives 2.14. For the 80/20 rule the top 20% hold 80% when the tail exponent is 2.161, which makes a Gini coefficient of 1/(2α − 3) = 0.756. The made-up incomes show a Gini of about 0.52, with the top 20% holding 58%.

## FAQs

**Does a straight line mean a power law?** No. Log-normal data bend only slowly and look straight over a few decades. The "log-normal looks straight" example is a log-normal, yet the fit finds an exponent and the likelihood test cannot separate the two. Passing the tests only means the data are consistent with a power law.

**How many points do I need?** The tool will fit from 10 numbers, but for a steady estimate you want a tail of 50 or more points, ideally hundreds. For 29 evenly spaced quantiles of a power law with exponent 2.5 and x_min fixed at 1 the fit gives α = 2.518 ± 0.282, a 95% range of 1.97 to 3.07, and the tool says so in a warning instead of refusing. With 25 points the error bar on the exponent is about ±0.3 and no rival can be ruled out.

**Why not fit a line to the log-log plot?** Points on a CCDF are not independent, the sparse tail bins of a histogram are noisy and log-transformed counts are biased, so the slope is too shallow or steep and its error bars are meaningless. Maximum likelihood is accurate and gives an honest error bar.

**Is anything uploaded?** No. All fitting happens in your browser and works offline. The examples are simulated, not real data.
