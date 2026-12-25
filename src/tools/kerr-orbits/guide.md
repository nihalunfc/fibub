---
name: Kerr orbits
num: 3960
shelf: science
code: T1661
section: relativity-and-gravitation
title: "Kerr orbits: spinning black hole ISCO, photon orbit, precession and frame dragging"
seoTitle: "Kerr black hole orbit calculator: ISCO and precession"
summary: "Pick a black hole's spin and follow a particle on an exact Kerr geodesic: ISCO and photon-orbit radii for any spin, periapsis advance, Lense-Thirring nodal precession, orbital frequencies and frame dragging, with the orbit drawn from above and from the side."
status: live
ads: true
order: 3960
icon: orbit
works: offline
updated: 2026-12-08
related: [schwarzschild-orbits, black-hole-imager, spacetime-diagram, gw-chirp, gravitational-lensing, accretion-disks, neutron-stars, tidal-disruption]
sources:
  - "Kerr geodesics, Carter constant, circular-orbit energies and angular momenta, ISCO, photon and marginally bound radii: Bardeen, J. M., Press, W. H. and Teukolsky, S. A. (1972), ApJ 178, 347; Carter, B. (1968), Phys. Rev. 174, 1559; Chandrasekhar, S. (1983), The Mathematical Theory of Black Holes."
  - "Mino-time equations and the fundamental frequencies of bound orbits as quadratures: Mino, Y. (2003), Phys. Rev. D 67, 084027; Schmidt, W. (2002), Class. Quantum Grav. 19, 2743; Fujita, R. and Hikida, W. (2009), Class. Quantum Grav. 26, 135002."
  - "QPO triplet model: Stella, L. and Vietri, M. (1998), ApJ 492, L59; Stella, L., Vietri, M. and Morsink, S. M. (1999), ApJ 524, L63; Motta, S. E. and others (2014), MNRAS 439, L65 (inversion of three QPO frequencies)."
  - "Checked by fibub against SciPy (DOP853 integrations of the geodesic equations, fsolve for the constants, root finding for the radii) and against the exact Schwarzschild limit. Masses and orbits are made up. GM_sun/c^2 = 1.4766 km is the IAU nominal value."
flow:
  - { icon: sliders, label: "Spin" }
  - { icon: target, label: "Orbit" }
  - { icon: orbit, label: "Geodesic" }
  - { icon: chart, label: "Precession" }
---

## What it does

A spinning black hole drags space around with it. Near the hole this changes everything a non-spinning (Schwarzschild) hole does: the innermost stable circular orbit (**ISCO**) moves from 6M inward to just 1M for a prograde particle at maximum spin, or out to 9M for a retrograde one; the **photon orbit** where light can circle splits into two radii; an orbit that is tilted away from the equator has its whole plane turned round the spin axis, the **Lense-Thirring precession**. This tool computes all of that from the exact Kerr geodesics. Give it the spin, the closest and farthest distance of an orbit, and its tilt, and it finds the conserved energy, angular momentum and Carter constant, the three orbital frequencies, the **periapsis advance** and the **nodal precession** per orbit, and draws the path from above and from the side.

It does the geodesic jobs people write short Kerr codes for: radii against spin, circular-orbit values, bound orbits with precession, frame-dragging rates. Start with the non-spinning case in the [[schwarzschild-orbits]] tool, see how light is bent in the [[black-hole-imager]], and compare how spin changes the gravitational-wave signal in the [[gw-chirp]] calculator.

## How to use it

1. Type the **spin a/M** (0 to 0.998) and, for kilometres and milliseconds, the mass in solar masses.
2. Type the **closest and farthest distance** r_p and r_a in units of M = GM/c². Make them equal for a circular orbit.
3. Choose the **inclination**: 0° is flat and prograde (going round the way the hole spins), 180° flat and retrograde, 90° over the poles.
4. Read the facts, the table of key radii and the drawings; download the path (CSV) or a report.

## What each setting does

- **Spin a/M**: 0 is Schwarzschild; the hole cannot exceed 1. Distances inside the horizon are refused.
- **r_p and r_a**: the turning points of the orbit in Boyer-Lindquist radius. Too small a r_p (inside the separatrix) means the particle would plunge, and you get a message instead of a number.
- **Inclination**: the angle between the orbit's angular momentum and the spin axis.
- **Orbits to draw**: how many in-and-out swings are plotted (1 to 30).

## Worked example

For a spin a = 0.9 hole and an orbit between 10M and 30M in the equatorial plane, going the way the hole spins: E = **0.975599**, L_z = **4.15842** M. The three frequencies are Ω_r = 0.009728, Ω_θ = 0.011228 and Ω_φ = 0.011533 per M, so the periapsis advances **66.79° per orbit**, against **105.84°** for the same orbit around a non-spinning hole: the spin removes a third of the advance. The radial period is 645.9M, which is 31.8 ms around a 10-solar-mass hole. Space itself turns at 0.00178 rad/M at 10M. The ISCO is **2.321M** for prograde orbits and **8.717M** for retrograde ones, and a particle spiralling in to the prograde ISCO radiates **15.6 %** of its rest mass (3.9 % retrograde); the photon orbits sit at 1.558M and 3.910M. Tilt the same orbit by 60° (r from 12M to 40M) and the in-plane periapsis advances 59.35° while the plane is dragged round the spin axis by 9.11° per orbit.

## QPO triplets: mass, spin and radius

The second card runs the **relativistic precession model** (Stella and Vietri 1998; the inversion follows Motta and others 2014) for black holes in X-ray binaries. Gas on a circular, prograde orbit of radius r around a hole of mass M and spin a has three frequencies seen from far away: the orbital frequency ν_φ, the periastron precession ν_per = ν_φ − ν_r and the nodal (Lense-Thirring) precession ν_nod = ν_φ − ν_θ. Type three observed QPO frequencies and it solves for **M, a and r**: the two ratios ν_per/ν_φ and ν_nod/ν_φ fix a and r, and ν_φ then fixes M. Switch the direction to give M, a and r and get the three frequencies. If more than one orbit fits, all are listed. Worked check: the triplet 441, 298 and 17.3 Hz (the values published for GRO J1655-40, used here only as an input) gives **M = 5.300 solar masses, a = 0.2861, r = 5.680M**; and M = 10, a = 0.5, r = 8M gives 139.72, 49.70 and 5.463 Hz. Forward then inverse recovers M, a and r to 1e-6, and both directions agree with an independent Python version of the formulas. Errors on the frequencies are not propagated, and retrograde or negative spin is not covered.

## Limits

The particle is a test mass: no gravitational radiation, no self-force, no charge, no accretion disc or gas. Dedicated Kerr geodesic packages also give light rays, plunging orbits, Teukolsky fluxes and waveforms; this tool covers bound timelike orbits and the circular-orbit and photon-orbit radii. The frequencies are exact quadratures; for orbits very close to the separatrix many digits are lost in the periapsis advance because it diverges there.

## FAQs

**Why can the ISCO reach 1M?** Frame dragging helps a prograde particle stay on a circular orbit closer in, and the efficiency of turning mass into energy rises from 5.7 % to 42 %. For retrograde orbits the hole works against the particle, so the ISCO moves out.

**What is the Carter constant?** A third conserved quantity of Kerr motion (besides energy and L_z) that controls how far an orbit rises above and below the equator. It is zero for flat orbits.

**Is the drawing to scale?** Yes in x, y and z built from the Boyer-Lindquist coordinates (x = √(r² + a²) sinθ cosφ and so on); the horizon and the ergosphere edge are drawn with the same map.

**Does it work offline?** Yes. Nothing is sent anywhere.
