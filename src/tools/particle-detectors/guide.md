---
name: Particle detectors
num: 4042
shelf: science
code: T1742
section: nuclear-and-particle-physics
title: "Particle detectors: radiation length, multiple scattering, Cherenkov, calorimeter and tracker resolution online"
seoTitle: "Particle detector calculator: X0, Cherenkov, resolution"
summary: "The detector formulas of the Particle Data Group in one page: radiation length and Moliere radius, multiple scattering, Cherenkov angle and photon yield, transition radiation, shower depth and calorimeter resolution, tracker momentum resolution and time-of-flight separation."
status: live
ads: true
order: 4042
icon: target
works: offline
updated: 2026-12-08
related: [stopping-power, relativistic-kinematics, gamma-shielding, counting-statistics, spectrum-peak-fitter, physical-constants, anderson-localisation, cosmic-rays]
sources:
  - "Particle Data Group, Review of Particle Physics: Passage of particles through matter (radiation length, Highland multiple scattering, Cherenkov radiation, transition radiation, electromagnetic showers) and Particle detectors (calorimeters, tracking, time of flight). Formulas only; no PDG tables are copied."
  - "Radiation length: Tsai, Y.-S. (1974), Rev. Mod. Phys. 46, 815, with the Coulomb correction of Davies, Bethe and Maximon (1954), Phys. Rev. 93, 788. Highland, V. L. (1975), Nucl. Instrum. Methods 129, 497; Lynch and Dahl (1991), Nucl. Instrum. Methods B 58, 6."
  - "Tracker resolution: Gluckstern, R. L. (1963), Nucl. Instrum. Methods 24, 381; here the full least-squares covariance is computed and Gluckstern's closed form is shown for comparison."
  - "Checked against independent numpy implementations. The material table lists standard atomic weights and typical densities."
flow:
  - { icon: flask, label: "Particle" }
  - { icon: sliders, label: "Detector" }
  - { icon: target, label: "Numbers" }
  - { icon: chart, label: "Plot" }
---

## What it does

Designing or reading about a particle detector means running the same handful of formulas over and over: how many radiation lengths is this block, how far does a track scatter in it, at what momentum does a radiator start to glow, how well will a calorimeter or a tracker measure an energy or a momentum. This page puts the standard Particle Data Group formulas into one tool, with a live number and a plot for each: the radiation length, critical energy and Moliere radius of any material from its formula; the Highland multiple-scattering angle; the Cherenkov angle and photon yield (with a pion-kaon separation estimate); transition radiation yield; electromagnetic shower depth and a calorimeter resolution a/sqrt(E) + b + c/E; the momentum resolution of a tracker from a full least-squares fit; and time-of-flight separation. It does the quick estimates people reach for before a full Monte Carlo (it does not replace one) and is not affiliated with any experiment or package. The energy loss dE/dx and range are not repeated: use [[stopping-power]] for that, and [[relativistic-kinematics]] for momenta and masses, or [[counting-statistics]] for photon counts.

## How to use it

1. Choose the particle and its momentum, and a material or a chemical formula with its density (for example PbWO4 8.28, or Bi4Ge3O12 7.13).
2. Read the radiation length, critical energy, Moliere radius and the scattering angle through a thickness you type.
3. Open the other tabs: Cherenkov (radiator, length, photon window, efficiency), Transition radiation (foil, threshold), Calorimeter (resolution terms, shower depth), Tracker (planes, length, hit resolution, field, material) and Timing (flight path and time resolution).
4. Download the data as CSV, a plot as SVG, or the report as an image, PDF or Word file.

## What each setting does

