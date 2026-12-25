---
name: Nucleation theory
num: 4420
shelf: science
code: T2120
section: phase-and-thermal-behaviour
title: "Nucleation theory: critical radius, barrier and rate online"
summary: "Classical nucleation theory for droplets from vapour and crystals from a melt or solution: critical radius, barrier, Zeldovich factor, rate, surface (contact angle) effects and waiting time, plus Avrami fits and Ostwald ripening."
status: live
ads: true
order: 4420
icon: sliders
works: offline
updated: 2026-12-08
related: [phase-diagram-calculator, crystallisation-screen, cooling-curves, phase-field, kinetic-monte-carlo, curve-fitter]
sources:
  - "Becker and Doring (1935), Ann. Phys. 416, 719; Zeldovich (1943), Acta Physicochim. URSS 18, 1; Turnbull and Fisher (1949), J. Chem. Phys. 17, 71; Turnbull (1950), J. Chem. Phys. 18, 769 (interfacial energy rule); Kashchiev (2000), Nucleation: Basic Theory with Applications; Avrami (1939-1941), J. Chem. Phys. 7-9; Lifshitz and Slyozov (1961), J. Phys. Chem. Solids 19, 35; Wagner (1961), Z. Elektrochem. 65, 581. Data: water at 20 C (surface tension 72.8 mN/m, vapour pressure 2.339 kPa) and copper (melting point 1357.77 K, heat of fusion 13.26 kJ/mol, liquid density 8.02 g/cm3) from standard reference tables. The vapour rate was checked against the Becker-Doring closed form and the melt rate against an independent numpy evaluation. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick system" }
  - { icon: flask, label: "Set S or T" }
  - { icon: curve, label: "See rate" }
  - { icon: check, label: "Fit Avrami" }
---

## What it does

This tool does the everyday jobs people use a nucleation spreadsheet or a few pages of a materials textbook for. Choose where the new phase forms: droplets in a supersaturated vapour, crystals in an undercooled melt, or crystals in a supersaturated solution. It gives the critical radius r*, the number of molecules in the critical nucleus, the barrier in units of kT, the Zeldovich factor, the rate of nucleation per cubic metre per second, the supersaturation or temperature at which one nucleus per cubic centimetre per second appears, and how long you wait for the first nucleus in a sample of your size. A contact-angle box shows how a foreign surface lowers the barrier.

Below that are the two usual follow-ups: Avrami (JMAK) kinetics, with a fit to pasted fraction-against-time data, and Ostwald ripening, where big particles grow at the cost of small ones. For the phase boundaries themselves, see [[phase-diagram-calculator]]; for crystal screening, see [[crystallisation-screen]]; for fitting other kinetics, see [[reaction-kinetics-fitter]].

## How to use it

1. Pick an example (water vapour, supercooled water, liquid copper, or an illustrative solution) or choose "My own system" and type your numbers. Results update as you type.
2. Set the supersaturation S (vapour, solution) or the temperature (melt). Watch the barrier, the rate and the figure of free energy against radius.
3. Add a contact angle below 180 degrees to see the lower barrier on a surface.
4. In section 2 paste time and fraction transformed to get the Avrami exponent n and constant K, or set a growth rate and nucleation rate to predict them.
5. In section 3 type diffusion data to see how fast the mean radius grows.

## What each setting does

- **Interfacial energy**: the energy per area of the surface between the new phase and the old. The rate depends on its cube inside an exponential, so a 10 % change moves the rate by many orders of magnitude.
- **Supersaturation S**: the pressure (or concentration) divided by its equilibrium value. The driving force per molecule is kT ln S.
- **Melting point and enthalpy of fusion**: set the driving force of a melt, Turnbull's form dmu = dHf (Tm - T) / Tm.
- **Attachment barrier**: the energy a molecule needs to join the cluster. At zero the rate keeps rising as you cool; above zero it turns over, as in glass formers.
- **Contact angle**: 180 degrees means no surface. Small angles mean good wetting and a much lower barrier.

## The method

A spherical cluster of radius r costs 4 pi r^2 gamma at its surface and gains (4/3) pi r^3 dmu / v in its bulk, v being the volume per molecule. The maximum is at r* = 2 gamma v / dmu with barrier dG* = 16 pi gamma^3 v^2 / (3 dmu^2) = n* dmu / 2. The Zeldovich factor is Z = sqrt(dG* / (3 pi kT)) / n*. The rate is J = Z f* N exp(-dG* / kT), where N is the number of monomers per unit volume and f* the rate at which molecules join a critical cluster: from a vapour the kinetic flux onto its surface, p S 4 pi r*^2 / sqrt(2 pi m kT), which gives exactly the Becker-Doring formula; from a melt or solution the number of surface sites times (kT/h) exp(-Eattach/kT). On a surface the barrier is multiplied by f(theta) = (2 + cos theta)(1 - cos theta)^2 / 4. For JMAK, X = 1 - exp(-K t^n); steady nucleation in d dimensions gives n = d + 1 and, for example in 3D, K = pi J u^3 / 3, while nucleation at fixed sites gives n = d. Diffusion-controlled ripening follows <r>^3 - <r0>^3 = K t with K = 8 gamma D c V^2 / (9 R T).

## Worked example

Water vapour at 20 C (surface tension 72.8 mN/m, saturation pressure 2339 Pa, density 998.2 kg/m3) at S = 4 gives r* = 0.778 nm, a barrier of 45.6 kT and J = 3.2 x 10^12 per m3 per second; one drop per cm3 per second needs S = 3.34 (python Becker-Doring check). Liquid copper at 1100 K, with the interfacial energy 0.178 J/m2 from Turnbull's rule (alpha = 0.45), has r* = 1.12 nm, 446 atoms in the nucleus, Z = 0.0057 and J = 6.0 x 10^15 per m3 per second; one nucleus per cm3 per second needs an undercooling of about 216 K. Data generated from X = 1 - exp(-K t^n) with K = 0.01 and n = 2.5 (X = 0.428 at t = 5) come back from the Avrami fit as exactly those two numbers.

## Limits

Classical theory treats a tiny cluster as a piece of bulk with a flat-surface interfacial energy, which is its weak point: real rates can differ by many orders of magnitude, and the interfacial energy is usually fitted. It has no multi-step or two-step pathways, no density-functional or simulation methods (packages such as LAMMPS, or the code behind seeding studies, do those), no transient nucleation or shape of the nucleus. Heterogeneous rates here only change the barrier, not the number of available surface sites.

## FAQs

**Why does nucleation seem to switch on suddenly?** The barrier falls roughly as 1 / (ln S)^2 and the rate is exponential in it, so the rate climbs by many orders of magnitude over a small change in S.

**What is the 1 per cm3 per second line?** A convention for an observable onset in cloud chambers and droplet experiments. Change it in your head for your sample using the waiting time.

**Is my data uploaded?** No. Everything runs in your browser and works offline.
