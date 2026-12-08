---
name: Penrose diagrams
num: 4520
shelf: science
code: T2220
section: relativity-and-gravitation
title: "Penrose diagram maker: conformal diagrams of black holes, de Sitter, AdS and the expanding universe"
seoTitle: "Penrose diagram maker: black holes, de Sitter, AdS, FLRW"
summary: "Draw Penrose (conformal) diagrams of Minkowski space, the Schwarzschild black hole in Kruskal coordinates, charged and rotating black holes, de Sitter, anti-de Sitter and a flat expanding universe, with horizons, singularities, worldlines, light rays and your own events mapped from typed coordinates."
status: live
ads: true
order: 4520
icon: sliders
works: offline
updated: 2026-12-08
related: [spacetime-diagram, schwarzschild-orbits, kerr-orbits, cosmology-calculator, tensor-calculator]
sources:
  - "Penrose, R. (1964), Conformal treatment of infinity, in Relativity, Groups and Topology (Gordon and Breach); Hawking, S. W. and Ellis, G. F. R. (1973), The Large Scale Structure of Space-Time (Cambridge), chapter 5: the conformal diagrams of these spacetimes."
  - "Kruskal, M. D. (1960), Phys. Rev. 119, 1743; Szekeres, G. (1960), Publ. Math. Debrecen 7, 285: T and X coordinates with X^2 - T^2 = (r/2M - 1) e^(r/2M)."
  - "Free fall from rest: r = (r0/2)(1 + cos eta), tau = (r0/2) sqrt(r0/2M)(eta + sin eta), as in Misner, Thorne and Wheeler (1973), Gravitation, section 31.4; proper time to r = 0 is pi M (r0/2M)^(3/2)."
  - "Reissner-Nordstrom and Kerr horizons r+- = M +- sqrt(M^2 - Q^2) and M +- sqrt(M^2 - a^2); tortoise coordinates from dr*/dr = r^2/Delta and (r^2 + a^2)/Delta on the axis."
  - "Anti-de Sitter global geodesics from the embedding X = A cos s + B sin s; de Sitter static and global charts from the embedding hyperboloid."
  - "FLRW conformal time eta = int da/(a^2 H) with H(a)^2 = H0^2 (Omega_m a^-3 + Omega_r a^-4 + Omega_Lambda); default parameters from Planck 2018 (A&A 641, A6), rounded."
  - "Checked against scipy quad (free-fall advanced time, AdS bounce time, FLRW conformal times) and exact identities in the tests."
flow:
  - { icon: orbit, label: "Spacetime" }
  - { icon: pencil, label: "Worldlines" }
  - { icon: curve, label: "Diagram" }
  - { icon: download, label: "SVG, CSV" }
---

## What it does

A Penrose diagram squeezes an infinite spacetime onto a page while keeping one thing exact: light moving in or out along a radius always runs at 45 degrees. That makes causal structure readable at a glance: where the horizons are, whether a singularity is in your future or can be dodged, what an observer can ever see. This tool draws the standard diagrams that relativity courses and papers use, places worldlines and light rays on them from real equations, and maps any event you type from its ordinary coordinates (t, r) onto the diagram. It does the everyday diagram jobs people otherwise draw by hand or script in Mathematica or a Python notebook.

For the flat-space version with Lorentz boosts use the [[spacetime-diagram]], follow orbits around these black holes with [[schwarzschild-orbits]] and [[kerr-orbits]], and get distances in the expanding universe from the [[cosmology-calculator]].

## How to use it

1. Pick a **spacetime**. Black holes use M = 1, so r is in units of M; de Sitter and anti-de Sitter use curvature radius l = 1; the expanding universe uses c/H₀ = 1 for conformal time and comoving distance.
2. Set the extra numbers it needs: the charge **Q/M** for Reissner-Nordström, the spin **a/M** for Kerr, or Ω_m, Ω_r, Ω_Λ and h for the universe.
3. Add **worldlines**: a static observer, a free fall from rest (Schwarzschild), a uniformly accelerated observer (Minkowski), a comoving observer (de Sitter), a particle released in AdS, or galaxies at given redshifts (FLRW). Light rays start at the radius and time you type.
4. Type **events**, one "t r" per line. Each gets a dot, a label and its light cone; the table says which region it falls in and where it lands on the diagram.
5. Use the **Kruskal-Szekeres** box to convert (t, r) to (T, X, U, V) and back.
6. Copy the numbers, download all curves as CSV, or save the diagram as PNG or SVG; the buttons below make a PNG, PDF or Word report.

