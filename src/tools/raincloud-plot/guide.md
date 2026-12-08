---
name: Raincloud plot
num: 3412
shelf: science
code: T1352
section: figures-and-data-presentation
title: "Raincloud plot maker: violin, raincloud and estimation plots (free)"
summary: "Paste your raw values by group and get a violin, a raincloud (cloud, box and every point) or an estimation plot with the mean or median difference and a bootstrap 95% confidence interval. Download SVG, PDF or 600 dpi PNG. Your data stays in your browser."
status: live
ads: true
order: 3413
icon: chart
works: offline
updated: 2026-12-07
related: [plot-maker, descriptive-stats, hypothesis-tests, bootstrap-permutation, broken-axis-plot]
sources:
  - "Kernel density: a Gaussian kernel with SciPy's gaussian_kde bandwidth rules (Scott's factor n^(-1/5) or Silverman's (3n/4)^(-1/5) times the sample standard deviation, n-1). Checked against scipy 1.18 on test data."
  - "Estimation plots follow the idea of Ho et al. 2019 (DABEST, Nature Methods 16:565): show every point, then the effect size with its bootstrap distribution. Here the interval is the percentile bootstrap, not BCa."
  - "Raincloud plots follow Allen et al. 2019 (Wellcome Open Research 4:63). Hedges' g uses the usual small-sample correction. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste" }
  - { icon: sliders, label: "Choose" }
  - { icon: chart, label: "See" }
  - { icon: download, label: "Save" }
---

## What it does

Bar charts of means hide what the data look like. This tool draws every value, so a reader can see the spread, the shape and any odd points, and it shows how big the difference between groups is, with an interval, instead of leaving it to a p-value. Paste one column per group (or a two-column list of group name and value) and pick a plot.

- **Violin**: a smooth curve of where the values lie (a kernel density estimate), with a small box inside.
- **Raincloud**: a half violin (the cloud), a box plot and the raw points (the rain), side by side.
- **Estimation plot**: the raw points of each group, then the difference to the first group with a 95% confidence interval and the whole bootstrap distribution. With two groups it is a Gardner-Altman plot (the difference sits on its own axis at the right, with zero level with the control). With three or more it is a Cumming plot (differences underneath, in line with their groups).

It runs entirely in your browser and the figure is drawn at journal sizes. To check your numbers first, use [[descriptive-stats]] or [[hypothesis-tests]], and for an ordinary line or scatter figure use [[plot-maker]].

## How to use it

1. Paste your columns into the box, with the group names in the first row. Blank cells are fine: groups can have different numbers of values. You can also open a CSV, TSV or Excel file.
2. Choose the kind of plot. The figure and a table of numbers update as you type.
3. Pick the width (85 mm is one journal column), text size and colours.
4. Download SVG or PDF (vector, editable in Illustrator or Inkscape), or PNG at 300 or 600 dpi. Copy the numbers or download them as CSV for your methods section.

## What each setting does

- **Difference of the mean or median**: which summary the estimation plot compares. Choose the median for skewed data.
- **Bandwidth rule and slider**: how smooth the curves are. The rule is the same as SciPy's `gaussian_kde` (Scott) or Silverman. The slider multiplies it: below 1 shows more bumps, above 1 smooths them away.
- **Cut curves at the data range**: stops the curves at the smallest and largest value instead of letting them run on a little.
- **Bootstrap resamples and seed**: the interval comes from resampling each group with replacement and recomputing the difference. 5,000 is the usual number. The seed makes it repeatable: the same data and seed always give the same interval.
- **Show n**: prints the number of values under each group name.

## Worked example

The example data has three groups: Control (12 values, mean 11.84, SD 1.433), Drug A (10 values, mean 15.22) and Drug B (11 values, mean 17.90). With the mean, seed 12345 and 5,000 resamples, Drug A minus Control is 3.378 with a 95% interval of 2.243 to 4.468 (Hedges' g 2.350), and Drug B minus Control is 6.058 (4.898 to 7.215). The Control curve uses a bandwidth of 0.8718, which is what SciPy gives for the same twelve values.

## FAQs

**Is the interval the same as DABEST's?** The idea is the same (resample each group, take the difference). This tool reports the percentile interval; DABEST's default adds a bias correction (BCa), so the two can differ slightly with small groups.

**How many values can it draw?** Up to 5,000 per group and 8 groups. Beyond that the points become a smear: plot a sample.

**Does it send my data anywhere?** No. Everything is worked out and drawn on your device, and it keeps working offline once the page has loaded.

**Why do the curves go past my smallest value?** A kernel density estimate spreads a little beyond the data. Tick "Cut curves at the data range" if your journal prefers it.
