---
name: Peak integrator
num: 4009
shelf: science
code: T1709
section: analytical-chemistry
title: "Peak integrator: HPLC and GC peak areas, tailing, plates and calibration (free)"
summary: "Open a chromatogram, smooth it, set the baseline and integrate the peaks with drop-lines, valley-to-valley or tangent skim. Get RT, height, area, area %, USP tailing, plates and resolution, then quantify with a calibration line."
status: live
ads: false
order: 4009
icon: chart
works: offline
updated: 2026-12-08
related: [chromatography-calculator, signal-smoother, spectrum-peak-fitter, calibration-curve, curve-fitter, retention-index]
sources:
  - "Savitzky A, Golay MJE 1964, Analytical Chemistry 36:1627: smoothing and the first derivative used to find peaks; checked against scipy.signal.savgol_filter, ends included."
  - "Asymmetric least squares baseline: Eilers PHC, Boelens HFM 2005, Baseline correction with asymmetric least squares smoothing (Leiden University Medical Centre report)."
  - "Tailing factor T = W0.05 / 2f, plate number N = 5.54 (tR / W0.5)^2 and resolution Rs = 1.18 (t2 - t1) / (W0.5,1 + W0.5,2): United States Pharmacopeia general chapter <621> Chromatography and European Pharmacopoeia 2.2.46. Detection and quantitation limits 3.3 s / slope and 10 s / slope: ICH Q2(R1). Exponentially modified Gaussian test peaks, linear fits and error values were checked against scipy and numpy. Drawings are fibub's own."
flow:
  - { icon: table, label: "Open" }
  - { icon: sliders, label: "Baseline" }
  - { icon: chart, label: "Integrate" }
  - { icon: calculator, label: "Quantify" }
---

## What it does

A chromatography data system turns a trace of detector signal against time into a table of peaks. This tool does that part in your browser, for the everyday jobs people use Chromeleon, OpenLab or OpenChrom for: open a CSV or paste two columns, smooth the trace, draw a baseline, find the peaks, integrate them and read off the retention time, height, area, area percent, width at half height, USP tailing factor, asymmetry, plate count and resolution to the previous peak. Then add standards of known amount and it fits a calibration line and gives the amount in every peak of a sample.

Click on the chart to add a peak the program missed, remove a false one, or split two peaks that merged. For the conditions behind the numbers (column, flow, dead time) use [[chromatography-calculator]], to clean up a noisy trace first use [[signal-smoother]], and to fit overlapping peaks with peak shapes instead of lines use [[spectrum-peak-fitter]].

![Example chromatogram with seven integrated peaks](/guides/chromatogram-integrator/chromatogram.png)

*The example: seven peaks on a drifting baseline. Each colour is one integrated peak, the dashed line is the baseline.*

Privacy: the file stays in your browser. Nothing is uploaded or stored.

## How to use it

1. Press "Use the example", or paste two or more columns (time, then one column per detector channel), or open a CSV, TSV, TXT or Excel file. Notes and header lines above the numbers are skipped. Choose the channel and type the time and signal units.
2. Set the smoothing and the baseline. The chart shows the raw trace, the smoothed trace and the baseline.
3. Set the smallest peak height (so noise bumps are ignored) and the integration method. The table updates as you type.
4. Fix mistakes by clicking: Add peak, Remove peak or Split peak, then click the chart. Undo takes the last edit back.
5. For quantitation, type the standards (amount and area) or add peaks as standards, then read the amounts in the table. Download the peak table as CSV or the chart as PNG.

## What each setting does

