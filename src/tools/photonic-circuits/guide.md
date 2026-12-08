---
name: Photonic circuits
num: 4245
shelf: science
code: T1945
section: quantum-mechanics
title: "Photonic circuits: Hong-Ou-Mandel, boson sampling and Clements mesh decomposition online"
summary: "Linear-optics quantum circuits: the Hong-Ou-Mandel dip, Mach-Zehnder fringes for one or more photons, boson-sampling probabilities from permanents, and the Reck and Clements decomposition of any unitary into Mach-Zehnder interferometers."
seoTitle: "Photonic circuits: free linear-optics quantum tool"
seoDescription: "Free photonic circuit tool: Hong-Ou-Mandel dip, Mach-Zehnder, boson sampling permanents and Reck or Clements mesh decomposition."
status: live
ads: true
order: 4245
icon: curve
works: offline
updated: 2026-12-08
related: [quantum-circuit, wigner-function, quantum-dynamics, photonic-bands, nonlinear-optics]
sources:
  - "Hong, C. K., Ou, Z. Y. and Mandel, L. (1987), Measurement of subpicosecond time intervals between two photons by interference, Phys. Rev. Lett. 59, 2044. Aaronson, S. and Arkhipov, A. (2013), The computational complexity of linear optics, Theory of Computing 9, 143. Reck, M., Zeilinger, A., Bernstein, H. J. and Bertani, P. (1994), Experimental realization of any discrete unitary operator, Phys. Rev. Lett. 73, 58. Clements, W. R., Humphreys, P. C., Metcalf, B. J., Kolthammer, W. S. and Walmsley, I. A. (2016), Optimal design for universal multiport interferometers, Optica 3, 1460. Glynn, D. G. (2010), The permanent of a square matrix, European J. Combinatorics 31, 1887."
  - "Paper checks: Goubault de Brugière et al. (2025, arXiv:2504.06059) mesh sizes and depths; DiBrita and Galvez (2023, arXiv:2301.07161) dip width. Checks: permanents and Fock probabilities against numpy brute-force sums over permutations, Mach-Zehnder matrices, the Gaussian overlap against scipy.quad, and exact reconstruction of random, Fourier and degenerate unitaries by both decompositions. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: curve, label: "Calculate" }
  - { icon: check, label: "Read" }
  - { icon: copy, label: "Copy" }
---

## What it does

In linear optics, photons pass through beam splitters and phase shifters, and everything they do is set by one unitary matrix U that mixes the modes. Single photons behave like waves; several identical photons interfere in ways no classical picture reproduces, and the probabilities involve permanents of sub-matrices of U. This is the everyday toolbox for the quantum-photonics jobs people open packages such as Strawberry Fields or Perceval for: designing a Hong-Ou-Mandel test, scanning an interferometer, counting boson-sampling outcomes and programming a mesh of interferometers.

Four experiments are included. The Hong-Ou-Mandel dip gives the coincidence rate against delay from the wavelength, bandwidth and mode overlap of the photons. The Mach-Zehnder scan plots every output probability against the phase for any input of up to six photons. Boson sampling lists the exact output distribution of a random, Fourier, shift or typed-in unitary, next to the distinguishable-photon answer, and samples shots from it. The decomposition tab turns a unitary into the Clements or Reck mesh of interferometers with the angle for each. For general gate-model circuits use the [[quantum-circuit]] simulator, for continuous-variable states the [[wigner-function]] tool, and for time evolution [[quantum-dynamics]].

## How to use it

1. Pick the experiment. Each has its own inputs and the result shows at once.
2. Hong-Ou-Mandel: set the splitter reflectivity R, the wavelength and bandwidth, and the mode overlap.
3. Mach-Zehnder: set the photons in each input and the two splitters.
4. Boson sampling and decomposition: choose the modes, the unitary (random with a seed, Fourier, cyclic shift or your own matrix written like 0.5+0.5i), then photons or mesh type.
5. Copy the result, download CSV, or save the figure as PNG or SVG.

## What each setting does

- **Reflectivity R**: power reflection of the splitter; 0.5 is balanced.
- **Mode overlap**: how identical the two photons are in polarisation, space and spectrum; it sets the dip depth.
- **Bandwidth and spectrum shape**: the wider the spectrum, the narrower the dip. A Gaussian spectrum gives a dip width of about 0.62 λ²/(cΔλ); a flat-top (interference-filter) spectrum gives a sinc² dip of width 0.886 λ²/(cΔλ): for a 30 nm filter at 810 nm that is 19 µm, between the 18 µm measured and 22 µm calculated in DiBrita and Galvez (2023).
- **Input occupations**: photons per mode, for example 1 1 1 0 0 0.
- **Mesh**: Clements is rectangular with equal path lengths and depth N; Reck is triangular with depth 2N − 3. Both use N(N − 1)/2 interferometers.

## Worked example

At 810 nm with 3 nm bandwidth, identical photons on a 50:50 splitter give a dip of width 455 fs (136 µm of path) from 0.5 down to zero; with mode overlap 0.95 the floor is 0.025 (visibility 95%). With R = 0.3 and identical photons the coincidence rate is (T − R)² = 0.16. In the Fourier-phase-Fourier network on 4 modes, one photon in each of modes 1 and 2 reaches output (0, 1, 0, 1) with probability 0.009374 and the bunched output (2, 0, 0, 0) with 0.025237, equal to numpy's permanent sums. An 8-mode random unitary needs 28 interferometers: depth 8 for Clements, 13 for Reck, both rebuilding it to about 1e-15.

## Limits

Photon loss, detector inefficiency, partial distinguishability beyond a single overlap number, squeezed light and Gaussian boson sampling are not modelled; the output distribution is enumerated exactly, so it is limited to 7 photons and 8000 outcomes. Fully fabricated chips also need the mapping from θ and φ to heater voltages, which depends on the device.

## FAQs

**Why does the (1,1) output vanish in the HOM dip?** The two paths that lead to one photon in each output cancel for identical photons at 50:50; the amplitudes have opposite signs.

**What is the permanent?** Like the determinant but with every sign plus. Computing it is hard in general, which is why boson sampling is believed hard for classical computers.

**Are the angles the same as on a real chip?** The tool uses the mathematical element T(θ, φ) of Clements et al.; the table also gives the internal phase 2θ of a Mach-Zehnder made from two 50:50 couplers.
