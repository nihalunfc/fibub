---
name: Sample size
num: 32
shelf: science
code: T32
section: statistics
title: "Sample size and power analysis calculator: t tests, ANOVA, correlation, chi-square, regression (free G*Power alternative)"
summary: "How many subjects, samples or survey responses do you need? Sample size and power for t tests (two groups, paired, one mean), two proportions, one-way ANOVA, a correlation, chi-square tests and multiple regression, or a survey's margin of error, with power curves. Matches R and G*Power."
seoTitle: "Sample size and power analysis calculator (G*Power style)"
status: live
ads: true
order: 10
icon: sigma
works: offline
updated: 2026-12-06
related: [uncertainty-calculator, plot-maker, dose-response, anova-calculator, hypothesis-tests, correlation-matrix, regression-workbench, equivalence-test, survival-sample-size]
sources:
  - "Methods: as in R's power.t.test and power.prop.test; ANOVA, regression and chi-square with the noncentral F and chi-square distributions as in G*Power 3.1 (Faul et al. 2007, Behav Res Methods 39:175; 2009, 41:1149) and R pwr; correlation as R pwr.r.test. Effect size guides: Cohen J (1988) Statistical Power Analysis for the Behavioral Sciences, 2nd ed."
flow:
  - { icon: sliders, label: "Effect" }
  - { icon: target, label: "α and power" }
  - { icon: chart, label: "n and curve" }
---

## What it does

Too few subjects and a real effect is missed. Too many wastes money and, in animal or patient studies, is unethical. Ethics boards and grant reviewers ask for a power calculation. This tool works out the sample size for the common designs and draws the power curve, so you can show how the answer changes if the effect is smaller or larger than you hoped.

- **Two group means:** an unpaired t test, for example treatment against control.
- **Paired means:** the same subjects before and after, or matched pairs.
- **One mean** against a fixed value.
- **Three or more group means:** a one-way ANOVA, with Cohen's f.
- **A correlation:** is r different from zero, with the number of pairs needed.
- **Counts in categories:** a chi-square test of a table or of goodness of fit, with Cohen's w.
- **Multiple regression:** the overall F test of R², with Cohen's f² and the number of predictors.
- **Two proportions:** percentages such as cure rates.
- **Survey:** how many responses give a percentage within a chosen margin of error.

Once the data are in, put error bars on the results with the [[uncertainty-calculator]], and draw them with the [[plot-maker]].

## How to use it

1. Choose what you are comparing.
2. For means, type the **smallest difference worth detecting** and the **standard deviation**, from a pilot study or published data. Their ratio is the effect size d. Cohen's rough guide: 0.2 is small, 0.5 medium and 0.8 large.
3. For proportions, type the expected percentage in each group.
4. Choose the **significance level α** (usually 0.05) and the **power**, the chance of detecting the effect if it is real (0.8 or 0.9).
5. Add the expected **dropout**, so the number recruited still leaves enough at the end.

The **power curves** show power against sample size for your effect, and for effects 25 % smaller and larger.

## More options: power, smallest effect, one-sided

Under *More options* you can turn the question around. **The power you get with a sample size** answers "I can only recruit 64 per group, what power is that?" (80.1 % for d = 0.5 at α = 0.05). **The smallest difference I can detect** works out the effect that your sample size can find at the chosen power (about 4.99 units when the SD is 10 and n is 64 per group); it is for means only. For a survey, the same switch gives the margin of error you get from a number of responses (± 4.99 % for 385 responses at 95 % confidence). A **one-sided** test, used only when the direction is fixed in advance, needs fewer subjects: 51 per group instead of 64 in the example (R's power.t.test gives 50.15).

## The methods

Means use the exact noncentral t distribution for a two-sided test, the same method as R's power.t.test and G*Power. Proportions use the normal approximation of R's power.prop.test. Surveys use n = z²p(1 − p)/E², with the finite population correction when you give a population size. Results are rounded up to whole subjects.

## ANOVA, correlation, chi-square and regression

These four use the same effect sizes as G*Power, so a power section written with G*Power can be checked here. ANOVA uses Cohen's f with the total sample split equally between groups (the answer is rounded up to a whole number per group), regression uses f² with the number of predictors, and chi-square uses w with the degrees of freedom. Power comes from the noncentral F or chi-square distribution with λ = f²N or w²N. The correlation uses Fisher's z transformation, as R's pwr.r.test. Checked against G*Power: f = 0.25 with 4 groups at 80 % power needs 180 in total (45 per group); f² = 0.15 with 5 predictors needs 92; w = 0.3 with 1 df needs 88; r = 0.3 needs 85 pairs.

## Worked example

To detect a difference of 5 units when the SD is 10 (d = 0.5), at α = 0.05 with 80 % power, you need 64 per group (63.77 before rounding), as R's power.t.test gives. Comparing 50 % with 75 % at 90 % power needs 77 per group (R: 76.7). A survey with a ±5 % margin at 95 % confidence needs 385 responses. If only 1000 people could answer, 278 are enough.

## Frequently asked questions

**Where do I get the standard deviation?** From a pilot study, earlier work, or published papers in your field. If unsure, use a larger value: it is safer.

**Is my data stored?** No. Nothing is stored or sent anywhere.

Draw your results with the [publication plot maker](/science/plot-maker/).
