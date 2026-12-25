---
name: Mott-Schottky
num: 4188
shelf: science
code: T1888
section: electrochemistry-and-battery-science
title: "Mott-Schottky plot: flat-band potential and doping density from capacitance or EIS"
summary: "Turn capacitance or impedance against potential into a 1/C² plot, find the linear region, and read the flat-band potential, carrier density, n or p type and depletion width. Runs in your browser."
status: live
ads: false
order: 4188
icon: sliders
works: offline
updated: 2026-12-08
related: [impedance-fitter, cyclic-voltammetry, curve-fitter, electric-double-layer]
sources:
  - "Gelderman K, Lee L, Donne SW (2007) Flat-band potential of a semiconductor: using the Mott-Schottky equation. Journal of Chemical Education 84:685. Sze SM, Ng KK (2006) Physics of Semiconductor Devices, 3rd ed., Wiley, chapter 2 (depletion width and the Schottky relation). Slope, intercept, flat-band potential and N were checked against scipy.stats.linregress on the same data; the impedance-to-capacitance formulas against numpy complex arithmetic."
  - "Constants (CODATA 2018): e = 1.602176634e-19 C, k = 1.380649e-23 J/K, vacuum permittivity 8.8541878128e-14 F/cm. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste C-V" }
  - { icon: sliders, label: "Sample" }
  - { icon: curve, label: "1/C² line" }
  - { icon: calculator, label: "Efb and N" }
---

## What it does

When a semiconductor electrode touches an electrolyte, a depletion layer forms at its surface, and its capacitance changes with the applied potential. The Mott-Schottky plot, 1/C² against potential, is a straight line in the depletion region. Where the line meets zero tells you the flat-band potential (the band-edge position against your reference electrode), the slope tells you the density of free carriers, and the sign of the slope tells you whether the material is n-type or p-type. This tool does the analysis in your browser, for the everyday jobs people open the software of their potentiostat for: paste capacitance or raw impedance against potential, choose or auto-detect the linear region, and read the numbers with their errors.

You also get the depletion width against potential and a check across several frequencies, because a real electrode usually shows some frequency dispersion. Nothing leaves your device. To fit the whole impedance spectrum first use [[impedance-fitter]], and to look at the same electrode in a potential sweep use [[cyclic-voltammetry]].

![Mott-Schottky plot of the n-type example at three frequencies with the fitted line at 1 kHz](/guides/mott-schottky/plot.png)

*The made-up n-type example at 1, 10 and 100 kHz. The dashed line is the fit at 1 kHz; it meets zero at E0 = -0.354 V.*

**Privacy:** your data are read in the browser and never sent anywhere.

## How to use it

1. Choose Capacitance or Impedance (EIS) and paste one point per line. Capacitance: potential, capacitance and optionally the frequency. Impedance: potential, frequency, Z' and Z''.
2. Pick the capacitance unit (including per-area units), and type the electrode area, the dielectric constant of the material and the temperature.
3. Leave the automatic region on, or untick it and type the potential window yourself. Check the line on the plot.
4. Read the flat-band potential, N and type in the table. With several frequencies, check the spread.

## What each setting does

- **Electrode area**: turns a capacitance in farad into farad per cm², which the doping density needs. It is not used when the capacitance is already per area.
- **Relative permittivity**: the dielectric constant of the semiconductor. N is inversely proportional to it, so a 20% error in ε is a 20% error in N.
- **Temperature**: sets kT/e (25.7 mV at 298 K), the small correction between the intercept and the flat-band potential.
- **Automatic region**: finds the longest stretch of points that a line fits with R² above your limit. Edges of the plot (near flat band, or where surface states or a second layer take over) are left out.
- **Equivalent circuit (impedance)**: the series R-C model takes C = -1/(ωZ''). The Rs + (R in parallel with C) model removes the series resistance first and uses the admittance, which is better when the film leaks.

## The method

For an n-type semiconductor 1/C² = 2/(e ε ε0 N) (E - Efb - kT/e), with C per unit area. The straight-line fit gives slope s and intercept b; E0 = -b/s, then Efb = E0 - kT/e (n-type) or E0 + kT/e (p-type) and N = 2/(e ε ε0 |s|). The standard error of E0 uses the fit covariance. The depletion width is W = ε ε0 / C, and the model width is sqrt(2 ε ε0 (E - E0) / (e N)).

## Worked example

The n-type example has an area of 0.25 cm², ε = 80 and three frequencies. At 1 kHz the fit over 23 points gives a slope of 1.763 × 10¹² cm⁴ F⁻² V⁻¹, E0 = -0.3541 V, a flat-band potential of -0.3798 ± 0.0009 V and N = 9.998 × 10¹⁷ cm⁻³ (R² = 0.99998). An independent scipy fit of the same points gives the same values. At 10 and 100 kHz the flat band moves to -0.348 and -0.311 V and N rises to 1.12 and 1.25 × 10¹⁸ cm⁻³: that is the frequency dispersion the tool warns about.

## Limits

This is the standard single-barrier analysis. It does not model surface states, a Helmholtz layer in series, non-uniform doping, depth profiling of N(x), or Gerischer-type charge transfer; those can bend the line and shift the intercept, which is why you should check several frequencies. A rough electrode makes the real area larger than the geometric one, which makes N too large.

## FAQs

**What is a good frequency to use?** Often 1 to 10 kHz, but there is no rule: look for the range where the flat-band potential does not move.

**Is the flat-band potential against my reference electrode?** Yes. It is in whatever reference your potentials were recorded against; convert it yourself to compare.

**Why is my plot not a straight line?** Surface states, a leaky film or a series resistance bend it. Try the parallel circuit model for impedance data, or a higher frequency.

**What does a negative slope mean?** The material is p-type: N is calculated from the size of the slope.
