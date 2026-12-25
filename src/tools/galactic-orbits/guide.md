---
name: Galactic orbits
num: 3959
shelf: science
code: T1660
section: galactic-and-extragalactic-astronomy
title: "Galactic orbits: integrate a star's orbit in a Milky Way potential, with rotation curve and actions"
seoTitle: "Galactic orbit integrator: Milky Way star orbits online"
summary: "Follow a star through a Milky-Way-like galaxy (bulge, disc and dark-matter halo) and get its pericentre, apocentre, height above the plane, eccentricity, epicycle frequencies and actions. Start from galactic position and velocity or straight from sky coordinates, distance and proper motion, and see the rotation curve of the model."
status: live
ads: true
order: 3959
icon: orbit
works: offline
updated: 2026-12-08
related: [kepler-orbits, nbody-simulator, rotation-curve-fitter, ode-solver, orbit-elements]
sources:
  - "gala MilkyWayPotential: Price-Whelan, A. M. (2017), JOSS 2, 388 (parameters as in gala 1.x, version 1 of the model; checked against gala 1.13). Moving LMC with reflex motion as a Hernquist (1990, ApJ 356, 359) or Plummer (1911) sphere."
  - "Potentials: Miyamoto, M. and Nagai, R. (1975), PASJ 27, 533 (disc); Navarro, J. F., Frenk, C. S. and White, S. D. M. (1996), ApJ 462, 563 (halo); the 'MWPotential2014' recipe (power-law bulge with cutoff, Miyamoto-Nagai disc, NFW halo with 5 %, 60 % and 35 % of the circular speed squared at the Sun) from Bovy, J. (2015), ApJS 216, 29, rebuilt here from the formulas."
  - "Epicycle theory and orbit types: Binney, J. and Tremaine, S. (2008), Galactic Dynamics, 2nd ed., Princeton University Press, section 3.2. Adiabatic action approximation: Binney, J. (2010), MNRAS 401, 2318."
  - "Integration: Dormand, J. R. and Prince, P. J. (1980), J. Comput. Appl. Math. 6, 19. Checked by fibub against SciPy's DOP853 integrator and numerical quadrature of the bulge density. Example stars are made up."
flow:
  - { icon: orbit, label: "Galaxy" }
  - { icon: target, label: "Star" }
  - { icon: curve, label: "Orbit" }
  - { icon: chart, label: "Actions" }
---

## What it does

A star in the Galaxy does not circle the centre in a neat ellipse. The pull comes from a bulge, a flattened disc and a huge dark-matter halo, so the star drifts in and out of its average radius (**epicycles**), bobs up and down through the disc, and its path fills a rosette. This tool integrates that motion for any star you describe, in a smooth model of the Milky Way, and tells you what the orbit looks like: **how close it comes to the centre, how far out it goes, how high above the plane it climbs, and how eccentric it is**. It also gives the frequencies of the small oscillations (κ, ν and Ω) and the **actions** J_R, L_z and J_z, the numbers astronomers use to say which stars share an orbit family.

It does the everyday jobs people open galpy for: a Milky-Way-like potential scaled to a circular speed at the Sun, orbit integration forwards or backwards in time, rotation curves split into bulge, disc and halo, epicycle frequencies, and actions from the adiabatic approximation. You can start from Galactocentric numbers or from what a telescope gives you (galactic longitude and latitude, distance, line-of-sight speed, proper motions). Follow a star with the [[kepler-orbits]] tool when only a single point mass matters, and test a measured rotation curve with the [[rotation-curve-fitter]].

## How to use it

1. Choose a **galaxy model** (the Milky-Way mix is the default), the circular speed **v0** and the Sun's distance **R0**. The model is scaled so the circular speed at R0 is exactly v0.
2. Pick an **example star** or type your own: R, z, v_R, v_T, v_z in the galaxy's frame, or switch to **sky position and motion** and type l, b, distance, line-of-sight speed and proper motions (the solar motion U, V, W and the Sun's height are editable).
3. Set how many **Gyr** to follow it (negative runs time backwards).
4. Read the facts, look at the side and top views and the rotation curve, and download the orbit or the whole report.

## What each setting does

