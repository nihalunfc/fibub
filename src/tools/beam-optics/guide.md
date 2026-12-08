---
name: Beam optics
num: 3956
shelf: science
code: T1657
section: nuclear-and-particle-physics
title: "Beam optics: FODO cells, Twiss functions, tune, dispersion and chromaticity online"
seoTitle: "Beam optics calculator: FODO, Twiss, tune, chromaticity"
seoDescription: "Free beam optics calculator: build a FODO cell or ring arc, get Twiss functions, tunes, dispersion, chromaticity, momentum compaction and beam size."
summary: "Type a line of drifts, quadrupoles, bends and sextupoles and get the Twiss (beta) functions, phase advance and tune, dispersion, natural chromaticity, momentum compaction and beam size, for a repeating cell or a beam line, with plots and CSV."
status: live
ads: true
order: 3956
icon: curve
works: offline
updated: 2026-12-08
related: [particle-drifts, relativistic-kinematics, invariant-mass, plasma-parameters, lorentz-motion]
sources:
  - "Courant and Snyder (1958), Theory of the alternating-gradient synchrotron, Annals of Physics 3, 1 (Twiss functions, the invariant, phase advance)."
  - "Wiedemann, Particle Accelerator Physics, 4th ed. (Springer, 2015), chapters 3 to 5 and 8 (transfer matrices, dispersion, natural chromaticity, momentum compaction); Lee, Accelerator Physics, 4th ed. (World Scientific, 2018)."
  - "Checked against an independent numpy implementation (eigen-decomposition of the one-cell matrix, a finite-difference tune slope for chromaticity, quadrature for momentum compaction), the analytic thin-lens FODO formulas and the exact uniform dipole ring (tests/research2/beam-optics.mjs). Not compared with MAD-X itself."
flow:
  - { icon: pencil, label: "Lattice" }
  - { icon: curve, label: "Twiss" }
  - { icon: wave, label: "Tune" }
  - { icon: chart, label: "Beam size" }
---

## What it does

A beam in an accelerator is steered and focused by magnets, and to first order its motion is described by two-by-two matrices, one for each magnet. This tool multiplies those matrices for a line you type, finds the beta functions that repeat from cell to cell, and reports everything people ask of a lattice program in the first week: phase advance and tune, dispersion, natural chromaticity, momentum compaction, and how big the beam is. It covers the everyday jobs people open MAD-X for when they are learning or sketching a lattice, and nothing else of that package.

You can work in two ways. For a ring or a repeating cell the tool finds the periodic solution (the beta functions that come back to themselves after one cell). For a transfer line you type the beta functions the beam has at the start and follow them through. Either way the plots update as you type. Next steps: sketch the magnets' effect on single particles with [[particle-drifts]] or [[lorentz-motion]], and turn the beam energy into a momentum and mass with [[relativistic-kinematics]].

## How to use it

1. Pick an example (a 90 degree FODO cell, a thin-lens FODO, an arc cell of a large proton collider with and without sextupoles, a quadrupole doublet in a transfer line) or type your own lines.
2. Each line is one element: its type, length in metres, strength and an optional name. Types: D drift, Q quadrupole, B sector bend, R rectangular bend, S sextupole, T thin quadrupole.
3. Choose "periodic solution" for a ring or cell, or "start from the Twiss functions I give" for a beam line and type the starting beta and alpha.
4. Set the beam: particle, momentum, normalised emittance and momentum spread. Read the numbers, the table of values at the end of each element and the figures. Copy the result, download the data as CSV, or save the figures as PNG, PDF or Word.

## What each setting does

- **Quadrupole strength k1** (1/m²): positive focuses horizontally and defocuses vertically; negative does the opposite. k1 = G / (B rho), the gradient in tesla per metre divided by the beam rigidity.
- **Bend angle** (milliradians): a dipole of length L and angle theta has bending radius rho = L / theta. A sector bend has square ends; a rectangular bend has ends parallel to each other, so each end is tilted by half the angle and adds a small focusing edge effect (no fringe-field correction).
- **Sextupole k2** (1/m³): it does nothing to the linear optics on the design orbit, but where the dispersion D is not zero it acts like a quadrupole whose strength grows with momentum offset, so it changes the chromaticity.
- **Thin quadrupole**: a lens of zero length with strength 1/f in 1/m.
- **Number of cells (ring builder)**: repeats the cell N times to close a ring. The results then add a ring block: circumference, the tunes Qx = N mu_x / 2 pi and Qy, the natural chromaticity of the whole ring (N times the cell value), the momentum compaction alpha_c and transition gamma, the trace of the one-turn matrix (the cell matrix to the power N), and warnings. A warning appears when |trace| is 2 or more in a plane (the motion is unstable and the beam is lost; no beta functions exist), when it is above 1.98 (nearly unstable), when a tune sits within 0.02 of an integer or half-integer, or when the bends do not add up to 360 degrees. **Plots show** switches the figures from one cell to the whole ring (up to 24 cells drawn).
- **Emittance and momentum spread**: the beam size is sigma = sqrt(epsilon beta + (D sigma_delta)^2), with the geometric emittance epsilon equal to the normalised emittance divided by beta times gamma.

