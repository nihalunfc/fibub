---
name: Descriptive statistics
num: 3317
shelf: science
code: T1294
section: statistics
title: "Descriptive statistics: mean, SD, SEM, quartiles and normality tests online"
summary: "Paste one or more columns and get n, mean, SD, SEM, 95% CI, median, quartiles, skewness, kurtosis, geometric mean, mode, three normality tests, a box plot and a histogram. Matches Excel and scipy. Free and private."
status: live
ads: false
order: 3317
icon: sigma
works: offline
updated: 2026-12-06
related: [outlier-test, hypothesis-tests, csv-profiler, plot-maker, raincloud-plot, circular-stats, average-calculator]
sources:
  - "Quartile types 6 and 7 as Hyndman and Fan (1996); skewness and kurtosis G1 and G2 as Excel SKEW and KURT and SPSS; Shapiro-Wilk by Royston (1995); D'Agostino-Pearson K2 as scipy.stats.normaltest; Anderson-Darling with the D'Agostino and Stephens (1986) p-value formulas. Example data made up. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste" }
  - { icon: sigma, label: "Summarise" }
  - { icon: curve, label: "Check shape" }
  - { icon: download, label: "Save" }
---

## What it does

Before any test or model, look at your numbers. This tool gives you the standard summary for each column you paste: how many values and how many are missing, the mean, standard deviation and standard error, a confidence interval for the mean, median and quartiles, minimum, maximum, range, coefficient of variation, geometric mean, skewness, kurtosis and mode. Next to it sit three normality tests (Shapiro-Wilk, D'Agostino-Pearson and Anderson-Darling), and a box plot and histogram for every column. It runs in your browser, so your data stay on your device.

The numbers follow Excel and SPSS where those differ from textbooks (sample-adjusted skewness and kurtosis) and say which quartile method is used. Look for odd points with the [[outlier-test]], compare groups with [[hypothesis-tests]], or open a big file in [[csv-profiler]] first.

## How to use it

1. Paste columns from Excel or a CSV, or open a CSV or Excel file. Put column names in the first row. Columns may be different lengths; blank cells and NA count as missing.
2. Pick the quartile method, the confidence level and how many significant figures to show.
3. Read the table. Each column of your data is a column of the table.
4. Check the normality tests and the pictures before you choose a t test or a rank test.
5. Copy the table, or download a CSV, or a PDF, Word or image report with the plots.

## What each setting does

- **Quartile method**: type 7 (R, NumPy, Excel QUARTILE.INC) places the p-th quantile at position 1 + (n − 1)p. Type 6 (SPSS, Minitab, Excel QUARTILE.EXC) uses (n + 1)p, which gives slightly wider quartiles for small samples. The median is the same in both.
- **Confidence level**: for the CI of the mean, mean ± t × SEM, with t from n − 1 degrees of freedom.
- **Skewness and kurtosis**: G1 and G2, the sample-adjusted values. Zero means symmetric (skewness) and normal-like tails (excess kurtosis). They need at least 3 and 4 values.
- **Geometric mean**: the n-th root of the product, shown only when every value is positive. Use it for ratios and fold changes.
- **Mode**: the most frequent value(s) with how often; "none" when no value repeats.
- **Normality tests**: a p-value below 0.05 says the column departs from a normal curve. D'Agostino-Pearson and Anderson-Darling need at least 8 values, and D'Agostino-Pearson is rough below 20.

## Worked example

Twelve fill times (s) in the Control column: 12.1, 11.8, 12.6, 13.0, 11.5, 12.2, 12.4, 14.9, 11.9, 12.0, 12.7, 12.3. The mean is 12.45, SD 0.8754, SEM 0.2527, and the 95 % CI of the mean is 11.89 to 13.01. The median is 12.25; Q1 and Q3 are 11.975 and 12.625 (type 7). One slow fill, 14.9, drags the skewness to 2.19 and the kurtosis to 5.97, and Shapiro-Wilk gives W = 0.786, p = 0.0065: the column is not normal, and the box plot shows the 14.9 as a dot outside the whisker.

## FAQs

**Which is right, SD or SEM?** SD describes the spread of your data; SEM describes how well the mean is known. Report SD for variability, a CI for the mean's precision.

**Why does my software show different quartiles?** Different quantile methods. Switch between type 6 and 7 here to match Excel QUARTILE.EXC or INC, SPSS or R.

**Why are my skewness and kurtosis different from the textbook?** Textbooks use the plain moment versions; Excel and SPSS use the sample-adjusted G1 and G2, which this tool shows.

**What happens to text and blank cells?** Blanks, NA and similar are counted as missing; other text is also left out and counted under Missing.

**Does a normal result prove the data are normal?** No. A large p-value only means the test found no clear departure; with few values it cannot see much.
