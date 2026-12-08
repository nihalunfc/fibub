---
name: Forest plot
num: 3413
shelf: science
code: T1353
section: figures-and-data-presentation
title: "Forest plot maker: journal-ready forest plots as SVG, PDF or PNG (free)"
summary: "Paste studies with an estimate and a confidence interval (or standard error) and get a forest plot with weighted squares, pooled diamonds, subgroup headings, a log scale for ratios and text columns. Download SVG, PDF or 600 dpi PNG. Runs in your browser."
status: live
ads: true
order: 3414
icon: chart
works: offline
updated: 2026-12-07
related: [meta-analysis, odds-risk-ratio, plot-maker]
sources:
  - "Forest plot layout follows the common conventions in meta-analysis reports (Cochrane Handbook, chapter 10 and RevMan figures): squares sized by weight, a diamond for the pooled result, a log scale for ratios with the line of no effect at 1."
  - "Confidence limits from a standard error use the normal quantile (1.96 for 95%): estimate plus or minus 1.96 x SE, on the log scale for ratios. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste rows" }
  - { icon: sliders, label: "Set scale" }
  - { icon: chart, label: "See" }
  - { icon: download, label: "Save" }
---

## What it does

A forest plot shows every study's result as a square with a line for its confidence interval, with a diamond for the pooled result, so readers can judge the pattern at a glance. This tool only draws the figure: it does not pool anything. Do the pooling in the [[meta-analysis]] tool, then paste its rows here. For raw 2 x 2 counts use [[odds-risk-ratio]], and for other figures see [[plot-maker]].

## How to use it

1. Paste one row per study with a header row. Columns can be in any order: a name, an estimate, lower and upper limits (or an SE instead), and optionally a Weight column plus any text columns such as n or events, which are shown as they are.
2. A row with only a name is a group heading (for example a subgroup); a row named Overall, Pooled, Total, Subtotal or beginning with * is drawn as a diamond.
3. Say what the values are: ratios (odds, risk or hazard ratios, on a log scale with the line at 1), log ratios (such as ln OR, shown as ratios) or differences (mean differences, with the line at 0).
4. Type the axis label and the two "favours" labels, pick the width and download SVG, PDF or PNG.

## What each setting does

- **Interval level**: used only when you give an SE instead of limits (90%, 95% or 99%). For ratios the SE is on the log scale, as papers report it.
- **Weight column**: draws each square with an area proportional to the weight, and can print it as a percentage.
- **Estimate [CI] column and decimals**: prints each result, such as 0.66 [0.55, 0.79], at the right.
- **Axis limits**: optional. An interval that runs past a limit ends in an arrow.
- **Footnote**: free text under the plot, for example heterogeneity statistics from your meta-analysis.

## Worked example

A study has an odds ratio of 2.00 with a standard error of 0.20 on the log scale. The 95% limits are exp(ln 2 - 1.96 x 0.2) = 1.35 and exp(ln 2 + 1.96 x 0.2) = 2.96, so the row reads "2.00 [1.35, 2.96]". Enter it as the estimate 2 and SE 0.2 with "ratios" selected and that is what is printed. The built-in example shows seven rows in two subgroups with two subtotals and an overall diamond.

## FAQs

**Can it calculate the pooled result?** No, on purpose: use the meta-analysis tool for that, then paste its pooled row (estimate, lower, upper) with the name Overall.

**My values are ln(OR).** Choose "Log ratios": they are exponentiated for display so the axis shows ratios.

**Why do some rows show an error?** A ratio must be above zero, and a row needs either both limits or an SE. The message names the row.

**Is my data uploaded?** No. Nothing leaves your device, and the page works offline once loaded.
