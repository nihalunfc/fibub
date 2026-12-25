---
name: Bayesian t-test
num: 3937
shelf: science
code: T1638
section: statistics
title: "Bayesian t-test: Bayes factor for one-sample, paired and two-group data (free)"
seoTitle: "Bayesian t-test online: free JZS Bayes factor calculator"
seoDescription: "Free Bayesian t-test: JZS Bayes factor BF10 and BF01 from raw data or t and n, prior and posterior of effect size, robustness over r. Private."
summary: "Get the JZS Bayes factor for one-sample, paired or two independent groups, from raw data or from t and n. See how strong the evidence is for a difference or for no difference, the effect-size posterior with a credible interval and a robustness plot."
status: live
ads: false
order: 3703
icon: sigma
works: offline
updated: 2026-12-08
related: [hypothesis-tests, bayesian-ab-test, equivalence-test, effect-size-converter]
sources:
  - "Rouder, Speckman, Sun, Morey and Iverson (2009), Bayesian t tests for accepting and rejecting the null hypothesis, Psychonomic Bulletin and Review 16, 225-237 (JZS prior: Cauchy on the standardised effect size, Jeffreys prior on the variance). Directional tests after Morey and Rouder (2011). Evidence words: Lee and Wagenmakers (2013) and Jeffreys (1961). Numbers match pingouin.bayesfactor_ttest and the BayesFactor R package. One-way ANOVA Bayes factor: Rouder, Morey, Speckman and Province (2012), Default Bayes factors for ANOVA designs, Journal of Mathematical Psychology 56, 356-374 (checked against an independent full-covariance integration, not against BayesFactor itself). Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Set prior" }
  - { icon: check, label: "Read BF" }
---

## What it does

An ordinary t test gives a p-value, which can only count against "no effect". It can never say that the data support no effect. A **Bayes factor** can do both. BF10 tells you how many times more likely your data are if there is an effect than if the true effect is exactly zero; BF01 is the same number turned upside down, for the null. A BF10 of 10 means ten times more support for a difference, and a BF10 of 0.1 means ten times more support for no difference.

This tool uses the standard JZS Bayes factor of Rouder and colleagues (2009), the default in JASP and the BayesFactor R package. Paste raw data for one sample, paired measurements or two independent groups (or just a t value and the sample sizes), pick the width of the prior, and read the Bayes factor in words, the posterior of the effect size δ with its credible interval, and a plot showing how the answer changes with the prior. Everything runs in your browser. If you need a classical test first, use [[hypothesis-tests]]; to prove two things are practically the same, see [[equivalence-test]]; for conversion rates, see [[bayesian-ab-test]].

## How to use it

1. Choose the comparison: two independent groups, paired, or one sample against 0.
2. Paste the data (one column per group, or before and after) or switch to "t value and sample size".
3. Keep r = 0.707 unless you have a reason to expect larger effects (1 or 1.414) or smaller ones (custom).
4. Choose a two-sided test, or a direction if you decided it before seeing the data.
5. For three or more groups choose "Three or more groups (one-way ANOVA)" and paste one column per group, or enter F, the number of groups and the total N.
6. Read the sentence at the top, the plots and the working. Copy the result, or download the CSV, SVG plots, or a PNG, PDF or Word report.

## What each setting does

- **Prior scale r**: the width of the Cauchy prior on the effect size δ (Cohen's d). A wider prior expects bigger effects, which makes it harder to find evidence for small effects and easier to find evidence for the null. 0.707 is "medium", 1 "wide" and 1.414 "ultrawide".
- **Several groups (one-way ANOVA)**: the Bayes factor for "all group means are equal" against "the means differ", for three or more groups of any sizes. The prior it assumes is the fixed-effects one of Rouder, Morey, Speckman and Province (2012), the default of the BayesFactor R package and JASP: the group effects (in standard deviations, adding up to 0) are normal with a variance g, g has an inverse-gamma prior, which makes the prior on each effect size a Cauchy-type curve of scale r, and the grand mean and the error variance have the same flat and Jeffreys priors as under the null. The default is r = 0.5 ("medium"; 0.707 is "wide", 1 "ultrawide"). With two groups it gives exactly the t-test Bayes factor at scale √2 × r, so r = 0.5 matches the t-test's 0.707. From F, groups and N the tool assumes equal group sizes, which is exact only for balanced data. It does not give a posterior for the effects, interactions, covariates, random effects or Bayes factors for pairs of groups.
- **Alternative**: two-sided is the default. One-sided tests give BF+0 or BF−0, computed as BF10 times twice the posterior probability of the stated direction (Morey and Rouder 2011).
- **Credible interval**: the central range that holds 95 % (or 90, 99 %) of the posterior probability of δ. Unlike a confidence interval, it can be read as "δ is probably in here".
- **Evidence wording**: Lee and Wagenmakers call 1 to 3 anecdotal, 3 to 10 moderate, 10 to 30 strong, 30 to 100 very strong and over 100 extreme. Jeffreys' original words are slightly different.

## Worked example

Method A (10 values) against method B (11 values): t = 3.299 on 19 degrees of freedom. With r = 0.707, BF10 = 10.7, so there is strong evidence that the methods differ (BF01 = 0.093). The posterior median of δ is 1.16 with a 95 % credible interval of 0.23 to 2.18. With r = 1 the Bayes factor is 11.6, and across the whole robustness plot (r from 0.1 to 2) it stays between 3.3 and 11.7, so the conclusion does not depend on the prior. The same t with n = 20 + 20 gives BF10 = 26.74, which matches `pingouin.bayesfactor_ttest(3.5, 20, 20)`.

For several groups, the three built-in columns (8 values each) give F(2, 21) = 30.4 and a BF10 of about 19 800 at r = 0.5 (33 038 at r = 1): extreme evidence that the means differ. The numbers were checked against an independent integration of the full model on the raw data, for balanced and unbalanced groups. From F = 4.2 with 3 groups and N = 30 the Bayes factor is 2.71, anecdotal evidence for a difference even though p is about 0.03, which is the usual gap between a p-value and a Bayes factor.

## FAQs

**What is a "good" Bayes factor?** Above 3 is moderate evidence, above 10 strong. Below 1/3 is moderate evidence for no effect. Between 1/3 and 3 the data are not informative enough.

**Does the prior matter?** A little, always. That is why the robustness plot is there: report the range if it crosses a threshold.

**Is a Bayes factor the same as a p-value?** No. A p-value assumes the null is true and asks how surprising the data are. A Bayes factor compares two hypotheses by how well each predicted the data.

**Why does a huge t give "very large"?** The Bayes factor can run far above what is useful to quote; anything over 100 is already extreme evidence.

**Can I check a published three-group Bayes factor?** Yes, if the paper reports a one-way design with the default JZS prior (BayesFactor's `anovaBF` or JASP's one-way Bayesian ANOVA). Enter the data, or F, the number of groups and N, with r = 0.5 unless the paper says otherwise. Differences usually mean a different r, a different design (two factors, a covariate) or a numerical error of about 1 % in the paper's own integration.

**Can I use unequal group sizes?** Yes. The effective sample size n₁n₂/(n₁+n₂) is used, as in the original paper.
