---
name: Poincaré sections
num: 3342
shelf: science
code: T1319
section: classical-mechanics
title: "Poincaré sections: Hamiltonian chaos explorer (Hénon-Heiles, double pendulum, standard map)"
summary: "Click to launch orbits on a Poincaré section of Hénon-Heiles, a double pendulum, a three-body problem or your own Hamiltonian, with Lyapunov exponents, SALI and the chaotic share against energy."
status: live
ads: true
order: 3342
icon: orbit
works: offline
updated: 2026-12-07
related: [chaos-explorer, ode-solver, nbody-simulator, lagrangian-helper, coupled-oscillators, three-body, symplectic-maps]
sources:
  - "Hénon, M. and Heiles, C. (1964), The applicability of the third integral of motion: some numerical experiments, Astronomical Journal 69, 73."
  - "Chirikov, B. V. (1979), A universal instability of many-dimensional oscillator systems, Physics Reports 52, 263."
  - "Yoshida, H. (1990), Construction of higher order symplectic integrators, Physics Letters A 150, 262."
  - "Skokos, Ch. (2001), Alignment indices: a new, simple method for determining the ordered or chaotic nature of orbits, Journal of Physics A 34, 10029."
  - "Skokos, Ch., Bountis, T. C. and Antonopoulos, Ch. (2007), Geometrical properties of local dynamics in Hamiltonian systems: the generalized alignment index (GALI) method, Physica D 231, 30."
  - "Benettin, G., Galgani, L., Giorgilli, A. and Strelcyn, J.-M. (1980), Lyapunov characteristic exponents for smooth dynamical systems, Meccanica 15, 9."
flow:
  - { icon: sliders, label: "Pick system" }
  - { icon: pointer, label: "Click orbits" }
  - { icon: curve, label: "Read chaos" }
  - { icon: download, label: "Save" }
---

## What it does

A Poincaré section turns a tangle of motion into a picture. A system with two degrees of freedom and fixed energy lives on a three-dimensional surface; every time an orbit crosses a chosen plane in the forward direction you plot one point. A regular orbit draws a smooth closed curve, because it is wound round a torus. A chaotic orbit scatters points over an area. This tool does the everyday jobs people write a short script in Python or Mathematica for: Hénon-Heiles, a double pendulum, coupled quartic oscillators, the restricted three-body problem, the standard (Chirikov) map, or any Hamiltonian you type.

You click on the section to start an orbit there; the energy decides the momentum. Each orbit gets a colour, a Lyapunov exponent, and the SALI and GALI indicators that say whether it is regular or chaotic. Related tools: [[chaos-explorer]] shows one orbit at a time, [[ode-solver]] integrates general equations, and [[nbody-simulator]] follows many bodies.

## How to use it

1. Pick an **Example** (Hénon-Heiles at E = 1/8 loads first) or a **System** and set the **energy** with the slider. The grey area is where motion is possible.
2. Click on the section to start an orbit, or press **Add 12 orbits** to scatter some. **Drag a box** to zoom in, then click inside it to add orbits close together.
3. Switch **Colour by** to "Chaos verdict" to see regular (blue) and chaotic (orange) orbits at a glance.
4. Read the table: points plotted, Lyapunov exponent, SALI, GALI₂ and the energy error. Click a row to highlight the orbit and see SALI against time.
5. **Chaotic share against energy** (or against K for the map) runs a grid of orbits at several values and plots how much of the section is chaotic.

## What each setting does

- **Energy**: the value of H on the orbit. Raising it usually turns islands into chaos. For the three-body problem the slider shows the Jacobi constant C = -2H.
- **Crossings per orbit** and **longest run**: an orbit stops when it has this many section points or this much time. More points show finer structure.
- **Step size h** and **integrator**: Yoshida's sixth-order symplectic method is used when H = T(p) + V(q); otherwise a three-stage Gauss-Legendre method of order six. Both keep the energy error tiny over long runs (shown per orbit).
- **My own Hamiltonian**: use q1, q2, p1, p2. Derivatives are computed by fourth-order finite differences, accurate to about 1e-10. Choose which coordinate to cut and at what value.
- **Standard map**: p' = p + K sin q, q' = q + p', with both taken modulo 2π; K is the kick strength.

## The method

Orbits follow Hamilton's equations. After each step the code checks whether the cut coordinate crossed its value upward; the crossing is located by Newton iteration on the step size so the section point is exact to machine precision (the stepping itself continues undisturbed). The largest Lyapunov exponent is measured with a nearby shadow orbit that is rescaled every time unit (Benettin). SALI is the smaller of |w1 + w2| and |w1 - w2| for two unit deviation vectors; GALI₂ is the sine of the angle between them. A chaotic orbit drives both to zero exponentially (below 1e-6 here), while a regular orbit keeps them near 1. The verdict combines SALI with the Lyapunov exponent; the chaotic share counts the chaotic fraction of a grid of start points.

## Worked example

Hénon-Heiles has H = (px² + py²)/2 + (x² + y²)/2 + x²y - y³/3 and escapes above E = 1/6. At E = 1/12 almost the whole section is smooth curves and the orbit started at y = 0.1, py = 0 has λ = 0.0015, SALI = 0.83: regular. Near E = 1/6 the orbit started at y = -0.3, py = 0 has λ = 0.147 and SALI about 1e-6: chaotic. The share of chaotic start points rises from 0 at E = 1/12 to about 0.5 at E = 1/8 and 0.97 just below 1/6. In the standard map an orbit started at the golden-mean momentum has λ of order 1e-4 (regular) for K = 0.5 and λ = 0.15 at K = 1.1; the last invariant torus breaks at K = 0.9716.

## Limits

- Two degrees of freedom only (a 3D energy surface and a 2D section). Higher dimensions need other tools.
- One section plane at a time, with the cut coordinate crossed upward. No automatic search for periodic orbits or their stability.
- GALI is computed for order 2 only (the two-vector version, equivalent to SALI information); higher-order GALI is not included.
- The chaotic share is a grid estimate over start points in the allowed region, not an exact area, and weakly chaotic or sticky orbits can be called regular on short runs.
- Typed Hamiltonians must be smooth; very stiff ones need a smaller step.

## FAQs

**What are those closed curves?** Each is one regular orbit wound on a torus; its points fall on a curve. Islands are separate families of orbits, around a stable periodic orbit.

**What does "unsure" mean?** The indicators disagree or the run was too short. Increase the longest run.

**Why do I only see points where the grey region is?** Energy conservation: a point outside the grey area would need imaginary momentum.

**Can I trust the energy?** Every orbit shows its largest energy error; if it exceeds about 1e-8, lower the step size.
