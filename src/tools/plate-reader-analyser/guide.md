---
name: Plate reader analyser
num: 4195
shelf: science
code: T1895
section: general-and-lab-chemistry
title: "Plate reader analyser: 4PL standard curve, Z-prime, growth rate and Vmax from a plate online (free)"
summary: "Paste a 96 or 384-well plate export, label the wells, and get blank-corrected 4PL or 5PL standard curves with back-calculated concentrations, Z-prime and edge-effect checks for screens, and growth rates, lag, doubling time and Vmax for kinetic runs."
seoTitle: "Plate reader analyser online: free 4PL, Z-prime, growth"
seoDescription: "Free 96 and 384-well plate analysis in your browser: 4PL/5PL standard curves, Z-prime factor, edge effects, growth rate, doubling time and Vmax. Private."
status: live
ads: false
order: 4195
icon: sliders
works: offline
updated: 2026-12-08
related: [calibration-curve, dose-response, plate-layout]
sources:
  - "Four- and five-parameter logistic curves after Gottschalk and Dunn (2005), Analytical Biochemistry 343:54, and Findlay and Dillard (2007), AAPS Journal 9:E260 (weighting and 80 to 120 % recovery); Z-prime factor after Zhang, Chung and Oldenburg (1999), Journal of Biomolecular Screening 4:67; robust z-scores after Iglewicz and Hoaglin (1993); growth rate and lag by the tangent method on ln(OD) after Hall et al. (2014), Journal of Biomolecular Screening 19:1; Michaelis-Menten fitting by nonlinear least squares. Checked against scipy curve_fit, numpy and scipy.stats on made-up example plates."
flow:
  - { icon: table, label: "Paste plate" }
  - { icon: sliders, label: "Label wells" }
  - { icon: curve, label: "Analyse" }
  - { icon: check, label: "Read results" }
---

## What it does

A microplate reader gives you a grid of numbers; the work is turning it into answers. This tool reads a 96- or 384-well export, lets you say what is in each well by clicking, and does the everyday jobs people open SoftMax Pro or Gen5 for: subtract the blank, flag outlier replicates, fit a 4PL or 5PL standard curve and back-calculate your samples, check a screen with the Z-prime factor and an edge-effect test, and for time series work out growth rates, lag, doubling time and initial rates (Vmax).

Everything runs in your browser; the plate never leaves your computer. Nothing is stored. To tidy the plan before you pipette, use [[plate-layout]]; for a single curve outside a plate use [[calibration-curve]] or [[dose-response]].

## How to use it

1. Paste the export or open a file. A grid has rows A to H (or A to P) and columns 1 to 12 (or 24); several grids one after another are several reads, and a line such as "Time (min): 10" above a grid gives its time. A long table with Well, Time and Value columns also works.
2. Label the wells. Choose Sample, Standard, Blank, Positive or Negative control, set a name, a concentration (standards) and a dilution factor, then click wells. Click a row letter or column number for a whole row or column, or click a well and shift-click another for a block. A "#" in the name numbers the groups for you (S1, S2, ...), with the replicates per sample you choose. The Standards helper places a serial dilution in one go, and the layout can be copied as text.
3. Pick the analysis: Standard curve, Screen quality, Growth or Rates. The result, the plot and a plate map update as you change options.
4. Copy the result, download everything as CSV, or save a PNG, PDF or Word report.

## What each setting does

- **Read to use**: which read of a multi-read plate is the endpoint (last, first, average, or any one).
- **Subtract the blank wells**: removes the mean of the wells labelled Blank (for kinetics, the blank at the same time).
- **Curve and weighting**: 4PL is the usual symmetric S-curve; the 5PL adds an asymmetry term. Weighting 1/y or 1/y squared stops the highest, noisiest standards from dominating.
- **Replicate spread limit**: samples whose replicates differ by more than this CV are flagged. A replicate far from the others (modified z above 3.5) is left out when there are three or more.
- **Concentration unit of the standards**: tells the tool what unit your standard concentrations are in, so that pIC50 (or pEC50) = -log10 of the IC50 in mol/L is right. The curve table shows the IC50 or EC50 (the concentration at the half-way response between a and d) with its standard error and the pIC50 beside it. For the 4PL this is the fitted c; for the 5PL the half-way concentration is c (2^(1/g) - 1)^(1/b), not c, and it has no standard error here because the covariance of the five parameters is not kept. A bigger pIC50 is a more potent compound. It is only a potency if the "standards" are really a dose series of one compound.
- **Z-prime across many plates** (Screen quality): paste a table with Plate, Well and Value columns, or grids each started by a line such as "Plate: P1". The same control wells you painted in step 2 are used on every plate, so all plates must share one layout. You get a row per plate with Z-prime, the signal window |mean positive - mean negative| and the CV of each control, and a control chart of Z-prime in the order pasted, with the 0.5 line and, from three plates up, the mean and mean +/- 3 SD. Use it to spot a drifting or failing plate in a screening run.
- **Hit threshold**: robust z-score a sample must reach to count as a hit in a screen.
- **Window and cut-off (growth)**: how many consecutive reads are fitted together, and the lowest signal used.
- **Rate from**: a time range you choose (best for initial rates) or the steepest straight stretch. With the extinction coefficient and path length the rate is shown in micromolar per time unit.
- **Exclude a well**: click wells with this brush to leave them out of every calculation.

