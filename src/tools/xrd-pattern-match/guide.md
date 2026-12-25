---
name: XRD pattern match
num: 3945
shelf: science
code: T1646
section: crystallography
title: "XRD pattern match: identify phases in a powder pattern with your own reference lists"
summary: "Match a measured powder XRD pattern against reference peak lists you supply or simulate from a CIF. Scores each reference, finds the best combination of up to three phases, estimates amounts from RIR values, and overlays the reference lines. Nothing is uploaded."
seoTitle: "XRD pattern match: free online phase identification"
status: live
ads: false
order: 3711
icon: sliders
works: offline
updated: 2026-12-08
related: [xrd-peak-calculator, cif-viewer, miller-index-calculator, rietveld-refinement, reflectometry]
sources:
  - "Bragg's law n lambda = 2 d sin(theta); wavelengths of the anode lines are the rounded values used in the XRD peak calculator."
  - "Simulated reference lines: structure factors F = sum of occupancy x f x exp(2 pi i (hx + ky + lz)) x exp(-B s^2) over the atoms in the cell, intensity |F|^2 times the Lorentz-polarisation factor (1 + cos^2 2theta) / (sin^2 theta cos theta) for an unpolarised beam, equivalent reflections added. Scattering factors: Cromer-Mann coefficients from the International Tables for Crystallography, Vol. C, Table 6.1.1.4 (Maslen, Fox and O'Keefe, 1992), neutral atoms. Simulated patterns of three example structures agreed with pymatgen's XRDCalculator to 0.001 degrees and 0.3 of 100 in relative intensity."
  - "Semi-quantitative analysis by the reference intensity ratio: weight fraction of phase a = (I_a / RIR_a) / sum (I_j / RIR_j), with I the scale of each phase's strongest line and RIR = I/Icor (Chung, J Appl Cryst 7 (1974) 519; Hubbard and Snyder, Powder Diffraction 3 (1988) 74). RIR values come from you."
  - "The scoring is fibub's own and simple; it is not the figure of merit of any commercial program. The example pattern and its RIR values are made up and are not measurements. No reference database is included."
flow:
  - { icon: file, label: "Pattern" }
  - { icon: table, label: "References" }
  - { icon: target, label: "Match" }
  - { icon: download, label: "Save" }
---

## What it does

A powder X-ray diffraction pattern is a fingerprint: each crystalline phase gives a set of peaks at fixed angles with fixed relative heights. This page compares your measured pattern with **reference peak lists that you supply** (from your own database, a paper, or a CIF you simulate here), scores each one, searches for the best combination of up to three phases, and, if you give reference intensity ratios (RIR), estimates how much of each phase is present. It draws your pattern with every chosen reference's lines on top and lists the measured peaks nothing explains. fibub ships no reference patterns, so what you match against is entirely yours. Nothing is uploaded and it works offline.

To work out a cell or crystallite size from a pattern, use the [[xrd-peak-calculator]]; to view the structure behind a CIF, use the [[cif-viewer]]; for the indices of a plane, use the [[miller-index-calculator]].

## How to use it

1. Paste or open your pattern as two columns, 2θ and intensity. Choose the X-ray wavelength.
2. Paste your reference peak lists. Start each phase with a line beginning `>` holding its name and, if you have it, `RIR 3.4`; below it put one line per peak, d (Å) or 2θ, then intensity. Or paste a CIF and press **Simulate and add** to make a list from the structure.
3. Read the best combination, the table of every reference ranked by score, and the plot. The unexplained peaks table tells you what is still missing.
4. Change the tolerance or the allowed shift if a phase is missed or a wrong one slips in. Copy the result, or download CSV files or a report.

## What each setting does

- **Wavelength**: converts d to 2θ. Use the wavelength your data was measured with; for 2θ reference lists, set the wavelength those were given for.
- **Smallest peak to use (%)**: measured peaks smaller than this share of the tallest are ignored.
- **Position tolerance (°)**: how close a measured peak must be to a reference line. Widen it for poor alignment; narrowing it reduces false matches.
- **Allow a shift up to (°)**: sample height error moves every peak by about the same angle; the best shift for each reference is found within this limit and shown.
- **Ignore reference lines below (%)**: faint reference lines are not required to be present.
- **Most phases in a combination**: the search tries every combination of the best-scoring references up to this size and only adds a phase if it clearly helps.
- **Overall B (Å²)** (CIF simulation): thermal motion lowers high-angle intensity; leave 0 if unknown.

## Worked example

Press **Use the made-up example**. It builds a pattern from three simulated structures (NaCl, ZnO and rutile TiO2) with line widths of 0.12°, a little noise, a 0.06° shift and known amounts, plus a fourth, unrelated reference. The page ranks NaCl first (score 88), then ZnO (81) and rutile (73); the unrelated reference scores 8. The best combination is the three real phases, explaining 94 % of the peak area, and with the RIR values given (4.0, 5.5 and 3.4, made up) it reports 58.4, 21.2 and 20.4 weight percent against true values of 55.9, 24.4 and 19.7, within about 3 points. The shift it finds is 0.07°, close to the 0.06° built in.

## FAQs

**How good are the amounts?** Semi-quantitative: a few points at best, and worse with preferred orientation, overlapping peaks, amorphous content or RIR values from a different source than your references. Use them to compare samples, not as certified results.

**What does the score mean?** It is 100 times the share of the reference's visible intensity that was found, times a factor for how well relative heights agree, times one for how close the positions are. It ranks references; it is not comparable with the figure of merit of other programs.

**Can I use a database export?** Yes, if its format is d or 2θ and intensity in lines. Put a `>` line before each phase. Mind the licence of the database you copy from; fibub stores nothing you paste.

**Are simulated intensities exact?** They are for an ideal powder: neutral-atom scattering factors, no preferred orientation, no anomalous scattering. For simple structures they agreed with another program to a few tenths of a percent of the strongest line.

**Why was a real phase missed?** Strong overlap with a bigger phase, a tolerance that is too tight, a wavelength mismatch, or a trace amount below the smallest peak setting.
