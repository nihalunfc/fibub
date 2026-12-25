---
name: Spectrum viewer
num: 3321
shelf: science
code: T1298
section: analytical-chemistry
title: "Spectrum viewer: open JCAMP-DX and CSV spectra, overlay them, convert absorbance and transmittance, pick peaks"
seoTitle: "Spectrum viewer: free online JCAMP-DX (.jdx) and CSV viewer"
summary: "Open JCAMP-DX (.jdx, .dx) files with compressed data, or CSV and TXT spectra, and overlay several in colour. IR and NMR axes run right to left on their own. Convert transmittance and absorbance, normalise, stack, zoom, label peaks by prominence, read the file's metadata and export SVG, PNG or CSV."
status: live
ads: false
order: 3321
icon: wave
works: offline
updated: 2026-12-06
related: [spectrum-peak-fitter, ir-band-finder, signal-smoother, spectral-line-identifier, nmr-processor, charge-deconvolution, mode-decomposition]
sources:
  - "JCAMP-DX format: McDonald and Wilks, JCAMP-DX: A Standard Form for Exchange of Infrared Spectra in Computer Readable Form, Applied Spectroscopy 42 (1988), and the IUPAC JCAMP-DX 4.24 documents (Lampen et al., 1994). Supported: XYDATA (X++(Y..Y)) with the ASDF compressed forms SQZ, DIF and DUP and Y checks, PEAK TABLE and XYPOINTS (XY..XY), and NTUPLES real parts."
  - "Absorbance A = 2 - log10(%T) = -log10(T). Peaks are found by prominence like scipy.signal.find_peaks; indexes and prominences matched SciPy 1.18 in tests written for this page."
  - "The parser was tested on a synthetic file written in SQZ and in DIF + DUP form, hand-worked examples of the compressed forms, and a compound LINK file. The two example spectra are made up (Lorentzian bands at typical ketone and alcohol positions) and are not measurements."
flow:
  - { icon: file, label: "Open" }
  - { icon: wave, label: "Overlay" }
  - { icon: target, label: "Peaks" }
  - { icon: download, label: "Save" }
---

## What it does

Spectrometers save data in many forms; the standard exchange format for chemistry is **JCAMP-DX** (.jdx or .dx). This page opens those files in your browser, reads the header (title, data type, units, origin) and draws the spectrum. You can open several files and **overlay** them in different colours, flip the x axis the way chemists expect (infrared in cm-1 and NMR in ppm run from high to low, right to left), switch between **absorbance** and **transmittance**, normalise, stack the curves, zoom in and label peaks.

Your files stay on your device. Once you have found your peaks, fit them with the [[spectrum-peak-fitter]], look up what an infrared band means in the [[ir-band-finder]], or clean up a noisy trace with the [[signal-smoother]].

## How to use it

1. Press **Open spectra** (or drop files on the page). JCAMP-DX, CSV, TSV and TXT work; for text files the first column is x and each other column is a spectrum. You can also paste two columns or a whole JCAMP-DX file.
2. Each loaded spectrum gets a row: tick to show it, choose its colour, rename it for the legend, and check what its y values are (the page guesses from the units). Open "File details" to see everything the header says.
3. Under **View**, choose absorbance or transmittance, normalise, add a stack offset so curves do not overlap, or type an x range (or Zoom in).
4. Tick **Label peaks** and set the smallest prominence: the figure marks each peak with its x position, and a table lists them.
5. Download the overlay as SVG or PNG (300 dpi), the plotted data as CSV, or the peak list as CSV.

## What each setting does

- **Show y as**: converts each spectrum between absorbance and transmittance (%): A = 2 - log10(%T). Spectra marked "other" are left alone.
- **Normalise**: highest peak = 1, lowest = 0 and highest = 1, or area = 1. Useful for comparing shapes of samples at different concentrations.
- **Stack offset**: shifts each next spectrum up by this share of the height (0.5 = half a spectrum), so they can be read one above another.
- **x axis direction**: automatic reverses the axis for wavenumber (1/cm), ppm and Hz data; you can force either way.
- **Smallest prominence**: how far a peak must stand above the valley that separates it from a taller peak, as a percentage of the curve's height. Higher = fewer peaks. For transmittance spectra the "peaks" are dips, handled automatically.
- Peak tables (stick spectra) in a JCAMP file are drawn as vertical lines.

## Worked example

The page starts with two made-up infrared spectra: a "ketone" with its strong C=O band at 1714 cm-1 and an "alcohol" with a broad O-H band near 3398 and a C-O band at 1050. With peak labels on and the default 5 % prominence, nine peaks are labelled: 3298, 2962, 1714, 1450 and 1170 for the ketone and 3398, 2930, 1638 and 1050 for the alcohol. Change "Show y as" to transmittance and the bands turn into dips, as in a real IR printout; the labels stay at the same x.

## FAQs

**Which JCAMP-DX forms are supported?** Data tables written as (X++(Y..Y)) in plain numbers or the compressed SQZ, DIF and DUP forms (with the Y check values), peak tables and XYPOINTS written as (XY..XY), linked files with several spectra, and the real part of NMR NTUPLES. Complex NMR time signals (FIDs) and files with data that is not a spectrum are reported as not read.

**Why are my peaks not labelled?** Lower the prominence percent, or make sure the direction (up or down) fits your data.

**Why does my IR spectrum run backwards?** It does not: infrared is conventionally drawn with high wavenumbers on the left. Choose "Left to right" if you prefer the other way.

**Can I open .spc, .jcm from other tools or Excel files?** Export as JCAMP-DX or CSV first. .jcm is read when it contains JCAMP text.

**Is my spectrum sent anywhere?** No. Reading, converting and drawing all happen in your browser.
