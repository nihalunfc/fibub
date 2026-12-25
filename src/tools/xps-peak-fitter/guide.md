---
name: XPS peak fitter
num: 4070
shelf: science
code: T1770
section: nanoscience
title: "XPS peak fitter: Shirley background, doublets, charge correction and atomic percent (free)"
summary: "Open an XPS spectrum, remove a Shirley, Tougaard or linear background, fit GL, SGL or asymmetric peaks with constrained doublets, correct charging and get atomic percent. Runs in your browser."
status: live
ads: false
order: 4070
icon: sliders
works: offline
updated: 2026-12-08
related: [spectrum-peak-fitter, tauc-plot, signal-smoother, curve-fitter]
sources:
  - "Shirley DA (1972) High-resolution X-ray photoemission spectrum of the valence bands of gold. Physical Review B 5:4709 (iterative background; checked against an independent numpy iteration). Tougaard S (1989) Surface Science 216:343 (three-parameter universal cross-section; checked against numpy)."
  - "Doniach S, Sunjic M (1970) Many-electron singularity in X-ray photoemission and X-ray line spectra from metals. Journal of Physics C 3:285 (asymmetric line, convolved here with a Gaussian and checked against scipy.signal.fftconvolve). GL(m) and SGL(m) are the product and sum Gaussian-Lorentzian forms used by CasaXPS and checked against their closed forms."
  - "Least squares uses Levenberg-Marquardt and its parameter errors match scipy.optimize.curve_fit. The adventitious carbon C 1s reference of 284.8 eV is a common convention, not a law: report which reference you used. Drawings are fibub's own."
flow:
  - { icon: table, label: "Open" }
  - { icon: sliders, label: "Background" }
  - { icon: curve, label: "Fit peaks" }
  - { icon: calculator, label: "Atomic %" }
---

## What it does

X-ray photoelectron spectroscopy (XPS) tells you which elements are at the surface of a sample and in which chemical state. The raw spectrum is a set of peaks on a stepped background, so the everyday job is to subtract the background, split the peaks into chemically meaningful components and compare their areas. This tool does that in your browser, for the jobs people open CasaXPS for: open or paste one or several regions, choose a Shirley, Tougaard or linear background, fit GL, SGL or asymmetric peaks, constrain spin-orbit doublets, correct for charging and turn areas into atomic percent.

You see the data, the background, every component and the fit envelope with the residual underneath, plus a table of position, width, height and area with standard errors. Everything runs on your device: nothing is uploaded or stored. To fit peaks in other kinds of spectra use [[spectrum-peak-fitter]], to get a band gap from an absorption edge use [[tauc-plot]], and to clean up noise first use [[signal-smoother]].

![C 1s region of the example: three fitted components (C-C, C-O, O-C=O) over a Shirley background, with residuals below](/guides/xps-peak-fitter/c1s-fit.png)

*The made-up example C 1s region: three GL components over a Shirley background. Residuals are noise only (reduced chi-square 1.02).*

**Privacy:** your spectra stay in the browser. Nothing is uploaded.

## How to use it

1. Paste two columns (binding energy, intensity), or open a CSV or Excel file. For several regions, put a line of text above each block (for example C 1s) and a blank line between blocks. Or press "Use the made-up example".
2. Pick a region tab, set the fitting range and the background. The ends are averaged over a few points to be less noisy.
3. Press Find peaks, or add peaks by hand. For spin-orbit pairs press Add doublet and set the splitting.
4. Tick "fix" next to anything you want to hold (for example the width of related peaks), then press Fit this region (or Fit all regions).
5. If the sample charges, fit the adventitious C-C peak, then Align it to 284.8 eV: all regions and peaks move together.
6. Type the sensitivity factor for each region in step 5 to get atomic percent. Save the components, the curves, the plot or the percentages.

## What each setting does

- **Background**: Shirley follows the peak area (step-like); Tougaard uses the universal energy-loss cross-section with C and D you can edit and a scale chosen to meet the data at the high-energy end; Linear joins the two ends.
- **Points averaged at each end**: how many points set the start and end of the background.
- **Fit weights**: counts weighting (1 / intensity) is right for counting data; equal weights suit data that are already smoothed or normalised.
- **Shape**: GL(m) is a product of a Gaussian and a Lorentzian (m is the per cent Lorentzian), SGL(m) is their sum, DS is a Doniach-Sunjic asymmetric line for metals with a Gaussian broadening.
- **Doublet**: the partner peak sits the splitting above the main one, with area ratio 2:1 (p), 3:2 (d) or 4:3 (f) by default and the same width and shape. You set the values for your element.
- **Charge shift**: added to every energy, so that the chosen peak lands on the reference.

## The method

The fit subtracts the background first, then minimises the weighted squared difference between data and the sum of the components with Levenberg-Marquardt. Parameter errors come from the covariance matrix scaled by the reduced chi-square, as in scipy and CasaXPS-style reports. Component areas are integrated numerically over the fitted range. Atomic percent is (area / RSF) divided by the sum of that quantity over regions.

## Worked example

The example has three made-up regions with count noise. The C 1s fit gives C-C at 284.80 eV (FWHM 1.24 eV, area 11,689, 64.5%), C-O at 286.40 eV (24.4%) and O-C=O at 288.80 eV (11.1%). The Si 2p region has two doublets with a 0.61 eV splitting and a 2:1 area ratio, one for Si and one for the oxide near 103.3 eV. With the illustration values 1.00 (C 1s), 2.93 (O 1s) and 0.817 (Si 2p) the atomic percent comes out as 51.5% C, 20.6% O and 27.9% Si. A three-peak fit of the same data gives the same parameters and errors as scipy.optimize.curve_fit.

## Limits

CasaXPS also reads instrument file formats (VAMAS and others), does depth profiling, imaging, survey-scan quantification with transmission functions and line shapes such as LA(a, b, n) built from tables. This tool reads text columns and offers the common shapes. The background is computed from the data (not iterated together with the peaks). Fits of heavily overlapping peaks are not unique: fix widths and positions where chemistry says so. The sensitivity factors are yours to enter; the ones in the example are for illustration only.

## FAQs

**What reference should I use for charging?** Many labs set adventitious C-C to 284.8 eV (some use 285.0). Whatever you use, say so when you report binding energies.

**How do I choose between Shirley and Tougaard?** Shirley for most single core levels, Tougaard for wide windows or structured backgrounds.

**Why is the doublet partner not fitted separately?** Its position, area and width are tied to the main peak, which is what makes doublet fits stable.

**Do I need Poisson weights?** For raw counts, yes. If you normalised or smoothed the data, use equal weights, and the standard errors then describe the scatter of the residuals.
