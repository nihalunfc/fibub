---
name: Cosmology calculator
num: 41
shelf: science
code: T41
section: galactic-and-extragalactic-astronomy
title: "Cosmology calculator: lookback time, age and distances for any redshift (Planck 2018)"
summary: "Type a redshift and get the age of the universe then, the lookback time, comoving, angular diameter and luminosity distances, kpc per arcsecond and the distance modulus, for Planck 2018, WMAP or your own cosmology, with 13 dark energy models from Einstein's Λ to DESI's evolving fits."
seoDescription: "Age, lookback time and distances for any redshift, with 13 dark energy models (ΛCDM, wCDM, CPL w0-wa, JBP, early dark energy, DESI DR2) compared side by side."
status: live
ads: true
order: 10
icon: orbit
works: offline
updated: 2026-12-13
related: [cosmic-history, sky-coordinates, telescope-calculator, uncertainty-calculator, plot-maker, gravitational-lensing, matter-power-spectrum, cosmic-recombination, sed-fitter, reionization]
sources:
  - "Distance formulas: Hogg (1999), Distance measures in cosmology."
  - "Preset parameters: Planck 2018 and WMAP 9-year published results (two numbers each), and round textbook values."
  - "Dark energy models: Turner & White (1997); Efstathiou (1999); Cooray & Huterer (1999); Chevallier & Polarski (2001) and Linder (2003); Jassal, Bagla & Padmanabhan (2005); Doran & Robbers (2006); Barboza & Alcaniz (2008). Each model's own references are shown in the tool."
  - "Measured fits: Planck Collaboration (2020), A&A 641, A6 (constant w); DESI Collaboration (2025), Phys. Rev. D 112, 083515 (CPL w0, wa best fits, two numbers each)."
flow:
  - { icon: target, label: "Redshift" }
  - { icon: sliders, label: "Cosmology" }
  - { icon: ruler, label: "Distances" }
---

## What it does

In an expanding universe, "how far away" has several answers. A galaxy's light set off long ago, the galaxy is much further away now, and the distance you need depends on whether you are turning a flux into a luminosity or an angle into a size. This calculator works them all out from one redshift: the age of the universe now and when the light left, the lookback time, the comoving, angular diameter and luminosity distances, the physical scale in kpc per arcsecond, the distance modulus, the comoving volume, the Hubble rate and the CMB temperature at that redshift. A chart shows how the distances grow with redshift.

To turn a velocity or a spectral line into a redshift first, use the [[redshift-calculator]]; to fit how fast a galaxy spins, the [[rotation-curve-fitter]]; to watch any of these universes grow from the Big Bang to its end, [[cosmic-history]].

## How to use it

1. Type the **redshift z**, for example 0.05 for a nearby galaxy cluster or 3 for a distant galaxy. Don't have a redshift? Change **Start from** to a lookback time, the age of the universe then, a comoving distance or a luminosity distance, and the calculator works out the redshift for you and shows it at the top.
2. Choose a **cosmology**. Planck 2018 is the default. WMAP 9-year and the round textbook values (H0 = 70, Ωm = 0.3) are there too, or type your own.
3. Leave **Flat universe** ticked unless you need curvature. Then ΩΛ is set so everything adds up to 1. Untick it to type ΩΛ yourself; the curvature Ωk is then 1 − Ωm − ΩΛ − Ωr.
4. Pick a **dark energy model**. The default is Einstein's cosmological constant (w = −1, ΛCDM). The list runs oldest first: constant w (1997), Efstathiou's logarithmic w (1999), linear in redshift (1999), CPL w0–wa (2001), JBP (2005), early dark energy (2006) and Barboza–Alcaniz (2008), then measured best fits from Planck 2018 and DESI's 2025 second data release. Type your own w0 and wa (or w1, or Ωe) in the boxes that appear. Each model shows who proposed it, when, why, and where to read it.
5. **Include radiation** adds photons and neutrinos (CMB at 2.7255 K, Neff = 3.046). It matters at high redshift and makes the ages match those published by Planck.
6. Pick the **distance unit** you like: Mpc, Gpc, million light years or billion light years. Every distance and the table follow it.
7. Under the chart, open **Angular size and physical size** to turn a size in kpc into an angle on the sky (or an angle in arcseconds into a size), the **table of common redshifts** (0.1 to 1100) or **Show the working** for the Hubble distance, E(z) and the formulas used. **BAO distance ratios** gives D_M/r_d, D_H/r_d and D_V/r_d at your redshift, the numbers galaxy surveys such as DESI publish.
8. Under **Compare dark energy models**, tick any models to draw them together: the equation of state w(z), the dark energy density against today, the Hubble rate H(z) as a ratio to ΛCDM (so a few per cent shows; the value itself is in the results above), and how much brighter or fainter a supernova would look than in ΛCDM (μ − μ_ΛCDM). Choose a range from z = 3 (supernovae and BAO) to z = 1100 (the CMB).
9. Download the results with all the charts as PNG, PDF or Word.

