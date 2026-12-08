---
name: Rietveld refinement
num: 4186
shelf: science
code: T1886
section: crystallography
title: "Rietveld refinement online: powder pattern fit, lattice parameters and phase fractions"
summary: "Refine a powder diffraction pattern against your structures: scale, zero shift, lattice, background, peak shape and B, with Rwp, GoF, a difference plot and phase fractions. Runs in your browser."
status: live
ads: false
order: 4186
icon: sliders
works: offline
updated: 2026-12-08
related: [powder-pattern, xrd-pattern-match, xrd-peak-calculator, curve-fitter]
sources:
  - "Rietveld HM (1969) A profile refinement method for nuclear and magnetic structures. Journal of Applied Crystallography 2:65. Young RA, ed. (1993) The Rietveld Method, Oxford University Press (R factors, Caglioti and pseudo-Voigt profiles). Hill RJ, Howard CJ (1987) Quantitative phase analysis from neutron powder diffraction data using the Rietveld method. Journal of Applied Crystallography 20:467."
  - "Le Bail A, Duroy H, Fourquet JL (1988) Ab-initio structure determination of LiSbWO6 by X-ray powder diffraction. Materials Research Bulletin 23:447. Caglioti G, Paoletti A, Ricci FP (1958) Nuclear Instruments 3:223. Bérar JF, Lelann P (1991) E.s.d.'s and estimated probable error obtained in Rietveld refinements with local correlations. Journal of Applied Crystallography 24:1. Line positions, multiplicities and relative intensities were checked against pymatgen's XRD calculator (positions exact, intensities within 3 %, because of different form-factor tables); R factors against numpy. Drawings are fibub's own."
flow:
  - { icon: table, label: "Pattern" }
  - { icon: sliders, label: "Structures" }
  - { icon: curve, label: "Refine" }
  - { icon: check, label: "Check fit" }
---

## What it does

A powder diffraction pattern is a sum of lines, one for each set of lattice planes of each crystalline phase, sitting on a background. Rietveld refinement fits the whole pattern at once: from your structure it calculates where every line falls and how strong it is, and adjusts the lattice, the zero error of the instrument, the background, the peak widths and the amount of each phase until the calculated pattern matches the measured one. This tool does that in your browser, for the everyday jobs people open GSAS-II or FullProf for: paste a pattern, add one or more phases (from a CIF, a preset or typed atoms), press refine, and read the fit statistics, the refined lattice parameters with errors and the weight fraction of each phase.

It is a limited Rietveld: atom positions and occupancies are held at the values you give, and the tool does not solve crystal structures, refine anisotropic displacement, texture or microstrain models, or run a global search. It also has a Le Bail mode, where line intensities are free so only the lattice and profile matter, which is the right way to test a cell and a peak shape before trusting a structure. Your data never leave your device. To simulate a pattern first use [[powder-pattern]], and to identify the phases in an unknown pattern first use [[xrd-pattern-match]].

![Observed, calculated and difference pattern of the made-up silicon and corundum mixture after refinement](/guides/rietveld-refinement/fit.png)

*The made-up example, refined: black dots are the data, the orange line the fit, the blue line the difference (flat, so the model explains the data), and the triangles mark the line positions of each phase.*

**Privacy:** your pattern and structures are read in the browser and never sent anywhere.

## How to use it

1. Paste the pattern (2θ and counts, optionally a third column of standard deviations) or open a CSV file. Choose the radiation: Cu, Co, Cr, Fe, Mo, Ag Kα1 and Kα2 are included, or type a synchrotron wavelength.
2. Add a card for each phase: pick a preset, open a CIF, or type the cell, the space group and the atoms. Counts of 1 for occupancy and your B values are used as given.
3. Press "Refine step by step". Scale and background go first, then zero shift and lattice, then the width, then U, V and shape, then B. Watch Rwp fall.
4. Read the fit: Rwp, Rp, Rexp and goodness of fit, the plot with its difference curve, the refined parameters and, for several phases, the weight fractions.
5. If the fit is not good, try Le Bail mode: if Le Bail fits well but Rietveld does not, the problem is the structure model, not the cell or the peak shape.

## What each setting does

- **Background terms**: the number of Chebyshev polynomial coefficients of the background. More terms follow a wavier background but can start to fit broad peaks.
- **Zero shift**: a constant shift of 2θ, caused by instrument alignment or the sample height.
- **Lattice**: the free cell parameters allowed by the crystal system (one for cubic, a and c for hexagonal and tetragonal, and so on).
- **U, V, W**: the Caglioti peak width, H² = U tan²θ + V tanθ + W. W is refined first because it sets the width at low angle.
- **Shape η**: how Lorentzian the peaks are (pseudo-Voigt: η of a Lorentzian plus 1 - η of a Gaussian).
- **Isotropic B**: one shift of the Debye-Waller factor for all atoms of a phase.
- **Method**: in Rietveld mode the structure fixes each line's intensity; in Le Bail mode the intensity of each reflection is free.

## The method

The calculated intensity is y(2θ) = background + sum over phases of S m |F|² Lp × profile, summed over reflections and over the Kα1 and Kα2 wavelengths. F is the structure factor per unit cell with Cromer-Mann form factors and the Debye-Waller factor exp(-B s²), m the multiplicity, Lp the Lorentz-polarisation factor, S the scale. Levenberg-Marquardt minimises sum w (yobs - ycalc)² with w = 1/yobs (or 1/σ²). Rwp = sqrt(sum w d² / sum w yobs²), Rexp = sqrt((N - P) / sum w yobs²) and χ² = (Rwp / Rexp)². Weight fractions use the Hill and Howard relation W = S (ZM) V / sum. Errors are the covariance matrix scaled by the goodness of fit.

## Worked example

The example is a made-up mixture of silicon and corundum (Cu Kα1 + Kα2, 20 to 90°, Poisson noise, true values known). After the five steps the fit has Rwp = 5.39 %, Rp = 3.69 %, Rexp = 5.40 % and a goodness of fit of 0.998. The refined silicon cell is a = 5.43122(2) Å (true 5.4312), the corundum cell a = 4.76001(2) and c = 12.9951(1) Å (true 4.7600 and 12.995), the zero shift 0.0402° (true 0.04), W = 0.00394 (true 0.004) and the silicon fraction 40.0 wt % (the true value from the scales is 39.7 wt %). The same pattern in Le Bail mode gives Rwp 5.43 %.

## Limits

GSAS-II and FullProf also refine atomic positions, occupancies, anisotropic B, preferred orientation, microstrain and size broadening, magnetic structures, neutron and time-of-flight data, and many more space groups, and they use restraints and constraints. Here only the 22 space groups in the list or the operators in your CIF are available, preferred orientation is off and not offered, and the Kα2 intensity ratio is fixed at 0.5. Errors are lower bounds, as for any Rietveld program, because neighbouring points are correlated.

## FAQs

**What is a good Rwp?** Below about 10 % for laboratory data with a good model; what matters more is that Rwp is near Rexp (goodness of fit close to 1) and the difference curve is flat.

**Why does my refinement diverge?** Refine fewer parameters at a time. The step-by-step button is arranged to avoid this. A wrong space group, atoms or a very different cell will also stop it.

**Can I use a pattern with a zero-point offset I know?** Yes: the zero shift is a refined parameter, so you can leave it as it is.

**Does it handle neutron data?** No: the scattering factors are for X-rays.
