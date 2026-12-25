---
name: Missing data
num: 3403
shelf: science
code: T1343
section: statistics
title: "Missing data: report, pattern plot, Little's MCAR test and imputation"
summary: "Count missing values by column and row, see the pattern of gaps, test whether they are missing completely at random (Little's test) and fill them with mean, median, LOCF, interpolation or nearest neighbours. Nothing leaves your browser."
status: live
ads: false
order: 3403
icon: search
works: offline
updated: 2026-12-07
related: [csv-profiler, data-dictionary, plot-maker, reshape-data, join-tables]
sources:
  - "Little's MCAR test: Little RJA (1988), A test of missing completely at random for multivariate data with missing values, Journal of the American Statistical Association 83(404): 1198-1202. The page uses EM estimates of the mean and covariance. The test statistic and p-value are checked against an independent numpy and scipy implementation (tests/rt2-b1-data.mjs)."
  - "Imputation methods are the standard simple ones (mean, median, mode, last or next observation carried, linear interpolation, group mean, k-nearest neighbours with standardised numeric columns). Multiple imputation, as in R mice, is not done here."
  - "Tables you open are read on the page only. They are never uploaded or stored."
flow:
  - { icon: file, label: "Open" }
  - { icon: search, label: "See gaps" }
  - { icon: check, label: "Test" }
  - { icon: download, label: "Fill" }
---

## What it does

Nearly every real dataset has holes. Before you analyse it you need to know how many, where, and whether they follow a pattern. This page gives you a **missingness report** (per column and per row), a **pattern matrix** like the one in R's naniar and mice packages, **Little's MCAR test** and a set of **simple imputation** methods, with a flag column so that filled values can always be told apart from real ones.

Gap codes differ between labs: empty, NA, `.`, -999. List yours and every one is counted. Look at the whole table with the [[csv-profiler]], document it with the [[data-dictionary]] and send the filled table on to the [[plot-maker]].

## How to use it

1. **Open** a CSV or Excel file, or paste cells with the column names in the first row.
2. **Set the missing codes.** Blank cells always count. Add -999, 99 or any other code, separated by commas.
3. **Read the report**: gaps per column (with a bar), complete rows, and the pattern matrix.
4. **Read Little's test.** A small p (below 0.05) suggests the gaps are not random.
5. **Fill the gaps** if you must: choose a method and the columns, check the preview (filled cells are shaded) and download.

## What each setting does

- **Mean / median**: fill with the column average or middle value. Numbers only.
- **Most common value**: works for text too.
- **Carry forward / back (LOCF, NOCB)**: copy the nearest known value above or below. Only for rows in time order.
- **Straight line**: fills a gap between two known values on the line joining them.
- **Group mean**: the mean of the same group (such as the same site); the most common value for text.
- **Nearest neighbours**: averages the k most similar rows, judged on the other number columns after scaling them to equal weight.

**Single imputation understates uncertainty.** Every filled cell is treated afterwards as if it had been measured, so standard errors shrink and correlations strengthen. For results you will publish, use multiple imputation (R `mice`, Python `statsmodels`) or a model that copes with gaps (mixed models, full-information maximum likelihood), and report how much was missing.

## Worked example

The example has 16 plants and 5 columns (80 cells): 7 cells are missing (8.75 %), made of 3 in `height_cm`, 2 in `leaves` and 2 in `soil_ph` (one written -999 and one as a dot). 10 rows are complete and there are 5 patterns. Little's test on the three number columns gives chi-square = 8.04, df = 7, p = 0.329: no evidence against random gaps.

Choose *Column mean* for `height_cm` and the 3 gaps become 13.09 (the mean of the 13 measured values); row P03 is flagged `height_cm_imputed = 1`. Choose *Group mean* with `site` as the group and P03 (north) becomes 13.18, the mean of the five other north plants.

## FAQs

**What is MCAR?** Missing completely at random: whether a cell is empty has nothing to do with any value. If it does depend on observed values (MAR) or on the missing value itself (MNAR), simple filling can bias results. Little's test can reject MCAR but cannot prove it, and it assumes roughly normal numbers.

**Why does the test say there is nothing to test?** It needs two or more number columns and at least one gap among them.

**Is my data uploaded?** No. It works offline once loaded.

**How big can the table be?** Up to 20 MB, 100 columns and 100,000 rows. Little's test runs automatically up to 3,000 rows and on a button press above that.
