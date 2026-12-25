---
name: Friedman test
num: 3938
shelf: science
code: T1639
section: statistics
title: "Friedman test: repeated measures nonparametric test online (free)"
seoTitle: "Friedman test online: free repeated-measures calculator"
seoDescription: "Free Friedman test and Cochran Q online: chi-square, Kendall W, Nemenyi and Wilcoxon post hoc tests, mean-rank plot. Private, in your browser."
summary: "Compare 3 or more related conditions without assuming a normal distribution. Get the tie-corrected Friedman chi-square, Kendall's W, Nemenyi and Wilcoxon post hoc tests, Cochran's Q for yes/no data and a mean-rank plot."
status: live
ads: false
order: 3704
icon: sigma
works: offline
updated: 2026-12-08
related: [hypothesis-tests, anova-calculator, p-value-adjuster, descriptive-stats]
sources:
  - "Friedman (1937) with the tie correction used by scipy.stats.friedmanchisquare; Kendall's W = chi-square / (n (k - 1)); Nemenyi post hoc as in scikit-posthocs posthoc_nemenyi_friedman (studentized range, infinite df; critical difference after Demsar 2006); Wilcoxon signed-rank as in scipy.stats.wilcoxon; Cochran's Q and exact McNemar tests as in pingouin.cochran and statsmodels. Example data made up."
flow:
  - { icon: table, label: "Paste table" }
  - { icon: sliders, label: "Post hoc" }
  - { icon: check, label: "Read result" }
---

## What it does

The Friedman test is the rank-based cousin of repeated-measures ANOVA. Use it when the **same subjects** are measured under 3 or more conditions (weeks, treatments, raters, products) and the values are skewed, ordinal (like ratings from 1 to 5) or have outliers. Each subject's values are ranked across the conditions, and the test asks whether some conditions tend to rank higher than others. Paste a table with one row per subject and one column per condition, and you get the tie-corrected Friedman chi-square and p-value, **Kendall's W** (how strongly subjects agree, from 0 to 1), the mean rank of each condition, and post hoc tests for every pair.

If your outcome is **yes/no** (passed or failed, present or absent), switch to **Cochran's Q**, which is the Friedman test for binary repeated measures, with exact McNemar tests for the pairs. Nothing is uploaded: everything is computed in your browser. Pick the numbers up from [[descriptive-stats]], compare against the parametric route in [[anova-calculator]], or adjust a list of p-values yourself with [[p-value-adjuster]].

## How to use it

1. Paste your table, or open a CSV or Excel file. A header row names the conditions; a first column of text names the subjects.
2. Choose the kind of outcome: numbers or ranks (Friedman), or yes/no (Cochran's Q).
3. Pick how post hoc p-values are adjusted for the number of pairs, and set α.
4. Read the sentence at the top, the table of mean ranks and the pairwise table. Bold p-values are below α.
5. Check the mean-rank plot: conditions joined by a bar are not different. Copy the result, or download the CSV, the plot as SVG, or a PNG, PDF or Word report.

## What each setting does

- **Friedman**: ranks each row (ties get the average rank), adds the ranks per column and compares them with what chance would give. Ties are corrected for, as in scipy.
- **Kendall's W**: the chi-square divided by n × (k − 1). 0 means no agreement between subjects, 1 means every subject ranked the conditions the same way. Rough words used here: below 0.1 very weak, 0.1 to 0.3 weak, 0.3 to 0.5 moderate, above 0.5 strong.
- **Nemenyi**: compares mean ranks with the studentized range distribution. It already allows for all pairs, so it needs no extra adjustment. It also gives the critical difference used in the plot.
- **Wilcoxon (Holm, Bonferroni, none)**: signed-rank test on each pair of columns, with the p-values corrected for the number of pairs. Holm is never worse than Bonferroni. The last column of the table says, for each pair, whether the **exact** test or the **normal approximation** was used. The exact test is used when the non-zero differences between the two columns have no tied absolute values and there are 50 or fewer of them; otherwise the approximation is used (zero differences are dropped first). The approximation is less cautious exactly where it matters: with 8 subjects whose differences are all positive and distinct, the exact two-sided p is 0.0078, but with a tie among them the approximation gives 0.0116 for a similar pattern, so a Holm correction can tip either way. Report which one you used.
- **Cochran's Q and McNemar**: Q tests whether the share of 1s is equal in every column; the pairwise tests use the subjects whose answers changed.

- **What this design can show**: before you collect data, the page prints two facts that depend only on the number of conditions k and subjects n. First, the Nemenyi critical difference as a share of the largest possible gap between two mean ranks, which is k − 1 (one condition always first, another always last): "the critical difference is 1.48 of a possible 3 rank units (49.4 %)". When the critical difference reaches the whole span, the post hoc can never find a pair, which happens with many conditions and few subjects. Second, the smallest adjusted p the Wilcoxon route can reach: the smallest exact two-sided p for n subjects is 2/2^n, and Holm or Bonferroni multiplies it by the number of pairs k(k − 1)/2, capped at 1. With 5 subjects and 8 conditions that is 28 × 2/32, above 1, so no pair could ever be significant. With 10 subjects and 4 conditions it is 6 × 2/1024 = 0.0117.

## Worked example

Ten patients rate their comfort in four weeks (the built-in table). The mean ranks are 1.75, 2.85, 4.00 and 1.40. The Friedman statistic is χ²(3) = 25.64, p = 0.000011, and Kendall's W = 0.855, so subjects agree strongly that week 8 is best. Nemenyi shows week 8 differs from week 0 (p = 0.0006) and from week 12 (p = 0.00004), but weeks 0 and 12 do not differ from each other (p = 0.93). The critical difference is 1.48 rank units, 49.4 % of the largest possible gap of 3, and the smallest Holm-adjusted Wilcoxon p this design (10 subjects, 6 pairs) could ever give is 0.0117. These numbers match scipy and scikit-posthocs.

## FAQs

**When should I use this instead of repeated-measures ANOVA?** When the data are ordinal, clearly skewed or full of outliers, or the sample is small. If the data look roughly normal, [[anova-calculator]] has more power.

**Why does it need at least 3 conditions?** With 2 related conditions the Friedman test reduces to the sign test. Use the Wilcoxon signed-rank test in [[hypothesis-tests]] instead.

**What happens to a subject with a missing value?** The whole row is left out, because ranking needs every condition. The page says how many rows were dropped.

**Is a significant result enough?** It only says that some condition differs. Use the post hoc table and plot to say which.

**Which post hoc test should I report?** Nemenyi is the standard companion of Friedman and is the one in the plot. Wilcoxon pairs are more powerful when the Friedman test is significant, if you adjust them.
