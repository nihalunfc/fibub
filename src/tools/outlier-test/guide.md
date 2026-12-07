---
name: Outlier test
num: 3316
shelf: science
code: T1293
section: statistics
title: "Outlier test: Grubbs, generalised ESD, IQR and modified z-score online"
summary: "Find outliers in one column of numbers with Grubbs, repeated Grubbs, generalised ESD (Rosner), IQR fences or the modified z-score, and see the flagged points on a dot plot. Free and private."
status: live
ads: false
order: 3316
icon: target
works: offline
updated: 2026-12-06
related: [descriptive-stats, method-validation, hypothesis-tests]
sources:
  - "Grubbs (1969) with critical values from the t distribution as in the NIST/SEMATECH e-Handbook of Statistical Methods section 1.3.5.17; generalised ESD by Rosner (1983); Tukey fences; modified z-score by Iglewicz and Hoaglin (1993). Dixon's Q test is not offered because its critical values have no formula we can compute and check here. Example data made up."
flow:
  - { icon: table, label: "Paste" }
  - { icon: target, label: "Pick test" }
  - { icon: eye, label: "See flags" }
---

## What it does

An outlier is a value that sits far from the rest. It may be a typing slip, an instrument glitch, a different kind of sample, or a real and interesting result. This tool tests one column of numbers with five common methods and shows the flagged points on a dot plot, so you can decide what to do with them. At the bottom it lists what every method says about the same column, which is the quickest way to see whether a point is clearly odd or only borderline.

The tests: **Grubbs** (one outlier at a time, for roughly normal data), **Grubbs repeated** until nothing more is flagged, **generalised ESD** (Rosner, up to a number of outliers you choose), **IQR fences** (Tukey, no normality needed) and the **modified z-score** (median and MAD, robust). Dixon's Q is left out on purpose: its critical values come from a numerical integral that we cannot reproduce and check here, and Grubbs or ESD answer the same question. Look at your numbers first with [[descriptive-stats]], and see [[method-validation]] for how outliers are handled in lab validations; compare groups afterwards with [[hypothesis-tests]].

## How to use it

1. Paste a column of numbers or open a CSV or Excel file. If there are several columns, pick one.
2. Choose a test and, for Grubbs or ESD, the significance level α.
3. Read the headline, the table of steps, and the dot plot: flagged points are red with a ring.
4. Check "Every test on this column" for agreement between methods.
5. Download a CSV or a PDF, Word or image report.

## What each setting does

- **Look for too high / too low / both** (Grubbs): one-sided tests are sharper if you only care about one direction, and must be decided before you look.
- **Most outliers to look for** (ESD): an upper limit r. Choose a number a little above what you expect; the test finds how many there really are up to r.
- **Fence width** (IQR): 1.5 × IQR is the usual outlier rule, 3 × IQR marks "far out" points. **Quartile method** changes Q1 and Q3 slightly for small samples.
- **Cut-off for |M|** (modified z): 3.5 is the value Iglewicz and Hoaglin recommend.
- **α**: Grubbs and ESD flag a point when G (or R) is above the critical value for this α and n.

## Worked example

Fifteen assay readings: 10.2, 9.8, 10.5, 10.1, 9.9, 10.4, 10.0, 9.7, 10.3, 10.1, 14.8, 10.2, 9.6, 10.0, 5.9. A single Grubbs test looks at 14.8: mean 10.14, G = 2.760 against a critical 2.548 (α = 0.05, two-sided, n = 15), p = 0.014, so it is flagged. Repeated Grubbs then removes it and finds 5.9 (G = 3.386 against 2.507) and stops at 9.6 (G = 1.733 against 2.462). Generalised ESD with up to 3 outliers agrees: 2 outliers. The IQR fences (Q1 9.85, Q3 10.25, fences 9.25 and 10.85) and the modified z-score (14.8 scores 15.9, 5.9 scores −14.2) also flag both.

## FAQs

**Should I delete the flagged points?** Only with a reason you can write down. A test says a value is unlikely under a normal curve, not that it is wrong. Report results with and without it if unsure.

**Why does single Grubbs find fewer outliers than repeated Grubbs?** With two outliers on opposite sides, the first one inflates the SD (masking) and can hide the other. ESD handles this properly.

**Which test should I trust?** Grubbs and ESD assume normal data. If your data are skewed (for example concentrations), try the IQR fences or modified z-score, or log-transform first.

**How many values do I need?** Grubbs 3 or more, ESD 5 or more; with fewer than about 8 values no outlier test has much power.

**Is this the same as R's outliers package or GraphPad's Grubbs calculator?** The Grubbs critical values match the NIST table (for example 2.2900 for n = 10, two-sided α = 0.05).
