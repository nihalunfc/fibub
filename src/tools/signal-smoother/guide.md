---
name: Signal smoother
num: 3320
shelf: science
code: T1297
section: general-physics-lab-helpers
title: "Signal smoother: Savitzky-Golay smoothing, baseline removal, derivatives and area under the curve for x,y data"
seoTitle: "Savitzky-Golay filter and baseline removal online"
summary: "Clean up x,y data from an instrument: remove a baseline (polynomial through regions you pick, or asymmetric least squares), smooth with Savitzky-Golay, moving average or median, take first or second derivatives, normalise, and measure the area under the curve between two x values. See before and after, then download CSV, SVG or PNG."
status: live
ads: false
order: 3320
icon: sliders
works: offline
updated: 2026-12-06
related: [curve-fitter, spectrum-peak-fitter, fft-workbench, spectrum-viewer, plot-maker, allan-deviation]
sources:
  - "Savitzky-Golay filter (Savitzky and Golay, 1964) with edges handled by fitting the polynomial to the first and last window, exactly as scipy.signal.savgol_filter(mode='interp'). Smoothed values and 1st and 2nd derivatives, including the edge points, matched SciPy 1.18 to 1e-9 in tests written for this page."
  - "Asymmetric least squares baseline: Eilers and Boelens, Baseline correction with asymmetric least squares smoothing (2005), 10 iterations; matched a SciPy sparse solve of the same equations."
  - "Area under the curve by the trapezoid rule with the ends interpolated, and areas above and below a baseline split where the curve crosses it, like GraphPad Prism's AUC; checked against numpy.trapezoid."
  - "The example is a made-up spectrum: two Gaussian peaks on a sloping baseline with noise from a fixed seed."
flow:
  - { icon: table, label: "Data" }
  - { icon: sliders, label: "Clean" }
  - { icon: curve, label: "See" }
  - { icon: download, label: "Save" }
---

## What it does

Instrument data usually arrives noisy, sitting on a drifting baseline, with the peaks you care about in the middle. This page does the usual clean-up in order: **remove the baseline**, **smooth** the noise, optionally turn the curve into its **first or second derivative**, **normalise** it, and measure the **area under the curve** between two x values. A graph shows the original in grey, the baseline as a dashed line and the result in blue, with the area limits marked.

It runs in your browser and works offline; nothing is uploaded. Once your peaks are clean, measure them with the [[spectrum-peak-fitter]] or fit a model with the [[curve-fitter]]; to see which frequencies the noise has, use the [[fft-workbench]].

## How to use it

1. Paste two columns (x, then y) or open a CSV, TSV, TXT or Excel file. The example loads a spectrum with two peaks.
2. **Baseline**: leave on asymmetric least squares, or pick the polynomial option and list x ranges that contain only baseline (like 400-440, 620-700).
3. **Smooth**: Savitzky-Golay is the default. Raise the window until the noise is gone but the peaks keep their height.
4. Choose an area range (x from, x to) and, if needed, a baseline level for it.
5. Download the CSV (x, original, baseline, result), the figure as SVG or PNG at 300 dpi, or copy the result.

## What each setting does

- **Polynomial through regions**: fits a polynomial (degree 0 to 6) only to points inside the ranges you list and subtracts it everywhere. Use it when you can see where the baseline is.
- **Asymmetric least squares**: finds a smooth curve that hugs the bottom of the data without ranges. **Lambda** is stiffness (1e4 to 1e7 is typical; bigger = straighter). **p** is how little the curve is pulled up by peaks (0.001 to 0.05; smaller = closer to the bottom).
- **Savitzky-Golay**: fits a polynomial of the given order in a sliding window of odd length. Keeps peak shape much better than averaging. The order must be smaller than the window. **Derivative** gives the 1st or 2nd derivative from the same fit, scaled by the x spacing.
- **Moving average**: plain mean over the window; shrinks near the ends.
- **Median filter**: removes single-point spikes and keeps edges sharp.
- **Normalise**: highest peak = 1, total area = 1, or lowest = 0 and highest = 1.
- **Area**: trapezoid rule between your x limits (the ends are interpolated). "Peaks above the baseline" counts only the parts of the curve above the baseline level; parts below are shown separately.

If your x values are not evenly spaced, the page first interpolates them onto an even grid (and says so), because Savitzky-Golay assumes equal steps.

## Worked example

With the default example (ALS baseline with lambda 100000 and p 0.01, Savitzky-Golay with window 11 and order 3), the area from x = 440 to 520 is 25.438; the highest point in that range is 1.0632 at x = 481. The point-to-point noise falls from 0.0518 to 0.0237. Try a smaller window and less noise is removed but the peaks keep their height; a much larger window removes more noise but starts to flatten the peaks.

## FAQs

**How do I pick the window?** The window should be shorter than the narrowest peak you want to keep, and a few times the noise wavelength. Start with a window of about a fifth of a peak's width in points, and increase it while watching the peak height.

**Can I use the derivative to find peaks?** Yes. A peak maximum is where the first derivative crosses zero going down; the second derivative has a trough there, which sharpens overlapping peaks.

**Why are the area and the "above baseline" area different?** The first is signed (parts below the baseline subtract); the second counts only the parts above it.

**Does it match SciPy?** Yes. Savitzky-Golay with edge handling "interp" matches scipy.signal.savgol_filter; the numbers are checked in the page's tests.

**Why was my data resampled?** Savitzky-Golay and the baseline fit assume equal spacing. Uneven data is interpolated linearly onto an even grid with the same number of points.