## What each number means

- **Lookback time** is how long the light has been travelling.
- **Comoving distance** is where the object is now, measured along the line of sight.
- **Angular diameter distance** turns an angle on the sky into a physical size. It reaches a maximum near z = 1.6 and then falls, so very distant galaxies look larger again.
- **Luminosity distance** turns the flux you measure into the luminosity the object gives out. The distance modulus is 5 log₁₀(D_L / 10 pc).
- **kpc per arcsecond** is the size of one arcsecond at that redshift.
- **Recession velocity** is shown as cz and as a special-relativity Doppler speed. At high redshift neither is a real velocity; use the distances instead.

## Dark energy models, oldest first

Dark energy is described by its **equation of state** w, the ratio of its pressure to its energy density. Its density then changes as ρ_DE(z)/ρ_DE0 = exp(3∫(1 + w)/(1 + z′) dz′), and that enters the expansion rate E(z) and every distance. The models kept here show how the idea has grown:

- **1917 and 1998, cosmological constant (w = −1).** Einstein's Λ, brought back when supernovae showed the expansion speeding up. Its density never changes.
- **1997, constant w.** One number tests Λ (w = −1) against a rolling field ("quintessence", w > −1) or "phantom" energy (w < −1).
- **1999, logarithmic and linear w(z).** The first attempts to let w change with time. Both grow without limit at high redshift, so they suit the late universe only.
- **2001 and 2003, CPL: w = w0 + wa(1 − a).** Finite at every redshift; the form the Dark Energy Task Force chose and DESI, DES and Euclid report.
- **2005, JBP.** w changes at intermediate redshift but returns to w0 early on, so supernovae and the CMB see the same dark energy.
- **2006, early dark energy.** A small steady fraction Ωe of dark energy even in the young universe.
- **2008, Barboza–Alcaniz.** Like CPL nearby, but finite in the far future too.
- **2018, Planck.** A constant w of −1.03 ± 0.03: Λ to within a few per cent.
- **2025, DESI DR2.** Baryon acoustic oscillations from more than 14 million galaxies and quasars, with the CMB and supernovae, prefer w0 > −1 and wa < 0 (dark energy weakening today) at 2.8σ to 4.2σ, depending on the supernova sample. A strong hint, not yet a discovery; the four published combinations are in the list so you can see how much they differ.

Measured fits come with their own H0 and Ωm; the calculator uses yours, so set those too if you want to match a paper exactly.

## Worked example

With Planck 2018 (H0 = 67.66 km/s/Mpc, Ωm = 0.3111, flat) the universe is 13.786 billion years old, matching Planck's 13.787 ± 0.020. A galaxy at z = 3 sent out its light 11.643 billion years ago, when the universe was 2.143 billion years old. It is now 6,504 Mpc away (comoving). Its angular diameter distance is 1,626 Mpc, so one arcsecond spans 7.883 kpc. Its luminosity distance is 26,015 Mpc, a distance modulus of 47.076.

## Frequently asked questions

**How are the results worked out?** By numerical integration of the Friedmann equation, following Hogg's "Distance measures in cosmology" (1999). Checks against exact formulas (matter-only, empty and flat ΛCDM universes) agree to better than 1 part in a million.

**Why do my numbers differ a little from another calculator?** Different defaults: H0, Ωm, whether radiation is included, and whether massive neutrinos are counted. Set the same values and the results agree.

**Which dark energy model should I use?** ΛCDM unless a paper says otherwise. To check a DESI or Roman-style result, pick the same model and type its w0 and wa, H0 and Ωm. The comparison charts show how large the difference is: for DESI's DR2 + CMB + DES-SN5YR fit, distances near z = 0.5 change by only a few hundredths of a magnitude at the same H0 and Ωm, which is why it takes millions of galaxies and thousands of supernovae to see it.

**Why does the early dark energy model need a flat universe?** Doran and Robbers wrote it as a fraction of the total density, which only adds up when there is no curvature.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline.
