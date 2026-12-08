---
name: Rheology analyser
num: 4071
shelf: science
code: T1771
section: polymer-chemistry
title: "Rheology analyser: flow curve models, crossover, master curve (WLF) and creep (free)"
summary: "Fit flow-curve models (power law, Bingham, Herschel-Bulkley, Casson, Cross, Carreau-Yasuda) with intervals and AIC, find the G' G'' crossover, build a time-temperature master curve with WLF, and fit creep."
status: live
ads: false
order: 4071
icon: sliders
works: offline
updated: 2026-12-08
related: [polymer-molar-mass, curve-fitter, copolymer-composition, calibration-curve]
sources:
  - "Flow models: Herschel W, Bulkley R (1926) Kolloid-Zeitschrift 39:291; Casson N (1959) in Rheology of Disperse Systems; Cross MM (1965) Journal of Colloid Science 20:417; Carreau PJ (1972) Transactions of the Society of Rheology 16:99; Yasuda K, Armstrong RC, Cohen RE (1981) Rheologica Acta 20:163. Fits were checked against scipy.optimize.curve_fit."
  - "Cox W P, Merz E H (1958) Journal of Polymer Science 28:619 (the Cox-Merz rule). Williams M L, Landel R F, Ferry J D (1955) Journal of the American Chemical Society 77:3701 (WLF). Ferry J D (1980) Viscoelastic Properties of Polymers, 3rd edition (time-temperature superposition and the Burgers model). Akaike H (1974) IEEE Transactions on Automatic Control 19:716; Hurvich CM, Tsai C-L (1989) Biometrika 76:297 (AICc)."
  - "Crossovers and the Cox-Merz ratio were checked against numpy interpolation, the Arrhenius line against its closed form, and the recovery of shift factors against the values used to generate the data. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste" }
  - { icon: curve, label: "Fit models" }
  - { icon: chart, label: "Master curve" }
  - { icon: download, label: "Save" }
---

## What it does

A rheometer gives you tables: viscosity against shear rate, moduli against frequency, strain against time. This tool does the basic analysis people open TRIOS or RheoCompass for, in your browser. It has four parts. **Flow curve**: fit Newtonian, power-law, Bingham, Herschel-Bulkley, Casson, Cross and Carreau-Yasuda models, with 95% intervals on every parameter and a ranking by AICc so you can see which model the data support. **Oscillation**: find the crossover of G' and G'', tan delta and the complex viscosity, fit a Maxwell mode and check the Cox-Merz rule against a flow curve. **Time-temperature**: shift frequency sweeps taken at several temperatures into one master curve, with the shift factors fitted by the WLF and Arrhenius equations. **Creep**: fit Maxwell, Kelvin-Voigt and Burgers models to compliance and read the zero-shear viscosity.

Plots use log axes and everything downloads as CSV or PNG. Your data stay in the browser and nothing is uploaded. To get molar masses from the same samples use [[polymer-molar-mass]], to fit any other curve use [[curve-fitter]], and for the composition of a copolymer use [[copolymer-composition]].

![Flow curve of a shear-thinning solution with Carreau-Yasuda, Cross and power-law fits](/guides/rheology-analyser/flow-curve.png)

*The example flow curve: a Newtonian plateau at low shear rate and shear thinning above 1 per second. Carreau-Yasuda follows it; the power law cannot.*

**Privacy:** your measurements stay on your device. Nothing is uploaded or stored.

## How to use it

1. Choose the kind of measurement at the top.
2. Paste the columns or open a CSV or Excel file. Header rows are skipped. Press "Use the example" to see how it looks.
3. Read the result line and table. In the flow curve the first row is the best model by AICc; the plot shows the top fits.
4. For oscillation add an optional flow curve to test Cox-Merz. For time-temperature data pick the reference temperature.
5. Save the tables as CSV, the plots as PNG, or copy the numbers.

## What each setting does