## The method

In each plane the state (x, x', delta) is moved by a three-by-three matrix whose last column is the dispersion. A quadrupole of strength K = k1 gives cos(sqrt(K) L) and sin(sqrt(K) L) / sqrt(K) (cosh and sinh when K is negative); in a sector bend the horizontal focusing is K = 1/rho^2 and the matrix carries dispersion, while the vertical motion is a drift. For a cell with matrix M the stability condition is |trace M / 2| < 1; then cos mu = trace / 2, beta = M12 / sin mu, alpha = (M11 - M22) / (2 sin mu), and the periodic dispersion solves (I - M2) D = (M16, M26). The Twiss functions are carried through the line with the standard transformation, and the phase advance is the sum of atan(M12 / (beta M11 - alpha M12)) over the pieces. The natural chromaticity is

xi_x = -(1 / 4 pi) integral of beta_x [ (k1 + h^2)(1 - h D) - k2 D ] ds, xi_y = (1 / 4 pi) integral of beta_y [ k1 (1 - h D) - k2 D ] ds,

with h = 1/rho, and momentum compaction is alpha_c = (1 / C) integral of D h ds. Integrals use Simpson's rule on pieces no longer than about a fortieth of the line.

## Worked example

Take the first example: a half focusing quad (0.25 m), a 4.75 m drift, a defocusing quad (0.5 m), another 4.75 m drift and the second half of the focusing quad, with k = 0.5568 per square metre, a cell length of 10.5 m. The one-cell matrix has trace / 2 = -0.0001, so the phase advance is 90.007 degrees in both planes. The horizontal beta function at the centre of the focusing quad is 17.72 m (its maximum) and the vertical one there is 3.11 m (its minimum); at the defocusing quad they swap. Each cell adds a natural chromaticity of -0.3183 in both planes, so a ring of 40 such cells has xi = -12.7. For a 10 GeV/c proton with a normalised emittance of 2 mm mrad the geometric emittance is 188 nm and the beam is 1.82 mm wide (1 sigma) where the horizontal beta function is largest. All of these were checked against an independent numpy calculation.

Ring builder check: the LHC-like arc cell (example 3) repeated 205 times gives Qx = 51.248, Qy = 51.233, natural chromaticity -65.2 in x, momentum compaction 4.44e-4 (gamma_t = 47.4) and bends of 359.4 degrees (a closed ring to 0.2 %). The same numbers come out of a separate numpy script that multiplies the 3x3 matrices, and the thin-lens FODO example repeated 10 times gives Q = 1.368 from sin(mu/2) = L/(2f). A cell with k = 3 per square metre has trace -39.9 and is reported as unstable in both planes.

## Limits

The ring is N identical cells only: there are no different arc and straight sections, no dispersion suppressors and no insertions, so the absolute ring tune and alpha_c of a real machine need those added as extra elements in the cell. This is first-order (linear) optics of a single particle species in a flat machine. It has no coupling between the planes, no solenoids or skew magnets, no tracking and no second-order or chromatic matching, no fringe fields beyond the simple edge angle, no space charge, no radiation integrals and equilibrium emittance, no matching or fitting commands, and no read of MAD-X lattice files. Real MAD-X includes all that and many more element types; use it for production work. The chromaticity here comes from the integral above; a full code also includes higher orders and fringe effects.

## FAQs

**Why does it say the cell is not stable?** The trace of the one-cell matrix must be between -2 and 2 in both planes. Weaker or stronger quadrupoles, or shorter drifts, bring it back.

**What is a good phase advance for a FODO cell?** Anything from about 60 to 90 degrees is common; 90 degrees is used in many collider arcs (try the arc example). Larger phase advance means weaker beta swings per metre but stronger quadrupoles.

**Why is the vertical plane unstable in a ring of only bends?** A sector bend does nothing vertically, so a ring of sector bends has no vertical focusing. Weak focusing needs a field gradient, which this tool does not have; add quadrupoles.

**Is anything uploaded?** No. Everything is computed in your browser and works offline.
