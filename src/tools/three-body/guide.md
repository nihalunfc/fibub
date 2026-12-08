---
name: Three-body problem
num: 4049
shelf: science
code: T1749
section: spaceflight-and-astrodynamics
title: "Three-body problem: Lagrange points, halo orbits, Hill sphere and Kozai-Lidov cycles"
seoTitle: "Three-body problem tool: Lagrange points, halo orbits"
seoDescription: "Free three-body problem tool: Lagrange points, Jacobi constants, zero-velocity curves, Hill sphere, Lyapunov and halo orbits, and Kozai-Lidov cycles."
summary: "The everyday jobs of the restricted three-body problem: Lagrange points and their stability, zero-velocity curves, the Hill sphere, Lyapunov and halo orbits found by differential correction, and Kozai-Lidov eccentricity cycles with a direct integration check."
status: live
ads: true
order: 4049
icon: curve
works: offline
updated: 2026-12-08
related: [poincare-sections, nbody-simulator, kepler-orbits, orbit-transfer-calculator, two-body-orbit, ode-solver]
sources:
  - "Szebehely, V. (1967), Theory of Orbits: The Restricted Problem of Three Bodies, Academic Press: Lagrange points, Jacobi constant, linear stability."
  - "Koon, W. S., Lo, M. W., Marsden, J. E. and Ross, S. D. (2011), Dynamical Systems, the Three-Body Problem and Space Mission Design: zero-velocity curves and Hill regions, periodic orbits by differential correction. Howell, K. C. (1984), Celest. Mech. 32, 53 (halo orbits)."
  - "Kozai, Y. (1962), Astron. J. 67, 591; Lidov, M. L. (1962), Planet. Space Sci. 9, 719; Katz, B., Dong, S. and Malhotra, R. (2011), Phys. Rev. Lett. 107, 181101 (vector form). Mardling, R. A. and Aarseth, S. J. (2001), MNRAS 321, 398 (stability)."
  - "Hamilton, D. P. and Burns, J. A. (1991), Icarus 92, 118 (stable satellite orbits inside the Hill sphere)."
  - "GM and distances: rounded IAU/JPL values (check the official source for mission work)."
  - "Checked in tests/research2/three-body.mjs against scipy: brentq for the collinear points, DOP853 shooting with fsolve for Lyapunov and halo orbits, a secular integration with DOP853 and a direct three-body integration of a hierarchical triple."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: curve, label: "Orbits" }
  - { icon: check, label: "Check" }
---

## What it does

Two big bodies, such as the Earth and Moon or the Sun and Jupiter, move on circles around their common centre. A third, tiny body feels both. That is the circular restricted three-body problem, and it has no closed-form solution, but it has a famous set of special places and special orbits. This page finds them for any mass ratio: the five Lagrange points and whether each is stable; the Jacobi constant and the zero-velocity curves that fence off regions the small body cannot enter; the Hill sphere; the periodic Lyapunov and halo orbits around L1, L2 and L3 that spacecraft such as the James Webb Space Telescope use; and the Kozai-Lidov cycles of a planet or binary perturbed by a distant companion. It covers the basics people open GMAT or poliastro for when they begin a libration-point study, in the browser.

It does not repeat the Poincaré maps of [[poincare-sections]] or the free-for-all gravity of [[nbody-simulator]]. For the two-body orbits underneath, see [[kepler-orbits]] and [[orbit-transfer-calculator]].

## How to use it

1. Choose a **System** (Earth and Moon, Sun and Earth, Sun and Jupiter, Sun and Mars, Saturn and Titan, Pluto and Charon) or type your own mass ratio.
2. **Lagrange points**: read the table of L1 to L5, then slide the Jacobi constant C to see the zero-velocity curves open up. The buttons set C to the value at each Lagrange point.
3. **Periodic orbits**: pick L1, L2 or L3, a family and the number of members, press Compute family, then slide through the members. Download an orbit or the whole family as CSV.
4. **Hill sphere**: read the radius, the L1 and L2 distances and the rough limit for stable satellites.
5. **Kozai-Lidov**: set the masses, axes, eccentricities and tilt, read the cycle, and press the check button to follow all three bodies directly and compare.

