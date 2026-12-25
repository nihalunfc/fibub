---
name: NMR processor
num: 3943
shelf: science
code: T1644
section: analytical-chemistry
title: "NMR processor: process a 1D FID in your browser, with phasing, baseline, peaks and integrals"
summary: "Open a 1D NMR FID (JCAMP-DX, two-column text or a Bruker fid and acqus), apply line broadening and zero filling, Fourier transform, phase it by hand or automatically, correct the baseline, set the reference, pick peaks and integrate. Export CSV, SVG, PNG, PDF or Word."
seoTitle: "NMR processor: free online FID processing and phasing"
status: live
ads: false
order: 3709
icon: sliders
works: offline
updated: 2026-12-08
related: [spectrum-viewer, nmr-impurity-checker, signal-smoother, fft-workbench, nmr-shift-predictor]
sources:
  - "Fourier transform with the first point halved, exponential window exp(-pi LB t) and Gaussian window whose line is GW Hz wide: standard NMR processing. The transform, window and phase were checked against NumPy 2.x (numpy.fft) on a test FID."
  - "Automatic phasing (ACME): Chen L, Weng Z, Goh L, Garland M. An efficient algorithm for automatic phase correction of NMR spectra based on entropy minimization. J Magn Reson 158 (2002) 164-168."
  - "Bruker fid layout (32-bit integers, or doubles when DTYPA is 2, real and imaginary interleaved) and the group delay GRPDLY from the acqus file; JCAMP-DX NTUPLES read as in the Spectrum viewer (McDonald and Wilks 1988; IUPAC JCAMP-DX 4.24). Not tested on files from a real spectrometer: check a first spectrum against your own software."
  - "The example FID is made up (ethyl-acetate-like quartet, singlet and triplet at 400 MHz) and is not a measurement."
flow:
  - { icon: file, label: "Open FID" }
  - { icon: sliders, label: "Phase" }
  - { icon: target, label: "Peaks" }
  - { icon: download, label: "Save" }
---

## What it does

An NMR spectrometer records a **free induction decay (FID)**: a signal in time that rings down as the nuclei relax. This page turns that FID into a spectrum in your browser: it applies a window (line broadening), pads it with zeros, runs a **Fourier transform**, lets you **phase** the result, subtracts a **baseline**, shifts the axis so a known peak sits at its right ppm, picks peaks and integrates regions. The ppm axis runs from high to low, left to right, as chemists read it. It is meant for the everyday steps you would do in MestReNova or TopSpin for a one-dimensional spectrum; it does not do 2D, multiplet analysis or prediction.

It opens a JCAMP-DX FID (real and imaginary data tables), a text or CSV file with two columns (real, imaginary) or three (time, real, imaginary), or a Bruker **fid** with its **acqus** file. Your data never leaves the device and the page works offline once loaded. For a spectrum that is already processed, use the [[spectrum-viewer]]; to check unknown peaks against common solvent and impurity signals, use the [[nmr-impurity-checker]].

## How to use it

1. Press **Use the example FID** to see how it works, or open your own file. For a Bruker experiment, choose the `fid` and `acqus` files together.
2. Check the **spectrometer frequency** (MHz), **sweep width** (Hz) and **centre of the spectrum** (ppm). Files from a spectrometer fill these in; for text files you type them.
3. The page phases automatically when a file opens. If a peak still has a dip on one side, move the zero-order slider, then the first-order slider, or press an automatic button again.
4. Pick a baseline order, set the **reference** (for example the residual CHCl3 peak to 7.26 ppm), and zoom with the from and to boxes.
5. Press **Find regions automatically** for integrals, or add regions by hand. Tell it which region is how many hydrogens.
6. Copy the peaks and integrals, or download the spectrum and peaks as CSV, the plot as SVG, or a report as an image, PDF or Word file.

## What each setting does

- **Exponential line broadening (Hz)**: multiplies the FID by a decaying curve. It smooths noise but widens every line by that many Hz. Typical for proton: 0.1 to 1 Hz.
- **Gaussian width (Hz)**: adds a Gaussian window whose line is that wide. With a negative line broadening, it sharpens lines (resolution enhancement).
- **Zero filling**: doubles, quadruples or octuples the number of points. Peaks look smoother and peak positions are more precise; resolution is not improved.
- **Zero and first order phase**: the two numbers that turn the real and imaginary parts so every line is a positive peak. First order grows across the spectrum around the **pivot**, which keeps the pivot peak fixed.
- **Automatic phase (ACME)**: minimises the entropy of the spectrum's slope and penalises negative values, scoring only points near signals so noise does not decide. **Least negative area** suits clean spectra with sharp lines.
- **Mirror the frequency axis**: reverses the sign of the imaginary part. Many Bruker data sets need it, which is why it is ticked for Bruker files. If your peaks come out in the wrong order, tick or untick it.
- **Digital filter delay**: Bruker files start with a few points of filter response. The delay in the acqus file is applied as first-order phase, the way TopSpin does.
- **Baseline correction**: a polynomial fitted only to points that are not peaks.
- **Reference**: moves the whole axis so the chosen peak sits at the ppm you give.
- **Label peaks above (%)**: the smallest peak, as a share of the tallest, that is listed.

## Worked example

The example FID is made up: 8,192 points at 400 MHz with a sweep width of 6,000 Hz, a quartet at 4.12 ppm, a singlet at 2.05 and a triplet at 1.26 (J = 7.1 Hz), built with areas 2 : 3 : 3 and a deliberate 35 degree phase error. With 0.3 Hz line broadening and zero filling by 2, automatic phasing finds about -32 degrees, close to the -35 that undoes the error; the page then lists eight peaks (four for the quartet, one singlet, three for the triplet) at 4.093, 4.111, 4.129 and 4.147 ppm, 2.050 ppm, and 1.242, 1.260 and 1.278 ppm. "Find regions automatically" gives three regions, and setting the singlet to 3 hydrogens gives the relative integrals 3.00 : 3.00 : 2.02 for triplet, singlet and quartet, the 3 : 3 : 2 pattern of an ethyl group and a methyl.

## FAQs

**Why do my peaks have a dip beside them?** The phase is off. Adjust zero order first with the pivot on the tallest peak, then first order for peaks far from it.

**My Bruker spectrum is mirrored.** Tick or untick "Mirror the frequency axis". Spectrometers differ in which direction frequency counts.

**Are the integrals reliable?** They are areas under the phased, baseline-corrected spectrum, good to a few percent for well-separated peaks. Overlapping peaks, a bad baseline or too short a relaxation delay in the experiment will bias them.

**Which file types work?** JCAMP-DX FIDs, two or three column text, and Bruker fid with acqus. Bruker data was read as the file format describes; it was not tested on real spectrometer files, so compare your first spectrum with your own software. Varian and JEOL files are not supported.

**Is anything uploaded?** No. All processing happens in your browser.