- **Galaxy model**: the Milky Way mix; a single Miyamoto-Nagai disc; an NFW halo; a Plummer or isochrone sphere; a point mass; or a flattened logarithmic halo with a flat rotation curve.
- **v0, R0**: set the size of the model (circular speed at the Sun, and the Sun's distance from the centre).
- **Disc scale length and thickness**: the shape of the disc; a thicker disc makes stars bob more slowly.
- **v_R, v_T, v_z**: speeds away from the centre, along the rotation and up out of the plane.
- **Time**: orbits are followed up to 20 Gyr; energy and L_z are checked and shown.

## Worked example

Take the Sun-like example in the Milky Way model (v0 = 220 km/s, R0 = 8 kpc): R = 8 kpc, z = 0.0208 kpc, v_R = −11.1, v_T = 232.24 and v_z = 7.25 km/s, followed for 5 Gyr. The star swings between **7.919 and 9.166 kpc** from the centre (eccentricity **0.073**) and never rises above **0.110 kpc**. The epicycle frequencies at 8 kpc are **κ = 36.88 and ν = 74.95 km/s/kpc** (Ω = 27.5), so it oscillates in and out about 1.34 times per turn and up and down 2.7 times. Its angular momentum is **L_z = 1857.9 kpc km/s**, and the adiabatic actions are **J_R = 6.57 and J_z = 0.37 kpc km/s**. Energy and L_z are kept to better than 10⁻¹¹.

## Gala's Milky Way, the LMC and orbit Monte Carlo

- **gala MilkyWayPotential preset.** Choose "Milky Way, gala MilkyWayPotential" to use the fixed-mass model of the gala package: a Miyamoto-Nagai disc (6.8e10 solar masses, a = 3 kpc, b = 0.28 kpc), Hernquist bulge (5e9, 1 kpc) and nucleus (1.71e9, 0.07 kpc) and an NFW halo (5.4e11, scale 15.62 kpc). Here the masses decide the speed, so v0 is filled in for you: **231.76 km/s at 8 kpc and 231.52 km/s at 8.122 kpc**, checked against the gala package and a separate Python version of the formulas (energy of a 2 Gyr orbit conserved to better than 10⁻⁹). The default "Milky Way (bulge + disc + halo)" model is the Bovy (2015) MWPotential2014 recipe (power-law bulge with a 1.9 kpc cutoff, Miyamoto-Nagai disc, NFW halo with 5, 60 and 35 % of v0²); newer gala versions also offer an updated model with an exponential disc, which is not included.
- **Moving LMC.** Tick "Add a moving LMC" and give a Hernquist or Plummer sphere of a typed mass and scale radius, with its position and velocity today (the defaults are about 1.5e11 solar masses, 17 kpc, 50 kpc from the centre; edit them to match your source). The LMC is followed with the star, forwards or backwards, in the Milky Way potential; the star feels both. The optional reflex box also lets the LMC pull the Milky Way centre. Results show the closest approach between star and LMC; energy is no longer conserved. Without the LMC a halo-like star started at (8, 0, 0.5) kpc with v = (−20, 150, 60) km/s followed 3 Gyr back has pericentre 3.98 kpc; with the default LMC it has 4.21. Checked against a separate Python integration of the star and LMC together.
- **Orbit Monte Carlo.** With the star typed as sky position and motion, give the errors on distance, line-of-sight speed and the two proper motions and press "Run Monte Carlo": every sample is a new star, its orbit is followed, and the table shows the **median, 16/84 % and 5/95 % points of pericentre, apocentre, eccentricity and z_max** with a histogram and a CSV of all samples. Example: the made-up star at l = 75°, b = 12°, 2.5 ± 0.25 kpc, −40 ± 3 km/s, proper motions 3.1 and −1.7 ± 0.1 mas/yr in the gala model for 3 Gyr gives a median pericentre of 4.95 (4.78 to 5.14) kpc and apocentre 9.81 (9.49 to 10.12) kpc; a separate Python Monte Carlo with 500 draws agrees to within the sampling noise. Errors are independent and Gaussian: proper-motion correlations are not modelled.

## Limits

This is a smooth, fixed, axisymmetric galaxy: no bar, spiral arms, giant molecular clouds or dynamical friction (the LMC is optional and rigid), and the potential does not evolve. galpy additionally has many more potentials, non-axisymmetric models, exact Stäckel actions and angles, orbit ensembles with correlated errors and the Milky Way's coordinate machinery with full astrometry. Here the actions use the adiabatic approximation, which is exact for orbits confined to the plane and good for near-circular disc stars, but less accurate for halo orbits.

## FAQs

**Why is the potential scaled to v0?** Only the circular speed at the Sun is well measured; the model's masses follow from it. Change v0 and every orbit scales.

**What are the actions?** They label an orbit: J_R measures how far it swings radially, J_z how far it bobs vertically, L_z its rotation. Stars with similar actions belong to the same population.

**Can I run orbits backwards?** Yes: a negative time follows the star into the past. Without a changing galaxy this is only a rough guide beyond a few Gyr.

**Does it work offline?** Yes. Nothing is sent anywhere.
