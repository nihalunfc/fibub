---
name: Stellar evolution
num: 4371
shelf: science
code: T2071
section: stellar-astrophysics
title: "Stellar evolution: tracks, lifetimes, isochrones, turn-off mass and remnants for any mass and metallicity"
summary: "Follow a single star from the main sequence to a white dwarf, neutron star or black hole with the Hurley, Pols and Tout formulae. See its track, lifetime, cluster turn-off mass and remnant."
seoTitle: "Stellar evolution calculator: tracks and lifetimes, free"
status: live
ads: true
order: 4311
icon: sliders
works: offline
updated: 2026-12-08
related: [hr-diagram, stellar-structure, neutron-stars, sedov-taylor]
sources:
  - "Hurley, J. R., Pols, O. R. and Tout, C. A. (2000), Comprehensive analytic formulae for stellar evolution as a function of mass and metallicity, MNRAS 315, 543 (the SSE formulae; the code here is a translation of their published fitting formulae and stepping rules)."
  - "Remnant masses: Fryer, C. L. et al. (2012), Compact remnant mass function, ApJ 749, 91 (rapid and delayed models), and the SSE rule from Hurley et al. (2000)."
  - "Winds: Reimers (1975), Nieuwenhuijzen and de Jager (1990), Vassiliadis and Wood (1993), as used in SSE. The COSMIC project (Breivik et al. 2020, ApJ 898, 71) carries the same formulae; credit is in the NOTICE file."
  - "Checked in tests/research2/stellar-evolution.mjs against the published zero-age relations, the Sun's age, lifetime scaling and the continuity of the track between phases."
flow:
  - { icon: sliders, label: "Mass" }
  - { icon: curve, label: "Track" }
  - { icon: check, label: "Remnant" }
---

## What it does

Pick a starting mass and a metal content, and the tool follows one star through its life: the main sequence, the red giant branch, helium burning, the asymptotic giant branch and the end. You get the track on the Hertzsprung-Russell diagram, luminosity, radius and mass against time, the age at each stage, and the remnant it leaves.

It uses the analytic formulae of Hurley, Pols and Tout (2000). Those are fits to detailed stellar models, so a track takes a fraction of a second instead of hours. A second view turns a cluster age into an isochrone and a turn-off mass: the heaviest star still on the main sequence. Because it is a set of fits, it is fast and good to a few per cent, but it is not a full stellar-structure code. For a star built layer by layer, see [[stellar-structure]]; to place the result among real stars, use [[hr-diagram]] and [[neutron-stars]].

## How to use it

1. Type a mass in solar masses, or press one of the examples (a Sun-like star, four masses, three metallicities, an old globular cluster, a young cluster).
2. Set the metal fraction Z. The Sun is about 0.02 in these formulae, an old halo cluster nearer 0.001.
3. Read the track and the table of ages. Change the remnant rule to see how the compact object changes.
4. For clusters, enter an age and read the turn-off mass and the isochrone.
5. Download the track as CSV or the report as PDF.

## What each setting does

- **Mass**: the mass at birth. Light stars live longer and end as white dwarfs; stars above about 8 solar masses end as neutron stars or black holes.
- **Z**: the share of the mass in elements heavier than helium. Fewer metals make a star hotter, brighter and shorter-lived.
- **Remnant rule**: how the core mass turns into a neutron star or black hole. SSE is the original rule; Fryer rapid and delayed are the later ones, and they differ in the gap between 2 and 5 solar masses.
- **Winds**: mass loss on the giant branches. It sets the white-dwarf mass and the heaviest remnants.
- **Cluster age**: gives the turn-off mass and the isochrone.

## Worked example

A star of 1 solar mass with Z = 0.02 starts on the main sequence with a luminosity of 0.70 and a radius of 0.89 in solar units, so it is a little cooler and dimmer than the Sun is now (5600 K). It leaves the main sequence at 11.0 billion years, reaches the base of the giant branch at 11.6 billion years, ignites helium at 12.3 billion years and ends as a carbon-oxygen white dwarf of 0.52 solar masses. With Z = 0.001 the main-sequence life shortens to 6.2 billion years. A 12 billion-year-old globular cluster with Z = 0.001 has a turn-off at 0.83 solar masses, and a 100 million-year-old cluster with Z = 0.02 at 5.1.

## FAQs

**Is this the real stellar-evolution code?** It uses the same published formulae as the SSE code in many population-synthesis programs. The tool does not include binary effects.

**Why does a 1 solar mass star not match the Sun?** The formulae start from the zero-age main sequence. The Sun is 4.6 billion years in, so it is brighter and larger than its starting point.

**Why are black holes rare?** The SSE remnant rule makes few black holes from single stars. The Fryer rules are more generous, so compare them.

**How accurate are the ages?** The paper quotes errors of a few per cent against its detailed models. Treat late phases, such as thermal pulses, as rough.

**Does it send anything?** No. Everything runs in your browser and works offline.
