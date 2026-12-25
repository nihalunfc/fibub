---
name: Equivalence test
num: 3406
shelf: science
code: T1346
section: statistics
title: "Equivalence test: TOST and non-inferiority for means online"
summary: "Test whether two means are practically the same with two one-sided tests (TOST): one sample, paired or two independent groups, Welch or Student, bounds in your units or Cohen's d, a confidence-interval plot and non-inferiority. Free and private."
status: live
ads: false
order: 3407
icon: scale
works: offline
updated: 2026-12-07
related: [hypothesis-tests, sample-size, effect-size-converter, descriptive-stats, p-value-adjuster, bayesian-t-test]
sources:
  - "Two one-sided tests: Schuirmann (1987), J. Pharmacokinetics and Biopharmaceutics 15, 657-680. Lakens (2017), Equivalence tests: a practical primer, Social Psychological and Personality Science 8, 355-362 (Cohen's d bounds, Welch version). Checked against statsmodels 0.15 ttost_ind (Welch and pooled), ttost_paired and scipy one-sided t tests, and a hand-derived example. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: ruler, label: "Set margin" }
  - { icon: scale, label: "Run TOST" }
  - { icon: chart, label: "Read plot" }
---

## What it does

An ordinary t test can only show that two means differ. When you want to show that they are the same, that a cheaper method works as well as the old one, or that a new drug is not worse than the standard, a non-significant t test is the wrong evidence: it may only mean that the sample was small. An equivalence test turns the question around. You state the largest difference you would still call unimportant (the margin) and run two one-sided t tests, one against each end: is the difference above the lower bound, and below the upper bound? If both reject, the difference is inside the margin. This tool does this for one sample, paired data and two independent groups (Welch or Student), from raw data or from summary statistics, with margins in your own units or in Cohen's d. It also does one-sided non-inferiority tests and draws the confidence interval against the bounds. It runs in your browser and your data never leave the page.

To plan the sample size first, use [[sample-size]]; for the usual two-sided tests, use [[hypothesis-tests]]; to convert between effect-size measures when choosing a margin, use [[effect-size-converter]].

## How to use it

1. Choose the design and whether you enter raw data or summary statistics. For raw data, paste one column (one sample) or two columns (two groups, or the two measurements of each pair).
2. Choose the question: equivalence (within ± a margin), or non-inferiority (higher is better, or lower is better).
3. Enter the margin before you look at the data, in your own units or in Cohen's d. Tick "different lower and upper bounds" if the margin is not symmetric.
4. Read the verdict, the plot (the interval should sit between the red bounds) and the table of the two one-sided tests.

## What each setting does

- **Equivalence**: both one-sided tests must reject. The TOST p-value is the larger of the two. Equivalent means the (1 − 2α) confidence interval, 90 % for α = 0.05, lies inside the bounds.
- **Non-inferiority**: only one bound matters. "Higher is better": the lower limit must stay above −margin. "Lower is better": the upper limit must stay below +margin.
- **Welch / Student**: Welch does not assume equal variances and is the safer default. Student pools the variances.
- **Margin in Cohen's d**: the bound is multiplied by the standard deviation used for d: the SD of the sample (one sample), of the differences (paired), the pooled SD (Student) or the average of the two SDs (Welch).
- **Smallest margin the data support**: found by trying margins until TOST is only just significant at your alpha. For equivalence it is the symmetric margin ± m (shown in data units and in Cohen's d); any wider margin would be met, any narrower one would not. For non-inferiority it is the single margin on your side. It is the same as the larger absolute limit of the (1 − 2α) interval, but it is the number a reader of an equivalence claim wants ("equivalent within what?"). It is for reading how strong a claim is; it is not a margin to choose after seeing the data.
- **Reference value**: for one sample, the value you want the mean to be equivalent to.

## Worked example

Two methods measure the same thing in 12 samples each (the built-in data). The means differ by −0.15 units with a standard error of 0.197. Take ± 0.5 units as the margin and α = 0.05. With Welch (df 21.99): t for the lower bound is (−0.15 + 0.5) / 0.1966 = 1.78 (p = 0.044) and t for the upper bound is (−0.15 − 0.5) / 0.1966 = −3.31 (p = 0.0016). The TOST p-value is 0.044, so the methods are equivalent within ± 0.5. The 90 % interval is −0.488 to 0.188, inside the bounds, though only just; a margin of ± 0.4 would not be met. The ordinary t test gives p = 0.45, which alone says nothing about equivalence. The smallest margin the data support is ± 0.487 units here (d = ± 1.01, with the SD of 0.482 behind d). Treating the two columns as paired measurements gives a much smaller standard error, and the same margin is then met with p = 0.0004. The numbers match statsmodels `ttost_ind` and `ttost_paired`.

## FAQs

**How do I choose the margin?** From the subject, not the data: a clinical limit, a measurement tolerance, or the smallest effect that would matter. Write it down before collecting data. If you must use d, ± 0.5 is a moderate margin and ± 0.3 a strict one.

**Why a 90 % interval for a 5 % test?** Because two one-sided tests at 5 % each correspond to a two-sided interval at 90 %. The interval inside the bounds and TOST p < 0.05 are the same statement.

**What if the result is not significant?** You have not shown equivalence. That does not mean there is a difference: the data may be too few. Check the sample size.

**Can the groups differ and still be equivalent?** Yes, if the difference is statistically detectable but smaller than the margin. The tool says so.

**Does it test proportions or medians?** No, only means (t tests). Use [[hypothesis-tests]] for other comparisons.
