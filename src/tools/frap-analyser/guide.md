---
name: FRAP analyser
num: 4189
shelf: science
code: T1889
section: biophysics-and-medical-physics
title: "FRAP analyser: mobile fraction, half-time and diffusion coefficient from photobleaching recovery"
summary: "Normalise a FRAP time series with background and reference, fit single, double and Soumpasis recovery, and get mobile fraction, half-time and diffusion coefficient. Runs in your browser."
status: live
ads: false
order: 4189
icon: sliders
works: offline
updated: 2026-12-08
related: [curve-fitter, diffusion-calculator, fluorescence-image-analyser]
sources:
  - "Phair RD, Misteli T (2000) High mobility of proteins in the mammalian cell nucleus. Nature 404:604, and Phair RD, Gorski SA, Misteli T (2004) Measurement of dynamic protein binding to chromatin in vivo, using photobleaching microscopy. Methods in Enzymology 375:393 (double and full-scale normalisation)."
  - "Soumpasis DM (1983) Theoretical analysis of fluorescence photobleaching recovery experiments. Biophysical Journal 41:95 (circular spot recovery with Bessel functions). Axelrod D, Koppel DE, Schlessinger J, Elson E, Webb WW (1976) Mobility measurement by analysis of fluorescence photobleaching recovery kinetics. Biophysical Journal 16:1055. The fits, Bessel values, AIC and D intervals were checked against scipy (curve_fit, special.ive) on the same data. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste" }
  - { icon: sliders, label: "Normalise" }
  - { icon: curve, label: "Fit models" }
  - { icon: calculator, label: "Mf and D" }
---

## What it does

In a fluorescence recovery after photobleaching (FRAP) experiment, a small spot of a fluorescent sample is bleached with a strong laser pulse, and the recovery of its brightness is recorded as unbleached molecules move in. How fast and how fully it recovers tells you how fast the molecules move and how many of them are free. This tool does the analysis in your browser, for the everyday jobs people open a microscope vendor's FRAP module or ImageJ plugins for: paste the intensities of the bleached region (with a reference and a background if you have them), normalise them, fit single and double exponential recovery and the Soumpasis circular-spot diffusion model, and read the mobile fraction, half-time and diffusion coefficient with intervals.

The models are compared by AICc, so you can see whether the extra parameters of a double exponential are worth it. Nothing is uploaded; your numbers stay on your device. To look at the images themselves use [[fluorescence-image-analyser]], to fit any other curve use [[curve-fitter]], and to estimate diffusion from first principles use [[diffusion-calculator]].

![Normalised FRAP recovery of the example with the three fitted models](/guides/frap-analyser/recovery.png)

*The made-up example: the Soumpasis fit (solid) follows the data; the single exponential (dashed) cannot match the fast start and slow tail.*

**Privacy:** your data are read in the browser and never sent anywhere.

## How to use it

1. Measure the mean intensity of the bleached region, a reference region (a similar, unbleached part of the cell) and a background region frame by frame, for example with Multi Measure in Fiji. Paste them with time in the first column, or open the CSV file.
2. Tell the tool the columns and how many frames come before the bleach.
3. Type the radius of the bleach spot in micrometres for the diffusion coefficient.
4. Read the result table and check the curves against the data and the residuals.

## What each setting does

- **Subtract the background**: removes the detector offset from the bleached and reference regions.
- **Double normalisation**: each frame is divided by the mean pre-bleach value of its own region and the reference, so general fading of the sample during imaging is corrected.
- **Full scale**: rescales so that the first post-bleach frame is 0 and the pre-bleach level is 1. The mobile fraction is the same either way; the plot is easier to compare between cells.
- **Bleach spot radius**: used only for D = w² / (4 τD). Leave it 0 to skip the diffusion model.

## Which diffusion formula, and why they differ by 11%

The page lists D by several conventions next to each other, each with the constant it uses. They all start from the half-time of recovery and the radius of the bleach spot, but they assume different spots.

- **Soumpasis (1983)**: a circular spot with a sharp edge. The exact solution reaches half recovery at t½ = 0.895 τD with τD = w² / (4 D), so D = 0.224 w² / t½. This is the default, and the headline D comes from fitting the whole curve rather than from t½ alone.
- **Axelrod uniform disc (1976)**: the same disc with Axelrod's rounded table value γ = 0.88, D = 0.88 w² / (4 t½) = 0.22 w² / t½, about 2% below Soumpasis. The gap is rounding in the old table.
- **Confocal (Kang et al. 2012)**: D = (re² + rn²) / (8 t½), where rn is the nominal radius you set and re the effective radius of the bleach. Real confocal bleaches are not sharp discs: the laser keeps bleaching during the pulse and the edge is blurred. If you do not know re it is taken as rn, and the formula becomes w² / (4 t½), a constant of 0.25 instead of 0.224. That 11.6% is the whole "11% gap" between papers that quote 0.224 and papers that quote 0.25: they assume a different spot shape, not a different measurement.

To measure re, make a line scan across the spot in the first post-bleach image, divide it by the same scan before the bleach, and paste position (µm) and relative intensity in the bleach profile box. The tool fits a Gaussian dip, ln(−ln I) = ln K − 2 (x − x0)² / re², to the points that are at least a tenth as deep as the deepest one, and shows re. The confocal formula then uses it, and an extra Soumpasis row is added with w replaced by re. The choice box only changes which D is shown first; the interval on D is given only for the curve fit. It is the half-time of the best-fitting model that goes into the formulas, so a poor fit gives a poor D whatever the convention.

## The method

After normalisation the recovery is fitted by least squares (Levenberg-Marquardt) with three models: I(t) = I0 + A (1 - exp(-k t)); the sum of two such terms; and the Soumpasis circular-spot solution I(t) = I0 + A exp(-x) [I0(x) + I1(x)], with x = 2 τD / t, τD = w² / (4 D). The mobile fraction is (plateau - I0) / (1 - I0); the half-time is the time for half of the recovery; the D interval is a 95% t interval on ln τD. AICc = n ln(SSE / n) + 2(k + 1) plus the small-sample term compares the models.

## Worked example

The example has 5 pre-bleach frames and 70 frames of recovery at 0.2 s, a spot of radius 1.5 µm, a reference that fades slowly and a background of about 12 counts. After double normalisation the first post-bleach frame is 0.219 (a bleach depth of 78%). The Soumpasis fit gives D = 0.594 µm²/s (95% interval 0.570 to 0.618), a mobile fraction of 85.0% and a half-time of 0.848 s, close to 0.224 w² / D. The single exponential gives a half-time of 1.16 s and a mobile fraction of 73.7%, and its AICc is far higher. The same points fitted in scipy give identical numbers.

## Limits

This analysis assumes a uniform circular bleach, free 2D diffusion for the D value and a bleach that is quick compared with the recovery. Reaction-dominated recovery, effective diffusion in the nucleus, strip or line bleaches (Axelrod's 1D formula, Sprague's binding models), a bleach profile that is not roughly Gaussian (use re from your own image analysis instead) and drawing regions on an image sequence are not included: measure the intensities in your imaging software and paste them here.

## FAQs

**Why does a double exponential always fit better?** It has more parameters, so the error can only fall. The AICc column says whether the improvement is worth the extra parameters.

**Why is my mobile fraction above 100%?** The reference or the pre-bleach frames are off. Check the number of pre-bleach frames and the background.

**Can I use a different shaped spot?** The exponential fits do not depend on the shape; D from the Soumpasis model assumes a circle.

**What if I have no reference region?** Choose the layout without it. Fading of the sample is then not corrected and the mobile fraction may be too low.