- **Second column is viscosity or stress** (flow): stress is turned into viscosity as stress divided by shear rate.
- **With a high-rate viscosity**: adds the infinite-shear viscosity to the Cross and Carreau-Yasuda models. Leave it off unless the data show a second plateau, otherwise the extra parameter is undetermined.
- **Show fits**: how many models are drawn.
- **Frequency in rad/s or Hz**: Hz values are multiplied by 2 pi.
- **Reference temperature**: the temperature at which the master curve is built; its shift factor is 1.
- **Shift moduli vertically**: also scales G' and G'' by a factor b_T, to allow for density changes.
- **Applied stress** (creep): turns strain into compliance J = strain / stress.

## The method

Flow models are fitted to log10 viscosity so that every decade counts equally. Each parameter is fitted as its logarithm, which keeps it positive, and its error is converted back by the delta method; intervals use the t distribution with n minus k degrees of freedom. The score AIC = n ln(RSS / n) + 2k, with the small-sample correction AICc, rewards fit and penalises parameters; Akaike weights show the relative support. Crossovers use straight-line interpolation of log G' and log G''. The complex viscosity is the square root of G' squared plus G'' squared, divided by the angular frequency, and the Cox-Merz ratio is that value divided by the steady-shear viscosity at the same number. For superposition each curve is slid along log frequency (a golden-section search on the squared difference of log G' and log G'' against the master built so far, starting at the reference and moving outward). WLF is log a_T = -C1 (T - Tref) / (C2 + T - Tref); Arrhenius is ln a_T = (Ea / R)(1/T - 1/Tref).

## Worked example

The example flow curve has 25 points between 0.01 and 1000 per second, made with a Carreau-Yasuda model (eta0 = 12, lambda = 1.8, a = 1.6, n = 0.35) and 3% scatter. The fit returns eta0 = 12.03, lambda = 1.757, a = 1.478, n = 0.3499, and AICc ranks it far ahead of the Cross model (eta0 = 13.8) and the power law. The oscillation example is a Maxwell liquid (G = 8000 Pa, lambda = 0.5 s): the crossover is at 2.026 rad/s with G = 4053 Pa and the Maxwell fit gives G = 8165 Pa and lambda = 0.49 s. The temperature example has sweeps at 130, 140, 150, 160 and 170 degrees C; with 150 as reference the shift factors are log a_T = 2.00, 0.89, 0, -0.73 and -1.33, which give WLF constants C1 = 8.0 and C2 = 100 K, the values used to make the data. The Arrhenius line fits worse (R squared 0.98, Ea about 285 kJ/mol), as expected above the glass transition. The creep example (10 Pa) recovers a Burgers body: J0 = 2.0e-4 per Pa, retardation time 40 s and eta0 = 4.0e5 Pa s.

![Master curve of the example: moduli measured at five temperatures shifted onto one curve at 150 degrees C](/guides/rheology-analyser/master-curve.png)

## Limits

TRIOS and RheoCompass control the instrument, handle many file formats, run transient tests, stress ramps and thixotropy loops, and fit discrete or continuous relaxation spectra; this tool starts from a table. Flow models are fitted in viscosity, not in stress, so very noisy low-rate data weigh as much as the rest. Only one Maxwell mode is fitted. Shift factors are found by a numerical overlap, not by hand, so curves without overlap cannot be shifted. Yield-stress models describe the apparent yield stress of the flow curve, not a measured static yield.

## FAQs

**Which model should I choose?** Look at the ranking and the plot: models within about 2 AICc of the best are about equally good, and a model with a huge interval on a parameter is too complex for the data. Use physical reasoning too.

**Why does the Herschel-Bulkley yield stress come out as zero?** The data show no low-rate upturn in viscosity, so a yield stress is not needed. The power law is then the simpler description.

**Does the Cox-Merz rule always hold?** For many polymer melts and solutions, yes, within about 20%. Structured fluids, gels and suspensions often break it, and that is informative.

**Which temperature unit?** Either. WLF uses the temperatures you give; Arrhenius converts degrees C to kelvin.
