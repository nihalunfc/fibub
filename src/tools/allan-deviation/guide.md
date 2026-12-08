---
name: Allan deviation
num: 3965
shelf: science
code: T1666
section: general-physics-lab-helpers
title: "Allan deviation: ADEV, MDEV, TDEV and Hadamard from phase or frequency data online"
summary: "Allan deviation of clock, oscillator, laser or sensor data: overlapping, modified, time, Hadamard and total deviation with noise identification and confidence intervals."
status: live
ads: false
order: 3963
icon: sliders
works: offline
updated: 2026-12-08
related: [fft-workbench, signal-smoother, kalman-filter-playground, time-series-analyser, gps-relativity]
sources:
  - "W. J. Riley, Handbook of Frequency Stability Analysis, NIST Special Publication 1065 (2008): definitions, total deviation, confidence intervals."
  - "W. J. Riley and C. A. Greenhall, Power law noise identification using the lag 1 autocorrelation, EFTF (2004)."
  - "C. A. Greenhall and W. J. Riley, Uncertainty of stability variances based on finite differences, PTTI (2003): equivalent degrees of freedom."
  - "N. J. Kasdin, Discrete simulation of colored noise and stochastic processes and 1/f^alpha power law noise generation, Proc. IEEE 83 (1995)."
flow:
  - { icon: sliders, label: "Load data" }
  - { icon: curve, label: "See σ(τ)" }
  - { icon: check, label: "Read noise" }
---

## What it does

The Allan deviation tells you how stable a signal is over different averaging times. You give it a record of time error (phase, in seconds) or fractional frequency from a clock, an oscillator, a laser lock, a gyroscope or any sensor that drifts, and it plots the deviation against the averaging time τ on log-log axes. The slope of the curve says which noise limits you at each τ (white phase, flicker phase, white frequency, flicker frequency or random-walk frequency), and the lowest point is the best stability the device reaches. This is the everyday job people open Stable32 or the Python package allantools for. Here it runs in your browser and nothing is uploaded.

You get the plain and overlapping Allan deviation, the modified deviation (which tells white and flicker phase noise apart), the time deviation, the Hadamard deviations (blind to linear frequency drift) and the total deviation. For each τ the tool finds the noise type by the lag-1 autocorrelation method and draws chi-square confidence intervals from the equivalent degrees of freedom, so you can see how much a point can be trusted. There are also simulated oscillators with the five power-law noises, so you can learn what each noise looks like before you meet it in real data. To look at the same record in the frequency domain use the [[fft-workbench]], and to tidy a noisy trace first the [[signal-smoother]]; for tracking a drifting clock in real time see the [[kalman-filter-playground]].

## How to use it

1. Pick a data source. The default is a simulated oscillator with all five noise types, so a result is on screen at once. Choose "My own data" to paste a column or open a CSV, TSV or text file (up to a million rows).
2. For your own data, say whether the numbers are phase x in seconds or fractional frequency y (no units). Choose the data column. If the file has a time column, choose it and the tool takes τ₀ from the median time step; otherwise type τ₀, the time between samples.
3. Tick the deviations you want. The first ticked one is used for the noise type and the confidence interval unless you pick another in the list.
4. Read the plot: dashed lines are the confidence interval, grey dotted lines are the theoretical slopes for the noise found at each τ. The table gives every number; copy it or download it as CSV, and download the figures as PNG, PDF or Word.

## What each setting does

