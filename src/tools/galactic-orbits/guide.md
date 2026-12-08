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

## Limits

This is a smooth, fixed, axisymmetric galaxy: no bar, spiral arms, giant molecular clouds, Magellanic Clouds or dynamical friction, and the potential does not evolve. galpy additionally has many more potentials, non-axisymmetric models, exact Stäckel actions and angles, orbit ensembles and the Milky Way's coordinate machinery with full astrometry. Here the actions use the adiabatic approximation, which is exact for orbits confined to the plane and good for near-circular disc stars, but less accurate for halo orbits.

## FAQs

**Why is the potential scaled to v0?** Only the circular speed at the Sun is well measured; the model's masses follow from it. Change v0 and every orbit scales.

**What are the actions?** They label an orbit: J_R measures how far it swings radially, J_z how far it bobs vertically, L_z its rotation. Stars with similar actions belong to the same population.

**Can I run orbits backwards?** Yes: a negative time follows the star into the past. Without a changing galaxy this is only a rough guide beyond a few Gyr.

**Does it work offline?** Yes. Nothing is sent anywhere.
