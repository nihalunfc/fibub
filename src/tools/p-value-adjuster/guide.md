---
name: P-value adjuster
num: 3314
shelf: science
code: T1291
section: statistics
title: "P-value adjuster: multiple testing correction (Bonferroni, Holm, FDR) online"
summary: "Paste a list of p-values and correct them for multiple testing: Bonferroni, Holm, Hochberg, Hommel, Benjamini-Hochberg, Benjamini-Yekutieli and Storey q-values. Adjusted p-values match R p.adjust. Free and private."
status: live
ads: false
order: 3314
icon: sigma
works: offline
updated: 2026-12-06
related: [hypothesis-tests, metabolite-volcano-pca, meta-analysis, glm-calculator, friedman-test, gene-set-enrichment]
sources:
  - "Methods as in R stats::p.adjust (Bonferroni 1936; Holm 1979; Hochberg 1988; Hommel 1988; Benjamini and Hochberg 1995; Benjamini and Yekutieli 2001) and Storey (2002) with a fixed lambda, as in the qvalue package without the smoother. Example p-values made up."
flow:
  - { icon: table, label: "Paste p" }
  - { icon: sliders, label: "Pick method" }
  - { icon: check, label: "Read hits" }
---

## What it does

When you run many tests, some will come out "significant" by luck alone: at α = 0.05, one in twenty true nulls will. This tool takes your list of p-values and corrects them, so that the ones left standing are less likely to be flukes. Paste the p-values (with a name per line if you like), pick a method and read the table: raw p, adjusted p, and whether each passes your significance level. Everything runs in your browser; nothing is uploaded.

Methods that control the **family-wise error rate** (the chance of any false positive): Bonferroni, Holm, Šidák, Hochberg and Hommel. Methods that control the **false discovery rate** (the share of hits that are false): Benjamini-Hochberg, Benjamini-Yekutieli and Storey's q-value. The results match R's `p.adjust()`. Get the p-values from [[hypothesis-tests]], pull them out of an omics screen with [[metabolite-volcano-pca]], or pool studies with [[meta-analysis]].

## How to use it

1. Paste one p-value per line, or open a CSV or Excel file. A name column (gene, outcome, comparison) is optional and can come before or after the p-value.
2. Choose a correction. Not sure? Holm for a few planned tests, Benjamini-Hochberg for many.
3. Set α (0.05 by default). Adjusted p-values are compared straight to α.
4. Read the sentence at the top, the table (switch to "Smallest p first" to see the strongest hits), and the side-by-side box that shows how many results each method keeps.
5. Copy the table, or download the CSV (all methods side by side) or a PDF/Word/image report.

## What each setting does

- **Bonferroni**: adjusted p = p × number of tests (capped at 1). Simple, strict.
- **Holm**: step-down Bonferroni. Never worse than Bonferroni, so prefer it.
- **Šidák**: 1 − (1 − p)^m, slightly less strict than Bonferroni for independent tests.
- **Hochberg / Hommel**: step-up methods with more power; they assume independent or positively related tests.
- **Benjamini-Hochberg**: controls the false discovery rate. The common choice for screens.
- **Benjamini-Yekutieli**: FDR control under any dependence; more conservative.
- **Storey q-value**: estimates π0, the share of tests that are truly null, from the p-values above λ, and scales BH by it. λ = 0.5 is a common default. If few p-values lie above λ, the estimate is unreliable, so check it against BH.
- **α**: the cut-off. For FWER methods it is the chance of any false positive; for FDR methods it is the expected share of false hits.

## Worked example

Twelve p-values from a gene panel: 0.0004, 0.012, 0.045, 0.0016, 0.031, 0.21, 0.038, 0.52, 0.007, 0.81, 0.029, 0.33. Eight are below 0.05 on their own. Bonferroni (×12) keeps 2 (0.0004 becomes 0.0048, 0.0016 becomes 0.0192). Holm also keeps 2. Benjamini-Hochberg keeps 4: 0.0004 → 0.0048, 0.0016 → 0.0096, 0.007 → 0.028 and 0.012 → 0.036. Storey's q-value with λ = 0.5 estimates π0 = 1/3 (only 4 of 12 p-values are above 0.5) and keeps 8, which is bolder: with only 12 tests that estimate is rough. The more tests you have, the better it works.

## FAQs

**Which correction should I report?** Choose before you look at the results, say which one you used, and report adjusted p-values (or q-values) next to the raw ones.

**Do I need the same number of tests as p-values?** Yes: include every test you ran, not just the interesting ones. Leaving out the non-significant ones makes the correction too lenient.

**Can an adjusted p-value be 1?** Yes. Adjusted values are capped at 1.

**Why do Hochberg and Hommel give different answers from Holm?** They use the p-values' ranks from the top down and so can reject more. They assume the tests are not negatively related.

**Does this fix p-hacking?** No. It corrects for the tests you list; it cannot know about tests you tried and dropped.
