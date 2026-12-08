---
name: Rhythm analysis
num: 4069
shelf: science
code: T1769
section: physiology
title: "Rhythm analysis: cosinor, Lomb-Scargle and chi-square periodogram, actogram (free)"
summary: "Paste a time series and get a cosinor fit (MESOR, amplitude, acrophase with intervals), a fitted period, Lomb-Scargle and chi-square periodograms, an actogram and phase shifts. Runs in your browser."
status: live
ads: false
order: 4069
icon: sliders
works: offline
updated: 2026-12-08
related: [time-series-analyser, signal-smoother, fourier-visualiser, curve-fitter, mixed-cosinor]
sources:
  - "Cornelissen G (2014) Cosinor-based rhythmometry. Theoretical Biology and Medical Modelling 11:16: the cosinor model, MESOR, amplitude, acrophase and their confidence intervals (delta method and confidence-ellipse tangents). Checked against numpy least squares and a brute-force ellipse search."
  - "Lomb NR (1976) Astrophysics and Space Science 39:447; Scargle JD (1982) Astrophysical Journal 263:835; Zechmeister M, Kuerster M (2009) Astronomy and Astrophysics 496:577 (floating mean); Baluev RV (2008) Monthly Notices of the Royal Astronomical Society 385:1279 (false-alarm probability). Power and false-alarm values were checked against astropy's LombScargle."
  - "Sokolove PG, Bushell WN (1978) The chi square periodogram: its utility for analysis of circadian rhythms. Journal of Theoretical Biology 72:131 (checked against an independent numpy version). Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste" }
  - { icon: curve, label: "Fit" }
  - { icon: chart, label: "Periodogram" }
  - { icon: download, label: "Save" }
---

## What it does

Body temperature, activity counts, hormone levels, clock-gene expression, leaf movement: many measurements rise and fall with a daily or other rhythm. This tool does the everyday jobs people open ClockLab, the R cosinor packages or a periodogram script for. Paste a time series (numbers or date-and-time stamps, evenly spaced or not) and it fits a cosine, finds the period, draws two kinds of periodogram, makes an actogram and compares the timing of the peak before and after a treatment.

The cosinor gives the **MESOR** (the rhythm-adjusted mean), the **amplitude** (half the peak-to-trough swing), the **acrophase** (when the fitted curve peaks) with 95% intervals, and the **percent rhythm** (how much of the variation the cosine explains). To smooth or filter a noisy trace first use [[signal-smoother]], for a general spectrum of any signal use [[fourier-visualiser]], and for non-rhythmic trends and seasonality use [[time-series-analyser]].

![Example: temperature every 30 minutes for 7 days with the fitted 24 h cosinor curve](/guides/cosinor-rhythm/cosinor-fit.png)

*The example (made-up data): grey points are readings, the orange line is the 24 h cosinor fit. MESOR 36.84, amplitude 0.367, peak at 17.5 h after the start, 69.3% of the variation explained.*

**Privacy:** your data stay in the browser. Nothing is uploaded or stored.

## How to use it

1. Paste two or more columns, or open a CSV or Excel file: time first, then the values. Choose the time unit, or use date-and-time stamps such as 2026-03-01 08:30 (read as clock time, no time zone shifts).
2. Pick the series if there are several columns.
3. In step 2 type the period you expect (24 h for a daily rhythm) or choose "Find the best period" and give a range.
4. Read the result line, the key numbers and the plot. Add harmonics if the wave is not a clean cosine.
5. Check the periodogram for other periods, the actogram for drift, and the phase-shift table to compare stretches of the recording.
6. Save CSV files or PNG figures.

## What each setting does

- **Period**: the cycle length in hours that the cosinor assumes. "Find the best period" scans the range, then refines, and gives an approximate 95% range.
- **Harmonics**: 1 is a plain cosine. 2 adds a cosine at half the period, 3 at a third, which lets the fit follow peaked or skewed shapes.
- **Shortest / longest period** (periodogram): the range of cycle lengths examined.
- **Lomb-Scargle / Chi-square**: Lomb-Scargle handles uneven sampling and gaps. The chi-square periodogram (Sokolove and Bushell) needs an even grid, so the series is put on one first.
- **Day length and Bin** (actogram): the row length and the averaging width of each cell.
- **Split times** (phase shifts): the times at which to cut the recording; each stretch is fitted separately with the same period.

## The method

The cosinor is a linear least-squares fit of y = M + b cos(2 pi t / T) + g sin(2 pi t / T). Then amplitude A = sqrt(b^2 + g^2) and the peak time is where the cosine is highest. The p value tests that all amplitudes are zero (an F test). The peak-time interval comes from the two tangent lines drawn from the origin to the confidence ellipse of (b, g); when the ellipse contains the origin, the amplitude cannot be told from zero and no interval is given. Lomb-Scargle power is the share of the variance explained by the best cosine at each trial period, with a floating mean. The false-alarm probability uses Baluev's approximation for the highest peak in the range.

## Worked example

The example is 336 made-up temperature readings, one every 30 minutes for 7 days, with a 24.2 h rhythm plus noise that is correlated from one reading to the next. With the period fixed at 24 h: MESOR 36.84, amplitude 0.3671, peak 17.53 h (95% interval 17.18 to 17.87 h), 69.3% rhythm, p < 0.0001. Letting the tool find the period gives 24.31 h (24.19 to 24.45). The Lomb-Scargle periodogram peaks at 24.44 h with power 0.708. Splitting at 84 h shifts the peak by +0.82 h (0.28 to 1.37) from the first half to the second, because the true period is longer than 24 h. Numbers like these were checked against numpy least squares and astropy.

![Lomb-Scargle periodogram of the example, with a clear peak near 24 hours above the 5 percent false-alarm level](/guides/cosinor-rhythm/periodogram.png)

## Limits

ClockLab and similar programs read activity files from their own recorders, offer wavelets, onset detection and many exports; here you bring a table. Intervals assume independent errors, so strongly autocorrelated data give intervals that are too narrow. Cosinor fits one period at a time; for several rhythms use harmonics or look at the periodogram. There is no population-mean cosinor across subjects.

## FAQs

**What does a negative acrophase angle mean?** In chronobiology the peak time is written as a negative angle, minus 360 degrees times the peak time divided by the period. The tool also gives the peak time in hours.

**Why is there no peak-time interval?** The amplitude is not significantly above zero, so the peak time is not defined. Look at the p value.

**Can I use uneven times?** Yes for the cosinor and Lomb-Scargle. The chi-square periodogram and actogram put the data on an even grid first.

**My data are counts or 0/1 states.** The cosinor assumes roughly normal residuals. For counts it is a rough guide; check the plot.
