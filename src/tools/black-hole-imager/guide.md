---
name: Black hole imager
num: 3424
shelf: science
code: T1358
section: relativity-and-gravitation
title: "Black hole imager: shadow, photon rings and accretion disk ray tracer online"
summary: "Ray-trace a Schwarzschild or Kerr black hole with a disk, photon rings and lensed stars, then see its size in microarcseconds and blur it to a telescope resolution."
status: live
ads: true
order: 3424
icon: sliders
works: offline
updated: 2026-12-07
related: [schwarzschild-orbits, spacetime-diagram, gw-chirp, tensor-calculator, curved-space-plotter, black-hole-thermodynamics]
sources:
  - "Method: Bardeen (1973), Timelike and null geodesics in the Kerr metric, in Black Holes (Les Houches); Carter (1968), Phys. Rev. 174, 1559 (constants of motion); Bardeen, Press and Teukolsky (1972), ApJ 178, 347 (ISCO); Luminet (1979), A&A 75, 228 (the image of a thin disk); Gralla, Lupsasca and Marolf (2020), Phys. Rev. D 101, 044032 (photon rings). Default masses and distances: Event Horizon Telescope Collaboration (2019), ApJ Letters 875, L6 (M87*) and GRAVITY Collaboration (2022), A&A 657, L12 (Sgr A*); change them freely. Checked against scipy's exact deflection integral and the Bardeen shadow curve."
flow:
  - { icon: pencil, label: "Set the hole" }
  - { icon: eye, label: "Render" }
  - { icon: telescope, label: "Add blur" }
  - { icon: image, label: "Save PNG" }
---

## What it does

This tool traces light rays backwards from a distant observer through the curved space around a **non-spinning (Schwarzschild) or spinning (Kerr) black hole** and paints what they meet. You get the **shadow** (the dark region where rays are captured), the thin bright **photon rings** (light that circled the hole once or more), the image of a thin **accretion disk** with gravitational and Doppler **redshift** and beaming and with colour set by temperature, and a **lensed star field**, including an Einstein ring if a star sits behind the hole. Then it works out angular sizes for the mass and distance you type (defaults for M87* and Sagittarius A*, with the sources named) and blurs the picture to a telescope's resolution so you can see why the Event Horizon Telescope image is a fuzzy ring. Rendering runs in a worker and sharpens in steps. It is a teaching and exploration tool, not a research code such as GYOTO or GRTRANS.

Follow single rays with the [[schwarzschild-orbits]] plotter, and see the same space as a metric in the [[tensor-calculator]] or as events in the [[spacetime-diagram]].

## How to use it

1. Pick an example (disk, face-on rings, edge-on, Einstein ring, spinning hole, shadow only) and press **Render**.
2. Set the **spin**, the **inclination** (0 degrees looks down the spin axis, 90 edge-on), the field of view, the disk outer radius and the picture size.
3. Type a **mass and distance** (or choose M87* or Sgr A*) and a telescope resolution to read the shadow size in microarcseconds and see the blurred picture.
4. Switch the view to **Disk crossings** (which order of ring each pixel belongs to) or **Frequency shift g**.
5. Tick **Mark the shadow edge** to overlay Bardeen's analytic curve, and download the pictures as PNG.

## What each setting does

- **Spin a/M**: 0 is Schwarzschild; up to 0.998. The spin axis points up and the disk rotates with the hole.
- **Opaque disk**: the first crossing of the disk plane hides what is behind it. Unticked, light from every crossing is added, so higher-order rings show.
- **Beaming g⁴ or g³**: the disk's brightness scales as g⁴ (total light) or g³ (light at one frequency), where g is the frequency ratio observed over emitted. Colour is the blackbody temperature times g.
- **Peak disk temperature**: sets the colours; the profile is the Shakura-Sunyaev shape with an inner edge at the ISCO.
- **Star behind the hole**: a bright source on the line of sight, stretched into the Einstein ring.

## How it works

In Schwarzschild each ray lies in a plane, so the orbit u(ψ) with u = 1/r obeys u″ + u = 3u² (units GM/c² = 1) and is integrated with a fourth-order Runge-Kutta method; the plane crossings are found exactly. For Kerr the rays use the Carter constants ξ = −α sin i and η = β² + (α² − a²) cos² i, integrated in Mino time with u = cos θ. The redshift of a disk element on a circular orbit is g = 1/[u^t (1 − Ωξ)] with Ω = 1/(r^(3/2) + a). Rays that escape look up a procedural star at their final direction; rays that fall inside the horizon are black. The shadow edge of a Schwarzschild hole is b = 3√3 M and the ISCO is 6M.

## Worked example

For M87* with 6.5 billion solar masses at 16.8 Mpc, GM/c² subtends 3.82 µas, so the Schwarzschild shadow is 6√3 × 3.82 = 39.7 µas across. For Sagittarius A* (4.297 million solar masses at 8.277 kpc) the shadow is 53.3 µas. A ray with impact parameter 6M is bent by 98.5° (1.7194 rad), against the weak-field value 4M/b = 38°. At the Schwarzschild ISCO (6M) seen face-on, g = √(1/2) = 0.707 from gravitational redshift alone. For a = 0.9 seen edge-on the shadow runs from α = −2.844 M to +6.832 M, and the ISCO moves in to 2.321 M. With a 20 µas beam the M87* ring is resolved only just: the blurred picture is a lopsided blob with a dark centre.

## How the maths was checked

The test script compares the traced deflection angle with scipy's exact integral at five impact parameters, the weak-field limit 4M/b with its second-order term, the shadow radius 3√3 M, the Einstein-ring impact parameter 5.357 M, the ISCO equation for four spins, Bardeen's shadow edges for three spins (edge-on) and a 60 degree view, the redshift factor against a metric-normalised numpy value, agreement between the Schwarzschild and Kerr tracers, the angular units, the symmetry of a face-on disk and the Doppler asymmetry of an edge-on one.

## Limits

- The disk is thin, flat, opaque or see-through, with a Keplerian velocity and a simple temperature profile; there is no full Novikov-Thorne flux, no plunging region, no magnetic fields, no polarisation and no turbulence. GRMHD simulations are what real images are compared with.
- Kerr rendering is slower than Schwarzschild; the inclination is kept between 1 and 179 degrees.
- The star field is made up (random stars), only useful to show lensing.
- The observer sits at 1000 GM/c², so apparent positions differ from the infinite-distance limit by about 0.1%.

## FAQs

**Why is one side brighter?** Matter coming towards you is Doppler-boosted and beamed (g above 1), and the receding side is dimmed.

**What are the thin bright rings?** Light that circled the hole once, twice and so on before reaching you; each is about 23 times thinner than the previous one, approaching the critical curve.

**Is the shadow the same as the event horizon?** No. The shadow is about 2.6 times larger than the horizon for a non-spinning hole, because light is bent into the hole.

**Is anything stored or uploaded?** No. All calculations stay in your browser.