## What each setting does

- **Mass ratio μ**: the smaller mass divided by the total. Earth and Moon: 0.01215. L4 and L5 are stable only below 0.03852.
- **Jacobi constant C**: 2Ω − v² for the small body in the turning frame. It is conserved, so a body with C above the value at L1 cannot cross between the two big bodies.
- **Family**: Lyapunov orbits are flat loops; halo orbits are three-dimensional, branching off the Lyapunov family where its vertical stability changes. Halo orbits are built for L1 and L2.
- **Inclination and the pericentre angle** (Kozai-Lidov): the angle between the inner and outer orbital planes decides everything; above 39.23° the inner orbit's eccentricity cycles.

## How it works

The motion in the turning frame is x″ − 2y′ = Ω_x, y″ + 2x′ = Ω_y, z″ = Ω_z with Ω = (x² + y²)/2 + (1 − μ)/r₁ + μ/r₂. The collinear points solve Ω_x = 0 on the axis; the triangular points are equilateral. Linear stability comes from the roots of λ⁴ + (4 − Ω_xx − Ω_yy) λ² + Ω_xx Ω_yy − Ω_xy² = 0. Periodic orbits start on the axis with only a y-speed, are integrated with the state transition matrix to the next axis crossing, and Newton's method adjusts x or the speed until the speed along the axis (and the vertical speed for halos) is zero there, which makes the orbit symmetric and closed. The monodromy matrix gives stability indices. The Kozai-Lidov part integrates the doubly averaged quadrupole equations for the eccentricity and angular-momentum vectors, in units of t_K = (1/n)(M_in/M_out)(a_out/a_in)³(1 − e_out²)^1.5.

## Worked example

Earth and Moon (μ = 0.0121506): L1 is at x = 0.83692, L2 at 1.15568, L3 at −1.00506, with Jacobi constants 3.18834, 3.17216, 3.01215 and 2.98800 (at L4 and L5). A small error at L1 grows by a factor e every 0.341 time units, about 1.5 days. A planar L1 Lyapunov orbit that starts 0.01 beyond L1 has a period of 2.7092 (11.8 days) and starts with vy = −0.07824. The northern L1 halo orbit with z = 0.05 starts at x = 0.87209 with vy = −0.20006, has period 2.7655 (12.0 days), and C = 3.14402.

The Hill radius of the Earth around the Sun is 1.4966 million km. For a planet of 1 solar mass at 1 au with a 0.5 solar-mass companion at 20 au tilted by 65°, the Kozai-Lidov peak eccentricity is 0.838, the cycle takes about 7.1 Kozai times (18,000 years), and the direct three-body integration agrees (0.590 at 3 Kozai times against 0.601 secular).

## Limits

GMAT, poliastro and similar tools add real ephemerides, many bodies, solar radiation pressure, station keeping, transfers along invariant manifolds and optimisation. This page has circular orbits of the big bodies and a massless third body; halo families are followed in height z only, so the stretch where a family turns back in z is not reached; the Kozai-Lidov part is quadrupole order (no octupole flips) in the test-particle limit and ignores general relativity and tides.

## FAQs

**Why are L1, L2 and L3 unstable?** They are saddles: a small push along one direction grows exponentially. Spacecraft stay near them by small, occasional burns. L4 and L5 are stable when the large body is more than about 25 times heavier than the small one.

**Why is the Hill sphere only a rough limit?** It assumes a circular orbit and a very light satellite. Satellites stay stable only out to about half the Hill radius if they go round in the same direction as the planet, and nearly twice as far out (about 0.95 of the Hill radius) for retrograde orbits.

**What happens below 39.23°?** The perturbation only makes the orbit precess; the eccentricity and inclination change by small amounts.

**Why does the direct integration have ripples?** The averaged equations drop the motion at the inner orbital period; the direct integration keeps it.