- **Phase or frequency**: phase data are the accumulated time error. Frequency data are integrated to phase internally (x is the running sum of y times τ₀).
- **τ₀**: the sample interval. All times in the table are multiples of it.
- **Averaging times**: octaves (1, 2, 4, 8 ...), 1-2-4 per decade, or every whole number (thinned to about 400 values for long records).
- **OADEV and ADEV**: the same quantity, but the overlapping version uses every possible difference of the phase, so its intervals are tighter. **MDEV** averages phase over τ before differencing, which gives white phase noise a −3/2 slope instead of −1. **TDEV** = τ·MDEV/√3 in seconds, the usual measure for time transfer. **HDEV** uses third differences, so a constant frequency drift does not show. **TOTDEV** reflects the record at both ends to estimate long-τ points with less spread.
- **Remove frequency drift**: fits a straight line to frequency (a parabola to phase) and subtracts it; the offset and drift found are shown.
- **Confidence**: 68 % (one sigma) or 95 %.
- **Simulated noises**: h₂, h₁, h₀, h₋₁, h₋₂ set the five noise levels of the frequency spectrum S_y(f) = h_α f^α; the generator is Kasdin's fractional-integration filter run with an FFT, seeded so that results can be repeated.

## Method

For N phase points x_i spaced τ₀ and τ = mτ₀, the overlapping Allan variance is (1/(2τ²(N−2m))) Σ (x_{i+2m} − 2x_{i+m} + x_i)². The non-overlapping version uses every m-th start. MDEV averages m adjacent second differences first; HDEV uses x_{i+3m} − 3x_{i+2m} + 3x_{i+m} − x_i with a divisor 6τ². Noise identification differences the (decimated, detrended) series until its lag-1 autocorrelation r₁ gives δ = r₁/(1+r₁) < 1/4, then α = −2(δ+d) (+2 for phase data). The equivalent degrees of freedom follow Greenhall and Riley's algorithm for the identified α, and the interval is [σ√(edf/χ²₍₁₊ₚ₎/₂), σ√(edf/χ²₍₁₋ₚ₎/₂)]. White frequency noise has σ_y(τ) = √(h₀/(2τ)), flicker frequency noise a flat floor of √(2 ln 2 · h₋₁), and random-walk frequency noise σ_y = √((2π²/3) h₋₂ τ).

## Worked example

Choose "White frequency noise" with h₀ = 2×10⁻²² and τ₀ = 1 s. Theory says σ_y(τ) = √(h₀/(2τ)): 1.0×10⁻¹¹ at 1 s, 3.2×10⁻¹² at 10 s and 1.0×10⁻¹² at 100 s, a slope of −1/2. The overlapping deviation of the simulated record lands within about 1 % of these values (checked in the test suite) and the noise column reads "0 white FM" for most τ. With the default "typical oscillator" the curve falls with slope −1/2, flattens near 1.2×10⁻¹³ (the flicker floor from h₋₁ = 10⁻²⁶: √(2 ln 2 · 10⁻²⁶) = 1.18×10⁻¹³) and then rises with slope +1/2 where random-walk noise takes over.

## Limits

Stable32 and allantools also offer the Theo1 and Theo BR estimators, modified and time total deviation, dynamic stability plots, gap handling, outlier removal and frequency-domain conversions. This tool works on evenly spaced samples (it warns when a time column is not even), does not fill gaps, and gives no chi-square interval for total deviation beyond the approximate NIST table. The reference values here come from allantools on the same data, which agree to rounding for every deviation.

## FAQs

**What is a good Allan deviation?** It depends on the device. A caesium beam clock reaches about 10⁻¹² at 1 s and falls to about 10⁻¹⁴ after a day; a plain quartz crystal oscillator is around 10⁻¹¹ to 10⁻⁹. Compare the shape and the minimum with the data sheet.

**Why does my curve go up at long τ?** Either random-walk frequency noise or a frequency drift. Tick "Remove frequency drift" or look at the Hadamard deviation: if the rise disappears, it was drift.

**Phase or frequency data?** Use whichever you recorded. Phase (time interval counter) is the better input, since frequency data lose the constant offset of x, which does not matter for these deviations anyway.

**Why is the noise type missing at long τ?** The autocorrelation method needs at least 30 averaged points; where fewer remain the last found type is reused and marked with an asterisk.

**Can I use it for gyroscopes?** Yes. Use the angle rate as y: the minimum of ADEV is the bias instability, and the −1/2 branch gives the angle random walk.
