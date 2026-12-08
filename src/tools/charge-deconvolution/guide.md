---
name: Charge deconvolution
num: 3723
shelf: science
code: T1593
section: analytical-chemistry
title: "Charge deconvolution: find charge states and the neutral mass from an electrospray mass spectrum"
summary: "Paste an electrospray peak list or profile and get the charge-state series, the neutral mass of each protein with its error in ppm, a zero-charge mass spectrum, and the charge of resolved isotope envelopes read from their spacing."
seoTitle: "Charge deconvolution: free ESI neutral mass calculator"
status: live
ads: false
order: 3710
icon: sliders
works: offline
updated: 2026-12-08
related: [isotope-pattern-calculator, peptide-mass-calculator, spectrum-viewer]
sources:
  - "Pairwise charge method (Mann, Meng and Fenn, Anal Chem 61 (1989) 1702): for adjacent charge states, z = (m2 - H) / (m2 - m1), with m2 the higher m/z. Neutral mass M = z (m/z - H); the proton mass 1.007276 u is the CODATA value (1.007276466 u)."
  - "Isotope spacing in m/z is about 1.00235 / z for peptides and proteins (the average over C, H, N, O and S isotopes; Senko, Beu and McLafferty, J Am Soc Mass Spectrom 6 (1995) 229) and 1.003355 / z for 13C alone."
  - "The spectra on this page are made up: a protein of mass 16951.49 u with charges 10 to 25, a second of 12359.00 u, and isotope envelopes at z = 5, 7 and 8, with a random 15 ppm error in each m/z."
flow:
  - { icon: file, label: "Paste peaks" }
  - { icon: search, label: "Find z" }
  - { icon: calculator, label: "Mass" }
  - { icon: download, label: "Save" }
---

## What it does

In electrospray mass spectrometry a protein picks up many protons, so one molecule shows up as a row of peaks, one for each **charge state** z. The m/z of each peak is M/z + 1.007276, where M is the neutral mass. This page takes your peaks (or a whole profile), finds the rows, tells you each charge and the **neutral mass** with its error in ppm, and draws a **zero-charge spectrum** where each molecule is a single peak. It works for a single protein, for mixtures with overlapping series, and for negative mode. When the isotope peaks are resolved, it also reads the charge straight from their spacing. Nothing is uploaded and it works offline.

The mass of a protein you expect can be checked with the [[peptide-mass-calculator]] and the isotope shape of a smaller molecule with the [[isotope-pattern-calculator]]; to look at the raw trace first, use the [[spectrum-viewer]].

## How to use it

1. Paste two columns, m/z and intensity, or open a CSV or text file. A profile (over 400 points) is turned into peaks first. Press an example button to see what it does.
2. Pick the ion type, the range of charges to try and a tolerance in ppm that matches your instrument.
3. Read the result: the neutral mass of the best series, how many charge states it has, and the scatter between them. If you know the answer, type it in "Expected mass" to see the error in ppm.
4. Look at the table of charge states, the labelled spectrum and the zero-charge spectrum. Download the charge states or the zero-charge spectrum as CSV, or a report as an image, PDF or Word file.

## What each setting does

- **Ion type and mass added per charge**: 1.007276 u for protons in positive mode, minus that for negative mode, 22.989218 u when every charge is a sodium ion. Type your own for other adducts.
- **Lowest and highest charge**: the charges that are tried. A narrower range is faster and gives fewer false series.
- **Tolerance (ppm)**: how far a peak may sit from the m/z expected for a charge state. About 20 for high-resolution instruments, 100 for a time-of-flight, 300 or more for a quadrupole or an ion trap.
- **Fewest peaks in a series**: a series with fewer charge states than this is dropped.
- **Ignore peaks below (%)**: noise cut-off as a share of the tallest peak.
- **Resolving power (zero-charge spectrum)**: how wide each peak is drawn: peak width is m/z divided by this number.

## Worked example

The protein example is made up: a neutral mass of 16951.49 u, charges 10 to 25, each m/z shifted at random by up to 15 ppm. At z = 17 the m/z is 998.1537 and at z = 10 it is 1696.1563. Take the adjacent peaks at z = 17 (998.1537) and z = 16 (1060.4754): (1060.4754 - 1.007276) / (1060.4754 - 998.1537) = 17.0, and the mass is 17 x (998.1537 - 1.007276) = 16951.49 u. With all 16 charge states the page reports 16,951.496 u with a scatter of 9.8 ppm, about 0.3 ppm from the true value, and its zero-charge spectrum has one peak there. The mixed example holds a second series at 12359.00 u; both are found, 12,359.027 and 16,951.447 u.

## FAQs

**Why is the scatter in ppm useful?** If every charge state gives nearly the same mass, the charge assignment is right. A wrong z gives masses that differ by a whole protein mass divided by z, thousands of ppm.

**The page found nothing.** Widen the tolerance, lower the peak threshold or the fewest peaks, check the ion type, and make sure the first column is m/z. Spectra with only two or three charge states are hard to tell from noise.

**There are extra peaks in the zero-charge spectrum.** Sums can show harmonics at half or double the true mass. The table says whether each mass matches a series found from the peaks, which is the safer evidence.

**Can it find the monoisotopic mass?** No. The mass of a series is the centre of the isotope distribution. For resolved isotopes the envelope table also gives the mass of the lowest peak seen.

**Does it handle glycoforms or adducts?** Each series is a separate mass; peaks from sodium or potassium adducts show up as extra series or are left unmatched.
