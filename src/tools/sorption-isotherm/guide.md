---
name: Sorption isotherm
num: 4072
shelf: science
code: T1772
section: physical-chemistry
title: "Sorption isotherm: BET surface area, pore size (BJH) and adsorption model fits online"
summary: "Paste a gas-sorption isotherm for BET area (with the Rouquerol check), t-plot, Dubinin micropore volume and BJH pore sizes, or fit Langmuir, Freundlich, Temkin and Sips to adsorption data."
seoTitle: "BET surface area and pore size calculator, free online"
seoDescription: "Free BET, t-plot, BJH and Dubinin analysis of a gas-sorption isotherm, plus Langmuir, Freundlich, Temkin and Sips fits. Data stay in your browser."
status: live
ads: false
order: 4072
icon: sliders
works: offline
updated: 2026-12-08
related: [curve-fitter, dls-analyser, nanoparticle-calculator, reaction-kinetics-fitter, electric-double-layer]
sources:
  - "BET: Brunauer, Emmett and Teller (1938), J. Am. Chem. Soc. 60, 309; consistency rules from Rouquerol et al. (2007), Stud. Surf. Sci. Catal. 160, 49, and Thommes et al. (2015), Pure Appl. Chem. 87, 1051 (IUPAC). t-plot: de Boer et al. (1966), J. Catal. 4, 319; Harkins and Jura (1944). Dubinin-Radushkevich: Dubinin (1960), Chem. Rev. 60, 235. BJH: Barrett, Joyner and Halenda (1951), J. Am. Chem. Soc. 73, 373. Liquid-phase models: Langmuir (1918), Freundlich (1906), Temkin and Pyzhev (1940), Sips (1948). Checked against numpy and scipy; example data are made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick range" }
  - { icon: chart, label: "Plots" }
  - { icon: check, label: "Read area" }
---

## What it does

This is the analysis software you would otherwise open with the instrument: it takes a nitrogen (or argon, krypton or carbon dioxide) sorption isotherm and works out the surface area and the pores. It does the everyday jobs people use Micromeritics or Belsorp reports for. The BET area comes with the Rouquerol consistency check, which picks the widest pressure range where the BET model is allowed to be used, and tells you which of the four rules each range passes. You also get a Langmuir area, a t-plot or alpha-s plot for the external area and micropore volume, the Dubinin-Radushkevich micropore volume and characteristic energy, the total pore volume, and a BJH pore size distribution from the desorption branch (or the adsorption branch if that is all you have).

A second mode is for adsorption from solution (dyes, metals, drugs on a sorbent): paste equilibrium concentration and the amount adsorbed and four models are fitted directly by non-linear least squares: Langmuir, Freundlich, Temkin and Sips, ranked by AICc with standard errors, R-squared and a plot. Everything runs in your browser and nothing is uploaded. For a curve you want to fit with your own formula use [[curve-fitter]], for particle sizes in suspension [[dls-analyser]], and for sizes and surface-to-volume of ideal particles [[nanoparticle-calculator]].

## How to use it

1. Paste two columns: relative pressure p/p0 and the amount adsorbed per gram (cm³ STP/g or mmol/g, chosen in the Amount box). List the adsorption branch from low to high pressure first, then the desorption branch from high to low. Or open a CSV or Excel file.
2. Pick the adsorbate (it sets the area one molecule covers, 0.162 nm² for nitrogen at 77 K, and the constants for the pore models).
3. Read the sentence at the top and the BET checks. If they all pass, the area is reliable. If the automatic range fails, tick "Choose the BET range myself" in Ranges and options and set it.
4. Open the plots list: isotherm, BET plot, Rouquerol plot, t-plot, Dubinin plot, pore size distribution and cumulative volume. Download any plot as SVG or PNG, the tables as CSV, or a Word, PDF or image report.

## What each setting does

- **Amount is in:** cm³ STP per gram, or mmol per gram (converted with 22414 cm³/mol).
- **Cross-section per molecule:** the area one adsorbed molecule covers. It scales the area directly; change it only if you use a different convention.
- **BET range:** by default the widest run of points that passes the Rouquerol checks (C positive, n(1 - p/p0) still rising, the monolayer pressure inside the range and within 20 % of the pressure where the isotherm reaches nm).
- **Langmuir range, t-plot thickness range, Dubinin range and beta:** the pressure or thickness windows for those fits. Beta is the affinity coefficient (0.33 for nitrogen).
- **BJH lowest p/p0:** the pressure where the stepping stops (0.35 is common; below that the Kelvin equation fails).
- **Alpha-s reference:** paste the isotherm of a non-porous solid of the same kind to replace the Harkins-Jura thickness with a measured reference.
- **Liquid-phase models:** tick which of the four to fit.

