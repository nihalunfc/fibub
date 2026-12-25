---
name: Mixed cosinor
num: 4183
shelf: science
code: T1883
section: physiology
title: "Mixed cosinor: population-mean and mixed-effects cosinor rhythm analysis for several subjects online (free)"
summary: "Cosinor analysis for several subjects: per-subject fits, population-mean MESOR, amplitude and acrophase with Bingham confidence regions, a rhythm test, group comparison and a mixed-effects cosinor with random intercepts or random amplitude."
status: live
ads: false
order: 4183
icon: curve
works: offline
updated: 2026-12-08
related: [cosinor-rhythm, time-series-analyser, mixed-models]
sources:
  - "Bingham, Arbogast, Cornelissen, Lee and Halberg (1982), Inferential statistical methods for estimating and comparing cosinor parameters, Chronobiologia 9:397-439; Cornelissen (2014), Cosinor-based rhythmometry, Theoretical Biology and Medical Modelling 11:16; Zar (1999), Biostatistical Analysis, for the Watson-Williams test; Pinheiro and Bates (2000), Mixed-Effects Models in S and S-PLUS, for the linear mixed model. Checked against an independent numpy implementation of Bingham's formulas (per-subject least squares, Hotelling T-squared, confidence region limits by dense sampling of the ellipse, two-sample tests) and statsmodels MixedLM (maximum likelihood) for three random-effects structures. Example data made up. The summary input fits a weighted cosinor (weights 1/SEM squared) and was checked against statsmodels WLS and scipy."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Set period" }
  - { icon: check, label: "Read rhythm" }
  - { icon: chart, label: "Compare" }
---

## What it does

A cosinor fits a cosine wave to a rhythm: the MESOR is the rhythm-adjusted mean, the amplitude is half the swing from lowest to highest, and the acrophase is the time of the peak. With one subject that is simple; with several subjects you want one answer for the population, and a way to compare groups. This tool gives two. The population-mean cosinor (Bingham 1982) fits each subject separately and averages the fits, with a confidence region for the average amplitude and acrophase and a Hotelling test that the population has a rhythm. The mixed-effects cosinor fits all subjects at once by maximum likelihood, with random intercepts or random amplitude and timing for each subject. It covers the everyday jobs people open the R packages `cosinor`, `cosinor2` and `nlme` for. For a single series use [[cosinor-rhythm]]; to look for the period first see [[time-series-analyser]].

## How to use it

1. Paste a table with one row per measurement: subject, time, value and optionally a group. The example has 12 made-up shift workers, with body temperature measured over three days.
2. Choose the columns, the time unit and the period in hours (24 for a daily rhythm).
3. Pick the random-effects structure and the method for the mixed model. If you chose a group column, pick the two groups to compare.
4. Read the population-mean table, the mixed model, the group tests and the per-subject table, then the plots.

## What each option does

- **Intercept only**: subjects differ in MESOR but share the rhythm. **Independent** and **correlated** let each subject have their own amplitude and peak time as well.
- **Maximum likelihood** or **restricted maximum likelihood**: the way the variances are estimated. Use maximum likelihood to compare models.
- **Confidence region plot**: the ellipse for (cos, sin). If it excludes the origin the rhythm is detected; the amplitude limits are its nearest and farthest points, and the peak-time limits are the two lines from the origin touching it.
- **Data format: summary** (one row per time point with a mean and its SEM, or SD and n): for papers that give only group means, for example numbers digitised from a figure. The tool fits one weighted cosinor to the means, with weights 1/SEM² (an SD is turned into an SEM by dividing by the square root of n). **SEMs as relative weights** (default) multiplies the covariance by the weighted residual mean square and uses F and t values on (points - 3) degrees of freedom, as R `lm` with weights does; **SEMs as exact** trusts the SEMs as the true standard errors and uses chi-square and normal values. Either way the interval depends on the reported SEMs, so a digitised or rounded SEM gives a digitised or rounded interval. There are no subjects in this format, so there is no mixed model, no group comparison and no per-subject table, and at least 4 time points are needed.

## The method

For subject i the fit is y = M + b cos(2 pi t / period) + g sin(2 pi t / period); the amplitude is sqrt(b^2 + g^2) and the peak time atan2(g, b) period / (2 pi). The population mean averages (M, b, g) over subjects; its covariance is the between-subject covariance divided by the number of subjects; the zero-amplitude test is Hotelling T-squared with F = (k - 2) / (2 (k - 1)) T-squared on (2, k - 2) degrees of freedom. Group tests: Welch t for MESOR and amplitude, a two-sample Hotelling test on (b, g) and a Watson-Williams test on the peak angles. The mixed model profiles the likelihood over the relative covariance of the random effects.

## Worked example

In the example data the population MESOR is 36.86 degrees, the amplitude 0.27 (95 % region limits 0.20 to 0.40) and the peak at 18.3 h (16.1 h to 21.4 h), with Hotelling p < 0.001. The mixed model with random intercepts agrees: amplitude 0.26 and peak at 18.3 h, likelihood-ratio chi-square 113 on 2 degrees of freedom. Comparing day-shift and night-shift workers, the amplitudes are 0.41 and 0.29 and the peaks at 16.1 h and 21.1 h; the joint Hotelling test (F = 44.4 on 2 and 9 degrees of freedom) and the Watson-Williams test on the peak times are both highly significant, while the MESOR does not differ (p = 0.88).

![Body temperature of 12 subjects with each subject's fitted curve and the population curves](/guides/mixed-cosinor/curves.png)

## Limits

The R packages also fit several periods at once, non-linear cosinors, covariates in the rhythm parameters and more complex random-effect structures (nested subjects, correlated errors). The summary format treats the means as independent, which they are not if the same animals were measured at every time point (the SEMs of repeated measures understate the uncertainty). This tool fits one period at a time, with subject-level random effects only, and uses a large-sample region for the mixed model, which is a little too narrow with few subjects. The population-mean method needs at least 3 subjects with 5 or more values each spread over the cycle; the Watson-Williams test is rough if the peak times are widely spread.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**Population-mean or mixed model?** The population-mean cosinor needs enough data per subject for a stable fit and treats subjects equally; the mixed model copes better with few or unevenly spaced values per subject and shares information between subjects.

**Why is the acrophase negative in some papers?** Chronobiology reports the phase in degrees as minus 360 times the peak time over the period; the table shows both the time and the degrees.

**What if the region contains the origin?** Then there is no detectable rhythm at that confidence level; the amplitude limits start at 0 and the peak time has no interval.

**Which format should I use?** If you have the raw measurements per subject, use the per-subject format: it uses the real between-subject spread. Use the summary format only when a paper gives you nothing but means and SEMs.

**Can I use clock times?** Convert them to hours since the first sample (for example 13:30 as 13.5) or use a time column in hours, minutes or days and choose the unit.