## What each setting does

- **Spacetime**: which geometry to draw.
- **Charge Q/M, Spin a/M**: below 1 there are two horizons; at 1 or above the tool says there is no horizon.
- **Static observer at r**: a worldline at fixed radius, outside any horizon.
- **Falls from rest at r**: a radial geodesic starting at rest at t = 0, followed through the horizon to r = 0.
- **Light rays from r, at time t**: one ingoing and one outgoing radial light ray from that event.
- **Grid**: thin lines of constant time and constant radius.
- **Events**: your own (t, r) points with light cones.

## The method

Every diagram is built the same way: take two null coordinates u = t − r* and v = t + r* (r* is the tortoise coordinate, which makes light rays straight), squeeze each one separately into a finite range, and plot time = (V + U)/2 up and space = (V − U)/2 across. Because each null coordinate is transformed on its own, radial light rays stay at 45 degrees.

- **Minkowski**: U = arctan(t − r), V = arctan(t + r).
- **Schwarzschild**: Kruskal-Szekeres U = −e^(−u/4M), V = e^(v/4M), then arctan of each. The singularity UV = 1 becomes the straight line Ũ + Ṽ = π/2. Free fall uses the cycloid in proper time and the advanced time v, which stays finite through the horizon.
- **Reissner-Nordström and the Kerr axis**: each region (outside, between the horizons, inside the inner horizon) is a block with its own null coordinates squeezed by a logistic function of κu and κv, then the blocks are stacked in the familiar infinite tower.
- **de Sitter**: global conformal time tan(T/2) = tanh(τ/2l) against the polar angle; static coordinates are mapped through the embedding hyperboloid.
- **Anti-de Sitter**: global (t, ρ) is already conformal to a strip; geodesics come from the embedding.
- **Flat FLRW**: conformal time η = ∫da/(a²H) and comoving distance χ, squeezed with arctan(·/η₀).

## Worked example

Free fall from rest at r = 4M takes proper time π M (4/2)^(3/2) = 8.886 M to reach r = 0 and crosses the horizon after 7.275 M. A static observer at r = 3M ticks at √(1 − 2/3) = 0.577 of a far-away clock. The event (t, r) = (3M, 5M) has Kruskal T = 3.51522, X = 5.53449. With Q = 0.6M the horizons are r₊ = 1.8M and r₋ = 0.2M. For the Planck-like universe (Ω_m = 0.315, Ω_Λ = 0.685, h = 0.674) the age is 13.79 Gyr, the particle horizon 14.15 Gpc and the event horizon now 5.11 Gpc comoving; the conformal times agree with a scipy integration to better than 10⁻⁵.

## Limits

- Only radial motion and the 1+1 dimensional (t, r) slice are drawn; orbits with angular momentum, and Kerr away from the axis (ergosphere, ring singularity), are not.
- The black-hole blocks are conformal one by one but not joined smoothly at the inner horizon; the infinite tower is cut after one repeat.
- Only flat FLRW; open and closed universes, and diagrams of collapsing stars (Oppenheimer-Snyder) or evaporating black holes, are not included.

## FAQs

**Why does the Schwarzschild diagram have four regions?** The full vacuum solution has a second exterior (III) and a white hole (IV). A black hole formed by collapse keeps only regions I and II; the rest is covered by the star.

**Why is the inner horizon of a charged black hole called a Cauchy horizon?** Beyond it, what happens is no longer fixed by data given outside; the singularity there is timelike, so worldlines can miss it.

**What does the event horizon in the FLRW diagram mean?** With dark energy the conformal time has a finite end η∞. Light sent today from farther than η∞ − η₀ will never reach us.