## The method

Standard curve: y = d + (a - d) / (1 + (x / c)^b)^g, with g = 1 for the 4PL, fitted by Levenberg-Marquardt least squares from several starting guesses. A sample's concentration is x = c (((a - d) / (y - d))^(1/g) - 1)^(1/b), multiplied by its dilution factor. Standards recovering 80 to 120 % define the quantifiable range. Z-prime = 1 - 3 (SD of positive + SD of negative controls) / |difference of their means|. Normalised activity = 100 (x - mean negative) / (mean positive - mean negative), and hits are wells whose robust z-score, (value - median) / (1.4826 MAD), reaches the threshold. The edge-effect test is Welch's t-test of the outer ring against the inner wells, plus slopes against row and column number. Growth: the steepest least-squares slope of ln(signal) over a window of reads is the maximum growth rate mu, doubling time is ln 2 / mu, and lag is where the tangent reaches the starting level. Rates: the least-squares slope over the chosen time range or window, then Michaelis-Menten v = Vmax S / (Km + S) across concentrations.

## Worked example

The first built-in plate is an ELISA-style endpoint plate (made up): standards from 1000 down to 15.6 in two-fold steps in duplicate in columns 1 and 2 with a zero-standard blank, and 40 samples in duplicate, those in rows E to H diluted 1 to 10. The 4PL fit has R squared = 0.9986 (a = -0.073, d = 2.497, c = 164.7, b = 0.994). The standards recover 90 to 107 % so the quantifiable range is 15.6 to 1000, and the blank gives a detection limit of 5.3. Four of the 1 to 10 diluted samples read below the lowest standard and are flagged. The screen example is a 384-well plate: Z-prime = 0.77 (excellent), signal to background 9.9, 16 hits of 320 compounds at |z| of 3 or more, and the outer wells read 6.3 % lower than the inner ones (Welch p about 2e-9). The growth example gives doubling times of 0.83, 1.05, 1.38 and 1.93 hours for four strains (mu 0.84, 0.66, 0.50, 0.36 per hour); the rate example gives a Vmax of 0.050 and a Km of 0.61 mM. All of these agree with scipy and numpy computed on the same numbers.

![Standard curve of the worked example with the standards and the 40 samples read off it](/guides/plate-reader-analyser/standard-curve.png)

## Limits

SoftMax Pro and Gen5 also read instrument files directly, handle several plates and protocols, and offer many more curve types. This tool works on one plate at a time pasted as text, CSV, TSV or Excel; it does not read proprietary instrument files, correct for path length automatically, normalise hits across plates (the many-plate table reports only Z-prime, window and control CV, with one shared layout), or fit dose-response curves for each compound in a plate (use [[dose-response]]). The edge-effect test assumes most sample wells are alike. Hit calling is a simple robust z-score, not a full statistical screening workflow. Growth rates assume the signal is proportional to cell density (OD can saturate above about 1).

## Privacy

Your plate data and layout stay in your browser. Nothing is uploaded or stored.

## FAQs

**My samples read above or below the standards. What now?** They are flagged: dilute or concentrate and rerun. The tool will not extrapolate beyond the curve's asymptotes.

**4PL or 5PL?** Start with the 4PL. Use the 5PL when the standards are clearly asymmetric and you have at least six or seven concentrations.

**Why a time range for rates?** The steepest window picks the noisiest high slope; a fixed early range is the proper initial rate.

**Is the IC50 from a 4PL the same as from a 5PL?** Only if the 5PL is symmetric (g = 1). The tool reports the half-response concentration for both, which is what papers mean by IC50.

**What Z-prime do I need?** Above 0.5 is excellent for screening; 0 to 0.5 is marginal; below 0 the controls overlap.

**Can I use column-wise (long) data from my reader software?** Yes: a table with Well, Time and Value columns is read directly.
