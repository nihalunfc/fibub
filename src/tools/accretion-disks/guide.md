---
name: Accretion disks
num: 4046
shelf: science
code: T1746
section: stellar-astrophysics
title: "Accretion disk calculator: temperature, spectrum and efficiency"
summary: "Give a mass, spin and accretion rate and get the temperature of every ring of a thin Shakura-Sunyaev disk, its multicolour spectrum, the efficiency from the ISCO, the disk zones and the viscous time."
status: live
ads: true
order: 4046
icon: orbit
works: offline
updated: 2026-12-08
related: [stellar-structure, blackbody-calculator, kerr-orbits, schwarzschild-orbits, magnitude-flux-converter, tidal-disruption]
sources:
  - "Thin disk and alpha viscosity: Shakura, N. I. and Sunyaev, R. A. (1973), A&A 24, 337. Relativistic flux: Novikov, I. D. and Thorne, K. S. (1973), in Black Holes (Les Houches); Page, D. N. and Thorne, K. S. (1974), ApJ 191, 499."
  - "Circular orbits and the ISCO of a Kerr hole: Bardeen, J. M., Press, W. H. and Teukolsky, S. A. (1972), ApJ 178, 347. Multicolour disk: Mitsuda, K. et al. (1984), PASJ 36, 741. Zones and opacities: Frank, J., King, A. and Raine, D. (2002), Accretion Power in Astrophysics, 3rd ed., Cambridge."
  - "Checked by fibub against SciPy (quad for the Page-Thorne integral and the blackbody sum, fsolve for the disk structure) and SymPy derivatives. The example systems are made up."
flow:
  - { icon: sliders, label: "Mass, spin" }
  - { icon: curve, label: "T(r)" }
  - { icon: chart, label: "Spectrum" }
  - { icon: download, label: "Save" }
seoTitle: "Accretion disk calculator: T(r), spectrum, efficiency"
seoDescription: "Free accretion disk calculator: Shakura-Sunyaev temperature profile, multicolour spectrum, efficiency from spin and ISCO, disk zones and timescales."
---

## What it does

Gas falling onto a black hole, a neutron star or a white dwarf has too much angular momentum to fall straight in. It spreads into a thin, flat disk and spirals inward as friction carries its angular momentum outward. The friction heats the disk, so each ring glows at its own temperature: hottest near the middle, cooler further out. This is the Shakura-Sunyaev disk, the standard picture behind quasars, X-ray binaries and dwarf novae. This tool does the everyday jobs people open a disk-modelling package for. You give a mass, a spin (or a star radius) and an accretion rate, and it gives the temperature of every ring, the combined multicolour spectrum, the efficiency, the zones of the disk, and how fast the gas drifts inward.

It reuses the exact innermost stable circular orbit of a spinning hole from the [[kerr-orbits]] tool, and the [[blackbody-calculator]] explains the radiation each ring gives off. Once you have a spectrum, [[magnitude-flux-converter]] turns the flux into magnitudes.

## How to use it

1. Pick an example: a quasar, an X-ray binary, a fast-spinning hole, a retrograde disk, a white dwarf, or a faint disk. The result is on screen at once.
2. Change the mass and the spin (or the star radius). Give the accretion either as a fraction of the Eddington luminosity or in solar masses per year.
3. Read the headline: radiated power, and the hottest ring. The facts below give the efficiency, the inner edge, the Eddington rate and where the spectrum peaks.
4. Set the radius to look at closely. The structure table shows the gas density, thickness, optical depth, and the dynamical, thermal and viscous times there.
5. Save the spectrum or the temperature profile as CSV, or the figures as PNG, PDF or Word.

## What each setting does

- **Central object**: a black hole ends the disk at the innermost stable circular orbit, which depends on spin. A star ends it at its surface.
- **Spin a**: from −0.998 (disk turning against the hole) to +0.998 (turning with it). A faster prograde spin lets gas get closer, so it is hotter and more efficient.
- **Accretion given as**: either the luminosity the disk would give off as a fraction of the Eddington limit, or the mass swallowed per year.
- **Disk model**: Novikov-Thorne includes relativity near a black hole. Shakura-Sunyaev is the Newtonian version, right for white dwarfs. The multicolour model is the simple r^(−3/4) temperature law used by X-ray astronomers.
- **Colour correction f_col**: real disk atmospheres scatter light, so they look hotter than a blackbody at the same flux. Use 1.7 for X-ray binaries and 1 for a plain blackbody.
- **Viscosity α**: how efficiently turbulence moves angular momentum (0.01 to 0.3 is typical). It changes the thickness and timescales, not the temperature profile.
- **Outer radius**: where the disk is cut off for the spectrum.

## The method and equations

Each ring gives off flux F, so its effective temperature is T = (F/σ)^(1/4). For a Newtonian disk with no torque at the inner edge, F = 3GMṀ/(8πR³) · (1 − √(r_in/R)). Near a black hole the Page-Thorne flux replaces this, built from the energy, angular momentum and orbital frequency of circular Kerr orbits. The efficiency is η = 1 − E at the ISCO: 5.7 % for no spin, 42 % for the maximum prograde spin. The spectrum is L_ν = 4π² ∫ R B_ν(f_col T) f_col⁻⁴ dR, both faces of the disk. The zone table solves, at every radius, the equations of the α-disk (viscosity ν = α c_s H, vertical balance, energy balance with electron-scattering and Kramers opacity, gas plus radiation pressure) and labels each radius inner (radiation pressure), middle or outer (free-free opacity).

## Worked example

A 10^8 solar mass non-spinning black hole shining at 10 % of its Eddington luminosity (1.257 × 10^46 erg/s):

- The efficiency is 5.72 %, so it swallows 0.388 solar masses a year (Eddington rate 3.88 solar masses a year).
- The ISCO is 6 r_g = 8.9 × 10^8 km; the hottest ring (9.55 r_g) is 70,200 K.
- The spectrum peaks near 3.4 × 10^15 Hz (14 eV, ultraviolet, 87 nm), the "big blue bump" of quasars.
- At 30 r_g the disk is radiation-pressure dominated, 1.8 × 10^13 cm thick (H/R = 0.04), and gas takes about 15 years to drift inward there.
- The disk turns inner to outer at about 1,600 r_g and begins to fragment under its own gravity at about 5,400 r_g.

## Limits

Real packages for spectral fitting also apply gravitational redshift, light bending, limb darkening and a Comptonised corona; this tool does not, so near a spinning hole its hottest temperatures are upper bounds. The thin-disk model fails above roughly 30 % of the Eddington rate, and for hot, thick flows at low rates. The structure table uses the Newtonian stress, so it is an estimate close to the ISCO. It has no irradiation, winds or magnetic fields.

## FAQs

**Why is a disk around a spinning hole more efficient?** Gas can orbit closer before it plunges, so it gives up more binding energy. At a = 0.998 the efficiency is 32 %, against 5.7 % at a = 0.

**What is the Eddington limit?** The luminosity where radiation pressure on the gas balances gravity (1.26 × 10^38 erg/s per solar mass). Thin disks work best well below it.

**Why is the spectrum broader than one blackbody?** It adds every ring. The hot inner rings make the blue edge, and the cooler outer rings, which have far more area, add a long red tail.

**Can I use it for a neutron star or white dwarf?** Yes: choose Star and give its radius. The efficiency is then GM/(2Rc²). A boundary layer on the star adds radiation that this tool leaves out.

**Does anything leave my device?** No. The maths runs in your browser and works offline once the page has loaded.
