---
name: N-body simulator
num: 3330
shelf: science
code: T1307
section: classical-mechanics
title: "N-body simulator: gravity between planets, stars and clusters with leapfrog, Yoshida and RK45"
summary: "Simulate bodies pulling on each other by gravity: type masses, positions and velocities or add bodies by orbital elements, pick an integrator, and watch the orbits with energy error, orbital elements and a close-encounter log."
status: live
ads: true
order: 3330
icon: orbit
works: offline
updated: 2026-12-07
related: [two-body-orbit, kepler-orbits, orbit-elements, orbit-transfer-calculator, chaos-explorer, schwarzschild-orbits, orbit-determination, three-body]
sources:
  - "Yoshida, H. (1990), Construction of higher order symplectic integrators, Physics Letters A 150, 262-268 (the fourth-order composition)."
  - "Dormand, J. R. and Prince, P. J. (1980), A family of embedded Runge-Kutta formulae, Journal of Computational and Applied Mathematics 6, 19-26."
  - "Chenciner, A. and Montgomery, R. (2000), A remarkable periodic solution of the three-body problem in the case of equal masses, Annals of Mathematics 152, 881-901 (the figure-eight initial conditions). Szebehely, V. and Peters, C. F. (1967), Complete solution of a general problem of three bodies, Astronomical Journal 72, 876 (the Pythagorean problem; Burrau 1913)."
  - "Aarseth, S. J. (1974) and Plummer, H. C. (1911) for sampling a Plummer sphere. Checked against scipy.integrate.solve_ivp (DOP853, rtol 1e-13), the analytic Kepler period and conservation laws in tests/research2/nbody-simulator.mjs. Orbital elements of the inner planets are rounded mean values typed in, not an ephemeris."
flow:
  - { icon: table, label: "Bodies" }
  - { icon: sliders, label: "Method" }
  - { icon: orbit, label: "Orbits" }
  - { icon: chart, label: "Energy" }
---

## What it does

An N-body simulation follows every body's pull on every other body, step by step. It is how astronomers study planetary systems, star clusters and the famous three-body problem. This page covers the basics people open REBOUND for: type a table of masses, positions and velocities (or add a body from orbital elements around another one), choose units and an integrator, and run. The orbits play back as an animation you can pan, zoom and scrub, with trails, and underneath are the diagnostics that tell you whether to trust the run: energy and angular momentum error over time, osculating orbital elements, and a log of close encounters.

Seven examples are ready: Sun, Earth and Moon; the inner solar system; the figure-eight three-body orbit; the Pythagorean (Burrau) problem; a binary star with a planet; a Trojan asteroid at Jupiter's L4 point; and a 200-star Plummer cluster. For a single planet, the [[kepler-orbits]] and [[orbit-elements]] tools are simpler; for transfers between orbits see the [[orbit-transfer-calculator]].

## How to use it

1. Choose an example, or type your own bodies, one per line: name, mass, x, y, z, vx, vy, vz and, if you want orbital elements plotted, the name of the body it orbits.
2. Choose the units: AU, solar masses and years (G = 4π²), SI, or N-body units (G = 1).
3. Pick an integrator and its step or tolerance, and the duration.
4. Press Run (it also runs after you stop typing). Use Play, the slider, drag to pan, scroll or pinch to zoom.
5. Check the energy error before believing a result.

## What each setting does

- **Leapfrog (kick-drift-kick)**: second order and symplectic. Its energy error oscillates but does not drift, so it suits long runs. Use at least about 100 steps per shortest orbit.
- **Yoshida 4th order**: three leapfrog steps combined with special weights; fourth order and symplectic, at three force evaluations per step. Much more accurate for smooth orbits.
- **Adaptive RK45 (Dormand-Prince)**: chooses its own step to keep the relative error below the tolerance, and shrinks it at close encounters. Best for chaotic or close-encounter problems; not symplectic, so energy drifts slowly over very long runs.
- **Softening length ε**: replaces r² by r² + ε² in the force and potential, so close passes stay finite. Standard in cluster simulations; zero means exact point masses.
- **Merge bodies that touch**: bodies closer than the merge radius combine into one, conserving mass and momentum. The energy this removes is booked, so the error plot shows only the integrator's error.
- **Centre-of-mass frame**: shifts everything so the total momentum and the centre of mass start at rest.
- **Log encounters closer than**: pairs whose separation has a minimum below this are listed. The automatic value is a tenth of the smallest starting separation.

## The method

Each body feels a = Σ G m_j (r_j − r_i) / (|r_j − r_i|² + ε²)^(3/2). Leapfrog advances velocity by half a step, position by a whole step, then velocity by half again. Yoshida's scheme applies leapfrog with step fractions w1, w0, w1 where w1 = 1/(2 − 2^(1/3)) and w0 = −2^(1/3) w1. Osculating elements come from the position and velocity of a body relative to the one it orbits: a from the specific energy, e from the eccentricity vector, i from the angular momentum. Forces are summed directly over all pairs, which costs about N² operations per step, fine for a few hundred bodies.

## Worked example

The figure-eight orbit (three unit masses, G = 1, Chenciner and Montgomery's starting values) repeats after a period of 6.32591398. The RK45 integrator at tolerance 10⁻¹² returns body A to x = −0.970004374 and y = 0.243087516 after one period, matching scipy's DOP853 at tolerance 10⁻¹³ to better than 10⁻⁸. For a Sun and a planet of 0.001 solar masses at a = 1 AU, e = 0.3, the Kepler period is √(1/1.001) = 0.99950 years and the simulated period agrees. In the Pythagorean problem, the positions at t = 8 match scipy to 10⁻⁷.

## Limits

REBOUND also offers the Wisdom-Holman WHFast and IAS15 integrators, a tree code for large N, collision detection with radii, general-relativity and other forces, and Python scripting. This page has three integrators (not WHFast or IAS15), direct summation up to 500 bodies, one merge radius for all bodies, and point-mass Newtonian gravity only: no tides, relativity or non-spherical bodies. Chaotic systems such as the Burrau problem cannot be predicted far ahead whatever the integrator; the numbers differ if you change the tolerance.

## FAQs

**Why does the energy error grow with the adaptive integrator?** RK45 is not symplectic, so it slowly loses energy on long runs. For long, smooth runs choose Yoshida or leapfrog.

**Why is the Moon's path odd in the Sun-centred view?** It loops around the Earth while the Earth moves around the Sun, so in the Sun's frame it follows a wavy but always concave path. Use "Centre on: Earth" to see it circle.

**How many steps do I need?** Start with about 100 per orbit for leapfrog and fewer for Yoshida; watch the energy error and halve the step if it is not small enough.

**Is anything sent anywhere?** No. The integration runs in a background thread in your browser and works offline.
