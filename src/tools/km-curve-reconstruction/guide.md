---
name: Rebuild data from a KM curve
num: 4526
shelf: science
code: T2226
section: biostatistics
title: "Reconstruct patient data from a Kaplan-Meier curve (Guyot method) online"
summary: "Paste points digitised from a published Kaplan-Meier curve and the numbers at risk, and get rebuilt patient-level times and events (Guyot et al. 2012). With two arms it fits a Cox model and log-rank test. Download the data as CSV."
status: live
ads: false
order: 4526
icon: curve
works: offline
updated: 2026-12-19
related: [graph-digitizer, survival-analysis, meta-analysis]
sources:
  - "Guyot, Ades, Ouwens and Welton (2012), Enhanced secondary analysis of survival data: reconstructing the data from published Kaplan-Meier survival curves, BMC Med Res Methodol 12:9. The algorithm here follows their published steps; tested on simulated trials, where the rebuilt hazard ratio was within 1 % of the one from the true records."
  - "The example is a made-up trial."
flow:
  - { icon: pointer, label: "Digitise" }
  - { icon: table, label: "At risk" }
  - { icon: curve, label: "Rebuild" }
  - { icon: download, label: "CSV" }
---

## What it does

Most cancer trials publish Kaplan-Meier curves but not the patient records behind them. For a meta-analysis, a cost-effectiveness model or simply a second look at a trial, you often need those records. **Guyot's algorithm** rebuilds them: from points read off the curve and the numbers-at-risk table printed under it, it works out how many events and censorings happened between each pair of points, so that the Kaplan-Meier curve of the rebuilt patients lies on top of the published one.

With two arms the tool also fits a Cox model to the rebuilt patients, giving the hazard ratio with its interval, and runs the log-rank test. Download the patient-level data as a CSV file to use in R, Python or Stata.

Read the points off the figure with the [[graph-digitizer]], analyse the rebuilt data further in [[survival-analysis]], and pool hazard ratios from several trials with [[meta-analysis]].

## How to use it

1. Open the published figure in the [[graph-digitizer]] (or any digitiser), set the axes, and click along each curve. Click both corners of every drop: the top corner and the bottom corner of the step.
2. Paste the points into an arm: time in the first column, survival in the second (as % or a proportion).
3. Paste the numbers-at-risk table for that arm, either as two columns or the way it is printed, times on one line and numbers on the next. It must start at time 0.
4. Add the second arm the same way. Check that the rebuilt numbers at risk (outside the brackets) match the published ones (in brackets).

## What each part does

- **Curve points**: they are sorted, survival is forced never to rise, and a point at (0, 100 %) is added.
- **Numbers at risk**: they fix how many people are censored in each interval. More time points give better results; the last interval borrows the censoring rate of the earlier ones.
- **Hazard ratio**: Cox model with Efron's method for ties, second arm against the first.

## Worked example

The example is a made-up trial with 250 people per arm, medians of 20 and 30 months, and numbers at risk every 6 months. The true records give a hazard ratio of 0.625; the rebuilt patients give 0.630 (95 % CI 0.499 to 0.796), with 166 and 124 events and medians of 20.5 and 29.8 months, the same as the true data.

## How accurate is it?

In Guyot's tests, rebuilt survival probabilities, medians and hazard ratios were close to those of the original data, as long as the curve was digitised carefully and numbers at risk were reported. Without numbers at risk the censoring pattern is guessed and the results are less reliable. The rebuilt data are an approximation for research, not the real patient records.

## FAQs

**What if the paper gives only the total number of patients?** Use a table with one row at time 0. The tool then spreads censoring evenly, which is less accurate.

**Why are the last few rebuilt patients censored at the end?** People still at risk after the last digitised point are censored at that time.

**Is my data uploaded?** No. Everything runs in your browser.
