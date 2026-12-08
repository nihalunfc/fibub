---
name: Phonon transport
num: 4336
shelf: science
code: T2036
section: condensed-matter-physics
title: "Phonon transport: lattice thermal conductivity, nanowire size effect and mean free path accumulation"
seoTitle: "Lattice thermal conductivity calculator (phonons)"
summary: "Calculate the lattice thermal conductivity of a crystal against temperature with the Callaway and Holland relaxation-time model: Umklapp, isotope, boundary and normal scattering, nanowire and film size effects, and which mean free paths carry the heat."
status: live
ads: true
order: 4336
icon: sliders
works: offline
updated: 2026-12-08
related: [phonon-dispersion, heat-capacity-fitter, heat-conduction, band-structure, carrier-concentration]
sources:
  - "Callaway, J. (1959), Model for lattice thermal conductivity at low temperatures, Phys. Rev. 113, 1046. Holland, M. G. (1963), Analysis of lattice thermal conductivity, Phys. Rev. 132, 2461."
  - "Klemens, P. G. (1955), The scattering of low-frequency lattice waves by static imperfections, Proc. Phys. Soc. A 68, 1113; Tamura, S. (1983), Isotope scattering of dispersive phonons in Ge, Phys. Rev. B 27, 858; Casimir, H. B. G. (1938), Physica 5, 495; Ziman, J. M. (1960), Electrons and Phonons."
  - "Silicon and germanium elastic constants and densities: Ioffe Institute NSM archive (ioffe.ru/SVA/NSM/Semicond/Si and /Ge, mechanical properties). Room-temperature conductivity of natural silicon, about 148 W/m/K: Glassbrenner and Slack (1964), Phys. Rev. 134, A1058."
  - "Checked against an independent scipy.integrate.quad implementation of the same integrals (Callaway's dimensionless x form for linear dispersion, a linear-q quadrature for the sine dispersion) and the Casimir low-temperature limit, written for the tests."
flow:
  - { icon: sliders, label: "Material" }
  - { icon: flask, label: "Scattering" }
  - { icon: curve, label: "κ(T)" }
  - { icon: check, label: "Size effect" }
---

## What it does

Heat in an insulator or a semiconductor is carried by lattice vibrations, quantised as phonons. How well a crystal conducts depends on how far phonons travel before something scatters them: other phonons (Umklapp and normal processes), isotopes of different mass, defects, and the surface of the sample. This tool solves the phonon Boltzmann equation in the relaxation-time approximation, the model people usually write a short script for when they want a first estimate of lattice thermal conductivity, and plots the answer against temperature, against sample size, and against phonon mean free path. It does the everyday jobs that the Callaway and Holland papers set out, without any data from first-principles codes.

Pick an example (silicon, germanium, a silicon nanowire, a thin film, a plain Debye solid), change any number, and the curves update. Compare with [[phonon-dispersion]] if you want the real band structure of a spring model instead of an isotropic sine or linear dispersion, and fit the phonon part of a measured heat capacity with the [[heat-capacity-fitter]], or follow the heat through a solid with the [[heat-conduction|heat conduction solver]].

## How to use it

1. Choose an **example**, or type your own branches. Each line is a name, the low-wavevector sound speed in m/s and how many branches share it: `LA 8430 1` and `TA 5840 2` for silicon (one longitudinal, two transverse).
2. Give the **lattice constant** and **atoms per cubic cell** (8 for diamond-structure silicon). The atom density follows, and with it the Debye wave vector that ends every branch.
3. Choose the **dispersion**. Linear (Debye) keeps the speed constant up to the cut-off. The sine (Born-von Karman) form is a better approximation for real crystals: the group velocity falls to zero at the zone edge.
4. Fill in the scattering. Umklapp strength B and temperature theta set the rate B w^2 T exp(-theta / aT); a = 3 is the usual choice. Paste the **isotope masses and fractions** to get the isotope scattering (the tool computes the mass-disorder strength Gamma). B_N is the strength of normal processes, which conserve crystal momentum and do not resist heat flow on their own; Callaway's correction adds back their redistributing effect. Leave B_N at 0 for the plain single-mode relaxation-time result.
5. Choose the **sample**: bulk, a round wire (Casimir length equals its diameter), a square wire (1.12 times the side) or a film (its thickness, for heat flowing in the plane). **Specularity p** is the chance that a phonon reflects like a mirror instead of scattering diffusely; p = 0 is a rough surface.
6. **Fit Umklapp to a measurement**: type a measured conductivity and the temperature, and the tool finds the B that reproduces it for your sample, which is how the examples were made.

## The method

Each branch s contributes kappa_s = 1/(6 pi^2) times the integral of C(w) v^2 tau q^2 dq, where C is the heat capacity of one mode, k_B x^2 e^x / (e^x - 1)^2 with x = hbar w / k_B T, v the group velocity and tau the combined lifetime. Matthiessen's rule adds the rates: 1/tau = 1/tau_U + 1/tau_I + 1/tau_B (+ 1/tau_N). The rates are B w^2 T exp(-theta/aT) for Umklapp, A w^4 for isotopes with A = Gamma V0 / (4 pi vbar^3), and (v/L)(1-p)/(1+p) for the surface. With normal processes the tool adds Callaway's term kappa_2 = hbar T N^2 / (6 pi^2 D) built from the same integrals. The cumulative plot sorts all modes by their mean free path v tau without the surface and adds up their share of kappa.

## Worked example

Natural silicon (a = 5.431 angstrom, 8 atoms per cell, so n = 4.996e28 per m^3): the elastic constants C11 = 166, C44 = 79.6 GPa and density 2329 kg/m^3 give sound speeds near 8430 m/s (longitudinal) and 5840 m/s (transverse). The three isotopes of silicon (27.977, 28.976 and 29.974 u with fractions 0.92223, 0.04685, 0.03092) give Gamma = 2.007e-4, matching the value usually quoted. Fitting the Umklapp strength to 148 W/m/K at 300 K for a 5 mm rod gives B = 2.37e-19 s/K. The same silicon as a 100 nm rough wire then conducts about 48 W/m/K at 300 K, about a third of the bulk value; every number here was checked in Node and against scipy.

## Limits

This is an isotropic, single-band relaxation-time model with fitted scattering strengths. It does not compute real phonon bands, anharmonic force constants or three-phonon phase space as full first-principles Boltzmann solvers do, so it cannot predict a new material, only reproduce and extrapolate measured ones. Optical phonons, anisotropy, dislocations, grain boundaries and the exact Fuchs-Sondheimer thin-film solution are not included; the film example uses the simple Casimir length and overestimates the reduction at large size. Low-temperature peaks depend strongly on sample size and surface, so quote the size when you compare with data.

## FAQs

**Why does the conductivity fall as 1/T at high temperature?** More phonons are present, so Umklapp collisions become more frequent.

**Why do nanowires conduct less?** Phonons with mean free paths longer than the wire are scattered by its surface; the accumulation figure shows how much of the heat that is.

**What does the median mean free path tell me?** Half of the bulk conductivity comes from phonons with shorter paths. A film or grain thinner than that loses a large share.

**Is this the same as a full ab initio calculation?** No. It is the model fitted to a single measurement, the way Callaway and Holland used it.
