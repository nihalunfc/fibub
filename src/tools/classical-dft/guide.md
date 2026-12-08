---
name: Classical DFT
num: 4376
shelf: science
code: T2076
section: thermodynamics-and-statistical-physics
title: "Classical density functional theory: fluid density profiles at walls, in pores and at interfaces"
summary: "Solve a fluid next to a wall, inside a slit pore or at a liquid-vapour interface with classical density functional theory: exact hard rods, Rosenfeld and White Bear hard spheres, and a mean-field Lennard-Jones attraction, with density profiles, contact theorem, adsorption and surface tension."
status: live
ads: true
order: 4316
icon: sliders
works: offline
seoTitle: "Classical DFT: fluid density profile at a wall"
updated: 2026-12-08
related: [molecular-dynamics, lattice-monte-carlo, real-gas-calculator, partition-function, capillary-rise, ising-model]
sources:
  - "Hard rods: Percus, J. K. (1976), Journal of Statistical Physics 15, 505 (exact functional); the wall profile is the Tonks gas result."
  - "Hard spheres: Rosenfeld, Y. (1989), Physical Review Letters 63, 980; Roth, R. et al. (2002), Journal of Physics: Condensed Matter 14, 12063 (White Bear); Hansen-Goos, H. and Roth, R. (2006), Journal of Physics: Condensed Matter 18, 8413 (White Bear mark II, formulas taken from arXiv cond-mat/0606658)."
  - "Review: Roth, R. (2010), Journal of Physics: Condensed Matter 22, 063102. Carnahan, N. F. and Starling, K. E. (1969), Journal of Chemical Physics 51, 635."
  - "Checked against scipy: the exact hard-rod profile (gamma densities), chemical potentials by quad of the Carnahan-Starling and Percus-Yevick pressures, and a mean-field vapour-liquid coexistence by brentq."
flow:
  - { icon: sliders, label: "Fluid" }
  - { icon: wave, label: "Solve" }
  - { icon: curve, label: "Profile" }
  - { icon: check, label: "Check" }
---

## What it does

Classical density functional theory (DFT) finds the density profile of a fluid whose particles feel a wall or a neighbour: a single function, the grand potential, is made as small as possible over every possible density profile rho(z). It is the everyday workhorse of statistical physicists who study adsorption, wetting, confinement and surface tension, and the job people write their own code for or open a research code such as the open-source classicalDFT packages for. This tool does the one-dimensional case, the slab geometry where the density only changes with distance z from a wall, in your browser with nothing sent anywhere.

Five situations are built in. Hard rods on a line use Percus's exact functional, so the answer can be compared with a textbook formula. Hard spheres at a hard wall, in a slit pore between two walls, use fundamental measure theory (FMT): Rosenfeld's original, the White Bear version that gives the Carnahan-Starling pressure, and White Bear mark II. Adding a mean-field Lennard-Jones attraction gives a fluid that can condense: it adsorbs onto an attractive wall and has a free liquid-vapour interface with a surface tension. For the step before this, simulate the same fluid with [[molecular-dynamics]] or [[lattice-monte-carlo]]; for the bulk equation of state see the [[real-gas-calculator]].

## How to use it

1. Pick a situation. The result appears at once and updates a moment after you stop typing.
2. Set the bulk density (or, for the attractive fluid, the temperature T* = kT/epsilon and the pressure as a fraction of the saturation pressure).
3. Read the density profile, the contact value against the bulk pressure, the adsorption and the tension.
4. Press Adsorption isotherm to sweep the pressure up to saturation, or Coexistence curve to trace the vapour and liquid densities against temperature and find the mean-field critical temperature.
5. Copy the result, or download the profile as CSV and the figures as PNG, PDF or Word.

## What each setting does

- **Situation**: which problem is solved (see above).
- **Functional**: Rosenfeld's original gives the Percus-Yevick pressure; White Bear and White Bear mark II give the more accurate Carnahan-Starling pressure; mark II also improves the force on the surface at high density.
- **Bulk density**: the density of the reservoir the system is connected to, in units of the particle diameter d (the density of spheres is rho d^3, and of rods rho d).
- **Pore width H**: distance between the two hard walls, in diameters.
- **T* and p/p_sat**: for the attractive fluid, the temperature in units of epsilon/k, and how close the reservoir vapour is to condensing. At 1 the wall is wet by a thick liquid film when it attracts strongly.
- **Wall attraction**: depth of a 9-3 Lennard-Jones wall potential in kT; 0 leaves a purely hard wall.
- **Grid cells per diameter**: finer grids reduce the discretisation error (about one part in a thousand at 48 cells for the contact theorem) but take longer.

## The method

The grand potential is Omega[rho] = F_id + F_ex + integral of rho(V - mu). Setting its derivative to zero gives rho(z) = rho_b exp(-V(z) - [dF_ex/drho(z) - mu_ex,b]), with kT = 1. For hard rods F_ex = -integral of n0 ln(1 - n1) with n1 the density averaged over one rod length and n0 the mean of the densities half a length away on each side. For hard spheres F_ex is the integral of a function of four weighted densities n3 (volume), n2 (surface), nv2 (vector) and their derived n1, n0; in planar geometry the weights are simple polynomials in the distance. The attraction is the mean-field term one half of the double integral of rho rho' u_att, with the Weeks-Chandler-Andersen split of the Lennard-Jones potential and a 5 sigma cut-off. The equation is solved by Picard iteration with Anderson mixing; a free interface is pinned by fixing its middle density. The same discretised operators give the bulk pressure, so the contact theorem rho(contact) = beta P is a real check of the numerics.

## Worked example

Hard spheres at a hard wall, bulk density rho d^3 = 0.7 (packing fraction 0.37), White Bear mark II, 96 cells per diameter. The functional's bulk pressure is 3.997 kT/d^3 (Carnahan-Starling: 3.997), and the contact density comes out 3.995, a difference of 0.04 %, as the contact theorem requires. The adsorption measured from the wall plane is -0.117 d^-2 (spheres are excluded from the first half diameter) and the wall-fluid tension is 0.935 kT/d^2. Switching to Rosenfeld's original raises the bulk pressure to 4.133. For hard rods at density 0.5 the contact density is 1.000, equal to rho/(1 - rho), and the dots lie on the exact curve.

## Limits

Real research codes such as full three-dimensional classicalDFT packages handle any geometry, mixtures, charged particles and a proper treatment of attraction beyond mean field; this tool is planar and one-component, and its attraction ignores correlations, so critical temperatures are overestimated and the liquid-vapour tension is the van der Waals mean-field value. FMT describes the fluid, not the crystal, and fails to converge near freezing (about rho d^3 = 0.95). Discretisation error is first order in the grid spacing for integrated quantities such as the adsorption.

## FAQs

**Why is the contact density equal to the pressure?** For a hard wall the force on the wall comes only from particles touching it, so the density at contact (in kT per volume) is the pressure. It is exact for the true fluid and for any consistent functional, which is why it is a good test.

**Why does the profile start at 0.5?** The wall is at z = 0 and the centres of spheres of diameter 1 cannot come closer than half a diameter.

**What does a slit pore show?** The difference between the pressure the walls feel inside the pore and the bulk pressure is the solvation force: it oscillates with the pore width as layers of particles fit or do not fit between the walls.

**Why does it say there is no coexistence?** Above the mean-field critical temperature the attractive fluid has only one fluid phase. Lower T*.