- **Smoothing window and order**: a Savitzky-Golay filter fits a small polynomial in a sliding window. A wider window removes more noise and broadens narrow peaks; keep the window well below the width of your narrowest peak in points.
- **Baseline: asymmetric least squares** fits a smooth curve that stays under the peaks (stiffness lambda: larger is straighter; asymmetry p: small values keep it low). **Linear between valleys** joins the lowest points of the quiet stretches between peaks by straight lines. **Rolling minimum** takes the lowest signal in a sliding window and averages it.
- **Smallest peak height, slope threshold and narrowest peak**: a peak must be taller, steeper and wider than these to count. The slope threshold is a percentage of the steepest slope in the run.
- **Drop-lines**: each peak is cut from the next by a vertical line at the valley and measured down to the baseline. **Valley to valley**: a straight line joins the start and end of each peak, so a peak on the tail of another is measured above that tail. **Tangent skim**: a small peak on the tail of a big one (smaller than the rider fraction times the parent's height) is measured above a straight line that touches the trace after it, and the area under the line goes to the big peak.
- **Integrate the smoothed trace**: off by default so the area comes from the raw data; smoothing is used only for finding the peaks and the baseline.

## How the numbers are worked out

Areas are trapezoid sums of signal minus baseline between the peak's start and end. Width at half height is found by linear interpolation at 50 % of the peak height. Following the USP, the tailing factor is T = W0.05 / (2f), with W0.05 the width at 5 % of the height and f the distance from the front edge to the apex at that height. Asymmetry is b / a at 10 %. Plates are N = 5.545 (tR / W0.5)^2 (5.545 is 8 ln 2; the USP rounds to 5.54), and resolution is Rs = 1.18 (t2 - t1) / (W0.5,1 + W0.5,2). Calibration is an ordinary least-squares line of area on amount, with an optional line through zero, standard errors, R squared, and the limits of detection (3.3 s / slope) and quantitation (10 s / slope) with s the residual standard deviation.

## Worked example

The example is seven peaks of known area (40, 120, 60, 6, 200, 25 and 80 area units, drawn as exponentially modified Gaussians) on a sloping baseline with noise. The first peak, which is well separated, comes out at 2.137 min with an area of 39.97 (true 40), height 219.2, tailing 1.15 and 913 plates. The last peak (true area 80) gives 78.5 with a tailing factor of 1.85. The two peaks at 3.47 and 3.87 min have a resolution of 0.98 and are joined at their valley, so with drop-lines their areas are 109.5 and 68.2: the tail of the first is given to the second, as every drop-line integrator does. The little peak at 4.38 min sits on the tail of the 3.87 peak; with tangent skim it is measured as a rider (area 3.6 instead of 6.8). A pure EMG peak (sigma 0.08, tau 0.15 min) has, by a dense numpy measurement, a width at half height of 0.2799 min, USP tailing 1.601, asymmetry 1.980 and 1177 plates; the tool agrees within 3 to 6 %. For the five standards 1, 2, 5, 10 and 20 mg/L with areas 41.3, 80.9, 203.4, 401.2 and 812.6, scipy gives slope 40.57, intercept -0.426, R squared 0.99995 and the tool gives the same; the first peak then reads 0.996 mg/L.

## Weighted calibration, S/N limits and plate-count formulas

**Weighting.** Section 5 can fit the calibration line with no weighting (the default), 1/x or 1/x². Over a wide range the scatter of the areas grows with the amount, and a plain line then follows the largest standards and can miss badly at the bottom; weighting by 1/x or 1/x² (common in bioanalytical methods) lets the small standards count. The weights are scaled to average 1, so the residual SD stays in area units, and R² is the weighted one. Every standard must be above zero. For standards 0.5, 1, 2, 5, 10, 50 and 100 with areas 21.0, 40.2, 83.5, 198.0, 410.5, 1985 and 4090, 1/x gives slope 40.505, intercept 0.434 and slope standard error 0.2745, and 1/x² gives slope 40.357 and intercept 0.704; these equal statsmodels WLS.

**Two kinds of limit.** The residual-SD limits (3.3 s / slope and 10 s / slope, ICH Q2) describe the line. The S/N limits describe the instrument: the amount whose peak height would be 3 (detection) or 10 (quantitation) times the noise. The noise is a robust SD of the raw trace minus its smoothed version, and the area-to-height ratio comes from the peak chosen in "Add peak", so choose a peak shaped like your analyte. "Peak-to-peak" switches to the pharmacopoeia style S/N = 2H/h, taking h as about 5 SD; that is an approximation, so measure h on a blank stretch if your method names it. Each peak in the table also shows its S/N.

**Plate count.** "Plate count by" in the peak table offers three formulas. Half-height, 5.545 (tR / w½)², is the default and what every earlier result used. Tangent, 16 (tR / Wb)², uses the base width cut by tangents at the steepest points of the front and back. Moments, m1² / m2, use the whole peak shape and so give fewer plates for a tailing peak: for a pure Gaussian all three agree, for the example's first peak they give 913, 893 and 773. The moment count depends on where the peak is cut (here at 0.5 % of its height) and on the baseline, and in a fused pair on the valley line, so treat it as the least firm of the three.

## What it does not do

Commercial software also reads native vendor files, does exponential skim, internal-standard and multi-level calibrations with internal standards, peak identification by retention-time windows with library matching, system suitability reports and audit trails. This tool reads text files only and integrates one channel at a time with straight-line skims. It is a good fit for checking, teaching and quick analysis, not a replacement for a validated regulated workflow.

## FAQs

**The tool found noise peaks.** Raise the smallest peak height, the narrowest peak or the slope threshold, or smooth more.

**An area is negative.** Valley-to-valley was chosen for a peak on the tail of another. Use tangent skim or drop-lines for that peak.

**The baseline cuts into my peaks.** With asymmetric least squares, make lambda larger or p smaller. With the rolling minimum, make the window wider than your widest peak.

**My file has times in seconds and I want minutes.** Divide the time column first, or just change the unit label: areas are in signal times the time unit you declare.

**Is my data sent anywhere?** No. See the privacy line above.
