---
name: Correlation matrix
num: 3318
shelf: science
code: T1295
section: statistics
title: "Correlation matrix: Pearson, Spearman or Kendall correlations with p-values, a heatmap and scatter plots"
seoTitle: "Correlation matrix: free online Pearson, Spearman, Kendall"
summary: "Paste or open a table of numbers and get every pairwise correlation (Pearson, Spearman or Kendall tau-b) with p-values, optional Holm or false-discovery-rate adjustment, a coloured heatmap with significance stars and a scatter plot of any pair. Downloads as SVG, PNG or CSV."
status: live
ads: false
order: 3318
icon: chart
works: offline
updated: 2026-12-06
related: [regression-workbench, factor-analysis, hypothesis-tests, cluster-heatmap, plot-maker, mediation-analysis]
sources:
  - "Pearson, Spearman and Kendall tau-b with p-values follow scipy.stats.pearsonr, spearmanr and kendalltau (exact p for Kendall with up to 33 rows and no ties, otherwise the normal approximation with tie correction). Checked against SciPy 1.18 on seeded data, in tests written for this page."
  - "Holm (1979) step-down and Benjamini and Hochberg (1995) step-up adjustments; the Benjamini-Hochberg numbers match scipy.stats.false_discovery_control."
  - "The colour scale is the blue-white-red ends of ColorBrewer RdBu (Harrower and Brewer, 2003); every cell's number is printed in black or white, whichever has more contrast, which is always at least 4.5 to 1."
  - "The example table is made up from a fixed random seed."
flow:
  - { icon: table, label: "Paste" }
  - { icon: sliders, label: "Method" }
  - { icon: chart, label: "Heatmap" }
  - { icon: download, label: "Save" }
---

## What it does

When you have many measured columns (heights, doses, gene counts, test scores) the first question is usually "which of these move together?". This page works out the **correlation** for every pair of numeric columns, gives each pair a **p-value** (how surprising a pattern this strong would be if the columns were unrelated), and draws the whole table as a **heatmap**: blue where two columns move in opposite directions, red where they rise together, with the number and significance stars in each cell. Pick one pair to see its scatter plot with a straight-line fit.

Everything runs in your browser. Nothing is uploaded, and it works offline once the page has loaded. For a fitted line with confidence bands see [[regression-workbench]]; to group columns that behave alike see [[factor-analysis]] or [[cluster-heatmap]].

## How to use it

1. Paste a table with a header row (from Excel or Google Sheets), or press **Open a file** for CSV, TSV, TXT or Excel .xlsx. Blank cells are fine. Columns that are text are skipped and listed.
2. Choose the correlation (see below). The heatmap and the table of pairs update as you type.
3. If you are looking at many pairs, choose **Holm** or **Benjamini-Hochberg** so the stars are not fooled by chance.
4. Pick two columns under "Scatter plot of one pair" to see them point by point. Look at it before you trust any single number.
5. Download the heatmap as SVG (for Illustrator or Inkscape) or PNG at 300 dpi, the matrix or the pairs as CSV, or copy the pairs to a spreadsheet.

## What each setting does

- **Pearson r**: how close the points are to a straight line, from -1 to 1. Best when the relation is a line and there are no wild outliers.
- **Spearman rho**: Pearson r on the ranks. Finds any steadily rising or falling pattern (also curves) and is not thrown by outliers.
- **Kendall tau-b**: compares every pair of rows and counts those in the same order against those in opposite order, correcting for ties. Often preferred for small samples or many ties; it is smaller in size than rho for the same data.
- **p-value adjustment**: with 15 pairs, about one false star in 20 is expected by chance. **Holm** controls the chance of any false star; it is strict. **Benjamini-Hochberg** controls the share of false stars among the stars, which suits screening many pairs. Stars and the "p adjusted" column use the adjusted value.
- **Show in each cell**: r and stars, r only, stars only, p-value, or colour only.
- **n per pair**: a row with a blank in either column is left out of that pair only, so n can differ. The table shows n for every pair.

## Worked example

The built-in table has 30 made-up people with six columns, and a few blanks. Age and systolic blood pressure give Pearson r = 0.47, p = 0.010, n = 29 (one blood-pressure value is blank). That looks significant. But there are 15 pairs; with Holm adjustment the same pair has p = 0.157, so it earns no star. That is the point of adjusting: with only 30 rows, a handful of moderate correlations is what chance alone often produces. Switch to Spearman and the Age and Systolic BP value is 0.45 (p = 0.015): about the same, so it is not one outlier.

## FAQs

**Which one should I use, Pearson or Spearman?** Look at the scatter plot. If the points follow a line, Pearson. If they curve but still rise or fall, or there are outliers, Spearman or Kendall.

**Why is a p-value blank or "n/a"?** A column with no spread (all values equal) or fewer than 3 shared rows cannot be correlated.

**Does a significant correlation mean one thing causes the other?** No. Correlation only says the two move together; a third factor (here, age) can drive both.

**How are Kendall p-values worked out?** Like SciPy: exactly for up to 33 rows with no ties, otherwise by a normal approximation with a correction for ties. Kendall is limited to 5,000 rows because it compares every pair of rows.

**How many columns can I use?** Up to 40 numeric columns and 50,000 rows from a file.