## The method

BET: the line (p/p0) / [n(1 - p/p0)] against p/p0 has slope s and intercept i, so nm = 1/(s + i), C = 1 + s/i, and the area is nm / 22414 x N_A x sigma. t-plot: the amount against the Harkins-Jura thickness t = [13.99 / (0.034 - log10 p/p0)]^0.5 in angstrom; the slope times 15.47 is the external area in m²/g (nitrogen) and the intercept, as liquid volume, is the micropore volume. Dubinin-Radushkevich: ln W = ln W0 - D ln²(p0/p), E0 = RT / (beta sqrt(D)). BJH: stepping down the desorption branch, each step empties pores of Kelvin radius 9.53 / ln(p0/p) angstrom plus the adsorbed film; the film thinning in pores already emptied is subtracted, and the volume is scaled to cylindrical pores by (r_p / (r_k + dt/2))². The liquid-phase fits minimise the squared error in qe, with standard errors from the covariance matrix and AICc = n ln(SSE/n) + 2k + 2k(k+1)/(n - k - 1).

## Worked example

The built-in isotherm is a made-up mesoporous silica: a nitrogen isotherm with a steep step at p/p0 0.6 to 0.75 and a hysteresis loop. The Rouquerol rules choose 16 points from p/p0 0.005 to 0.35: nm = 67.59 cm³ STP/g, C = 76.65 and a BET area of 294.2 m²/g (a fixed 0.05 to 0.30 range gives 296.2 m²/g, C = 63.7). The t-plot over 3.5 to 5 angstrom gives an external area of 315 m²/g and no positive intercept, so there are no micropores. The total pore volume at p/p0 0.99 is 0.880 cm³/g; the BJH desorption distribution peaks at 5.67 nm with a cumulative volume of 1.044 cm³/g and area 655 m²/g (BJH volumes run 10 to 20 % above the single-point value here, as they often do). In liquid mode, the example dye data are best fitted by Sips (AICc 6.07: qm = 152.4, Ks = 0.0368, n = 0.935) with Langmuir close behind (qm = 158.8 +/- 1.8 mg/g, KL = 0.0334 +/- 0.0011 L/mg, AICc 8.30), and Freundlich (45.96) and Temkin (38.03) fit worse. The numbers equal numpy and scipy runs of the same equations.

![Pore size distribution of the worked example: BJH dV/dD against pore diameter, peak at 5.7 nm](/guides/sorption-isotherm/pore-sizes.png)

![The nitrogen isotherm of the worked example with its adsorption and desorption branches](/guides/sorption-isotherm/isotherm.png)

## Limits

Instrument software also offers NLDFT and QSDFT pore size kernels for carbons and zeolites, HK and SF micropore methods, mercury intrusion, density functional fits for argon, isosteric heat from several temperatures, and reports with instrument corrections (free-space, thermal transpiration). This tool does none of those. BJH assumes cylindrical pores and underestimates pores below about 10 nm; BET on microporous solids (type I) gives an apparent area, not a true one. The Kelvin and thickness constants are built in for nitrogen at 77 K and approximate for argon at 87 K; BJH and the t-plot are not offered for krypton or carbon dioxide. Dubinin's mean width formula is for carbons. The checks use an independent numpy implementation of the same equations, not a run of commercial software.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**My isotherm has no desorption branch.** Then BJH uses the adsorption branch and says so. Adsorption pore sizes are usually overestimated for ink-bottle pores.

**Why does the area change a little when I move the range?** BET is a fit of a line over a pressure window, so a different window gives a different line. That is why the consistency rules exist.

**What do I do for a microporous sample?** Use the Rouquerol range (often p/p0 below 0.05), read the t-plot micropore volume and the Dubinin result, and treat the BET area as an apparent area.

**What are good Langmuir or Freundlich values?** Langmuir RL between 0 and 1 and Freundlich 1/n below 1 mean favourable adsorption. Compare models by AICc, not by R-squared alone.
