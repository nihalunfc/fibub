---
name: Broken axis plot
num: 4004
shelf: science
code: T1704
section: figures-and-data-presentation
title: "Broken axis plot maker: axis breaks for bar, scatter and Kaplan-Meier charts (free)"
summary: "Draw bar, scatter, line and Kaplan-Meier charts with one or two breaks in the y or x axis, with your own range, share of height, ticks and log scale per segment. Download SVG, PDF or 600 dpi PNG at journal widths. Your data stays in your browser."
status: live
ads: false
order: 4004
icon: sliders
works: offline
updated: 2026-12-08
related: [raincloud-plot, forest-plot, plot-maker, survival-analysis, descriptive-stats, competing-risks]
sources:
  - "Kaplan EL, Meier P (1958) Nonparametric estimation from incomplete observations. J. Am. Stat. Assoc. 53:457. Confidence limits use Greenwood's variance on the log-log scale (the default of most survival packages). The log-rank test is Mantel (1966) / Peto and Peto (1972)."
  - "Error bars: SD, SEM or the 95% interval from Student's t. Checked against numpy and scipy (tests/research2/broken-axis-plot.mjs). Chart drawing is fibub's own."
flow:
  - { icon: table, label: "Paste" }
  - { icon: sliders, label: "Set breaks" }
  - { icon: chart, label: "See" }
  - { icon: download, label: "Save" }

---

## What it does

A broken axis lets one tall bar or one outlying group share a figure with small ones without squashing them. This tool does the everyday job people open Prism or Origin for: bar charts (mean with error bars and every point), columns of points, scatter and line charts, with one or two breaks in the y axis (or the x axis for scatter, line and survival charts). Each segment of the axis has its own range, its own share of the height, its own tick spacing and, if you like, a log scale. The break itself can be drawn as diagonal slashes, a zigzag or a plain gap. Bars, error bars, points and lines are clipped cleanly at each break, so nothing leaks across.

It also draws Kaplan-Meier survival curves in a publication style: step lines, censor ticks, optional 95% confidence limits, a number-at-risk table under the axis and the log-rank p-value, from a pasted time, event and group table. The curves come from the same data you would give the [[survival-analysis]] tool, which does the statistics in more depth. For the shape of the data before you draw, see the [[raincloud-plot]] tool, and for forest plots the [[forest-plot]] tool.

**Privacy:** the data you paste or open stays in your browser. Nothing is uploaded, and the page works offline once loaded.

## How to use it

1. Pick the kind of chart and paste your data (the box tells you the layout), or open a CSV, TSV or Excel file.
2. Set the breaks. Choose none, one or two, or press "Suggest a break from my data", which finds the widest empty stretch between the tops of your groups. Adjust each segment's range and share.
3. Choose the width (85 mm is one journal column), text size and colours. The figure and the numbers update as you type.
4. Download SVG or PDF (vector, editable in Illustrator or Inkscape) or PNG at 300 or 600 dpi.

## What each setting does

- **Segments**: "from" and "to" are the range each piece of the axis shows. "Share %" is how much of the height it gets. "Tick every" sets the spacing (empty = automatic). "Log" makes that segment logarithmic (needs a positive "from").
- **Break mark**: slashes, zigzag or a plain gap. Report the break in the figure legend, because a broken axis hides part of the scale.
- **Error bars**: SD, SEM or the 95% confidence interval (Student's t); bars always start at zero or the lowest segment's start.
- **Survival options**: confidence limits (Greenwood, log-log), censor ticks, the number-at-risk table (every N time units or at the ticks) and the log-rank p-value.

## Worked example

The bar example has Control, Drug A, Drug B and Toxin, six values each. Means are 10.92, 14.88, 18.83 and 292 (SD 0.84, 0.84, 1.02 and 15.5). With no break the first three bars are almost flat. The suggested break splits the axis at 0 to 35 (35% of the height) and 250 to 350 (65%), so the three small bars and the tall one all read clearly. The survival example is two simulated arms of 24; the log-rank test gives chi-square 6.93 on 1 df, p = 0.0085, which the figure prints. These numbers, the Kaplan-Meier steps and limits, and the layout arithmetic were checked against numpy and scipy.

![Bar chart with a y-axis break: three small bars and one tall bar with slashes marking the break](/guides/broken-axis-plot/bar-break.png)

![Kaplan-Meier curves for two arms with a number-at-risk table and the log-rank p-value](/guides/broken-axis-plot/km.png)

## Limits

Prism and Origin offer more chart types, grouped and stacked bars, more break styles and statistics inside the plot. This tool draws one kind of chart at a time, a maximum of three segments, and Kaplan-Meier curves without competing-risk or Cox models. A value inside a break is not drawn (the page counts them for you). Broken axes can mislead readers, so say that the axis is broken and prefer a log scale when the values span orders of magnitude.

## FAQs

**Can a bar cross a break?** Yes: the bar is drawn in each segment it reaches, with a gap at the break, so a reader sees it continue.

**Which journals want which width?** Most use 85 to 89 mm for one column and 178 to 183 mm for two; check the journal's own instructions.

**Is my data uploaded?** No. Everything is drawn on your device.