- **Particle and momentum**: electron, muon, pion, kaon, proton, deuteron, alpha or your own mass and charge. Momentum p in GeV/c sets beta and gamma.
- **Formula and density**: element symbols with counts. The radiation length of a compound uses 1/X0 = sum of w_i / X0_i with mass fractions w_i.
- **Photon window, efficiency**: Cherenkov photons are counted over this energy range and multiplied by the efficiency.
- **Interfaces**: transition radiation foils; the sum is incoherent, an upper limit.
- **a, b, c**: the stochastic, constant and noise terms of a calorimeter, in quadrature. Photoelectrons per GeV sets a = 100% / sqrt(Y).
- **Alloy presets** (brass, stainless steel 304, aluminium 6061, lead-tin solder): choosing one shows its composition in mass per cent under the material row and fills the formula box with the same alloy as atoms (each element's mass fraction divided by its atomic mass). Z/A, effective Z, radiation length and Moliere radius then follow from the elements like any compound. The density is the ideal-mixture value 1 / sum(w_i / rho_i), computed from the pure elements; a real alloy is often a few per cent denser, so type a datasheet value into the density box if you have one. Computed values: brass (Cu 70, Zn 30 %) Z/A = 0.4571, rho = 8.32 g/cm3, X0 = 12.73 g/cm2 = 1.53 cm; stainless 304 (Fe 69.5, Cr 19, Ni 9.5, Mn 2 %) Z/A = 0.4657, rho = 7.80, X0 = 13.93 g/cm2 = 1.78 cm; aluminium 6061 (Al 97.92, Mg 1, Si 0.6, Cu 0.28, Cr 0.2 %) Z/A = 0.4819, rho = 2.69, X0 = 23.92 g/cm2 = 8.89 cm; solder (Sn 60, Pb 40 %) Z/A = 0.4110, rho = 8.52, X0 = 7.64 g/cm2 = 0.897 cm. In code: `ALLOY_PRESETS`, `ALLOY_MATERIALS`, `alloyFormula(massFractions)` and `alloyDensity(massFractions)` for your own alloy.
- **Photon-statistics floor**: under the calorimeter numbers the tool shows the smallest stochastic term your light yield allows, a_floor = sqrt(1/Y) with Y photoelectrons per GeV (4000 per GeV gives 1.58 % sqrt(GeV), which is 0.22 % at 50 GeV), and warns if the a you typed is below it (usually a unit slip between % and fraction, or per MeV and per GeV). In code it is `photonStatisticsFloor(Y_S, Y_C, chi)`. For a **dual-readout** calorimeter fill in the Cherenkov photoelectrons per GeV and chi: the energy is E = (S - chi C) / (1 - chi), so a_floor = sqrt(1/Y_S + chi^2/Y_C) / (1 - chi). Example: Y_S = 3000, Y_C = 1500 and chi = 0.4 give 3.50 % sqrt(GeV), which is 2.35 times what a single channel seeing all 4500 photoelectrons per GeV would give (1.49 %). That amplification, `dualReadoutAmplification`, is the price of correcting the electromagnetic fraction. A Monte Carlo of four million events agrees with the formula to 0.03 %.
- **Material (% of X0)** for the tracker: total multiple-scattering material shared equally by the planes.

## The method

- Radiation length: 1/X0 = 4 alpha r_e^2 N_A / A [Z^2 (L_rad - f(Z)) + Z L'_rad] with L_rad = ln(184.15 Z^(-1/3)) and L'_rad = ln(1194 Z^(-2/3)) (tabulated values for Z = 1 to 4), which agrees with the simple fit 716.4 A / (Z (Z+1) ln(287/sqrt Z)) to a few per cent.
- Critical energy Ec = 610 MeV / (Z + 1.24) (solids and liquids) or 710 / (Z + 0.92) (gases); Moliere radius R_M = 21.2 MeV X0 / Ec.
- Highland: theta0 = 13.6 MeV / (beta c p) z sqrt(x/X0) [1 + 0.038 ln(x z^2 / (X0 beta^2))], accurate to about 11% for 10^-3 < x/X0 < 100. Lateral displacement x theta0 / sqrt 3.
- Cherenkov: cos(theta) = 1/(n beta), threshold p = m / sqrt(n^2 - 1), and d2N/dx dE = (alpha/hbar c) z^2 sin^2(theta) = 370 z^2 sin^2(theta) per cm per eV.
- Transition radiation: energy per interface alpha z^2 gamma hbar omega_p / 3, photons above omega_0: (alpha z^2/pi)[(ln(gamma hbar omega_p / hbar omega_0) - 1)^2 + pi^2/12], with hbar omega_p = 28.816 eV sqrt(rho Z/A).
- Showers: t_max = ln(E/Ec) - 0.5 (electrons) or +0.5 (photons) in X0; 98% of the energy within t_max + 0.08 Z + 9.6 X0; 95% of it within 2 R_M.
- Tracker: hits at N equally spaced planes are fitted with a parabola y = a + b s + c s^2/2; the curvature c = 0.3 B / pT, and its variance comes from the full covariance of measurement errors and Highland kicks (a kink at each plane). Gluckstern's closed form for the measurement term is sigma pT / (0.3 B L^2) sqrt(720/(N+4)).
- Time of flight: dt = (L/c)(1/beta_1 - 1/beta_2).

## Worked example

PbWO4 (8.28 g/cm3): X0 = 7.389 g/cm2 = 0.892 cm, Ec = 8.76 MeV, R_M = 2.16 cm. A 1 GeV/c muon through 0.02 X0 scatters by theta0 = 1.647 mrad. A 500 MeV/c pion in water (n = 1.333) radiates at 0.6779 rad = 38.84 degrees; its threshold is 158.3 MeV/c. A tracker with 10 planes over 1 m, 100 micrometre hits, 2 T and a 10 GeV/c track measures pT to 1.176% from hit errors alone (Gluckstern's formula gives 1.196%); adding 5% of a radiation length of material gives 1.275%. These numbers equal an independent numpy calculation to eight digits. For a 50 GeV electron in the crystal ECAL example (a = 2.8%, b = 0.3%, c = 0.12 GeV) sigma/E is 0.55%.

## Limits

These are the analytic estimates of the PDG review, not a simulation. There is no hadronic shower model, no energy-loss straggling or delta rays, no track-fit with a real detector geometry, no dip angle or non-uniform field, no pile-up. The Highland formula assumes thin-to-moderate scatterers of one material; the critical energy of compounds uses a weighted mean Z and is approximate; transition radiation ignores formation-zone interference between foils. The calorimeter example terms are typical published values: for a real detector use the experiment's own numbers.

## FAQs

**Why does the multiple-scattering term not depend on pT?** The scattering angle falls as 1/p and the bending of the track falls as 1/p too, so their ratio is constant.

**Why is a pion in 5 GeV/c not a good transition-radiation source?** TR needs gamma of about 500 or more; a 5 GeV pion has gamma = 36, an electron of the same momentum about 10000.

**Is anything uploaded?** No. Everything runs in your browser and works offline once loaded.
