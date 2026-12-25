---
name: Molecular dynamics
num: 3333
shelf: science
code: T1310
section: thermodynamics-and-statistical-physics
title: "Molecular dynamics: Lennard-Jones simulation online (2D and 3D, NVE, NVT, NPT)"
summary: "Run a Lennard-Jones molecular dynamics simulation in your browser: gas, liquid, crystal melting or a mixture, with live view, energies, temperature, pressure, g(r), diffusion and heat capacity."
status: live
ads: false
order: 3333
icon: sliders
works: offline
updated: 2026-12-07
related: [ising-model, random-walk-diffusion, kinetic-theory, real-gas-calculator, partition-function, quantum-statistics, hartree-fock, classical-dft, rarefied-gas, free-energy-methods, reaction-paths]
sources:
  - "Verlet, L. (1967), Computer experiments on classical fluids I, Phys. Rev. 159, 98."
  - "Allen, M. P. and Tildesley, D. J., Computer Simulation of Liquids (2nd ed., Oxford University Press, 2017)."
  - "Frenkel, D. and Smit, B., Understanding Molecular Simulation (2nd ed., Academic Press, 2002)."
  - "Berendsen, H. J. C. et al. (1984), Molecular dynamics with coupling to an external bath, J. Chem. Phys. 81, 3684."
  - "Martyna, G. J., Klein, M. L. and Tuckerman, M. (1992), Nose-Hoover chains, J. Chem. Phys. 97, 2635."
  - "Lebowitz, J. L., Percus, J. K. and Verlet, L. (1967), Ensemble dependence of fluctuations, Phys. Rev. 153, 250."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: curve, label: "Run" }
  - { icon: table, label: "Measure" }
  - { icon: download, label: "Save" }
---

## Molecular dynamics you can run in a browser tab

Molecular dynamics (MD) follows particles by integrating Newton's equations step by step. This tool covers the basics people open LAMMPS for when they are learning or prototyping: Lennard-Jones particles in a periodic box, in 2D or 3D, with a choice of ensembles, a live view, and the standard measurements (energy, temperature, pressure, radial distribution function, diffusion, heat capacity). It runs in a background worker, so the page stays responsive and Stop always works. Nothing is uploaded.

It is a teaching and prototyping tool, not a production code: up to 1200 particles, one pair potential, no molecules or long-range electrostatics. The maths lives in plain TypeScript and is checked against brute-force sums, a numerical second virial coefficient and textbook identities. To compare with a lattice model use the [[ising-model]]; for a single particle's random path see [[random-walk-diffusion]]; for the gas-law theory behind the pressure see [[kinetic-theory]].

## How to use it

1. Pick an **Example**: a dilute gas, a liquid near the triple point, a crystal to melt, a mixture that separates, or a 3D argon-like liquid. The run starts at once.
2. Watch the **live view** and the numbers under it. Slide **Temperature** while it runs: heating the crystal example from 0.1 to about 0.7 melts it (g(r) loses its sharp peaks, the MSD starts to grow).
3. Open **Settings** to change dimensions, particle number, density, start (lattice or random), the ensemble and the second species. Changing size, density, start or mixture restarts the run; thermostat settings apply live.
4. **Reset averages** after the system has settled, so the heat capacity and g(r) leave out the start-up. **Pause** and **Run** stop and resume.
5. **Download** the data as CSV, the current frame or the recorded trajectory as XYZ (open it in OVITO or VMD), or the figures as an image, PDF or Word file. **Import a frame (XYZ)** starts a run from your own positions.

## What each setting does

- **NVE**: constant energy; the total energy should stay flat (a check that the integrator works).
- **Berendsen**: rescales speeds toward the target T. Correct average temperature, wrong fluctuations.
- **Langevin**: random kicks plus friction (gamma) give correct canonical fluctuations and also model a solvent; dynamics are damped.
- **Nose-Hoover**: a deterministic thermostat with a time constant tau; correct fluctuations for a well-mixed system. Its conserved quantity is checked in the tests.
- **NPT**: Berendsen thermostat and barostat; the box size changes to reach the target pressure.
- **Time step dt**: 0.005 is safe for LJ; much larger values break energy conservation.
- **Cutoff**: pair forces are cut at this many sigma and the potential is shifted to zero there. There is no tail correction, so the pressure differs slightly from a long-range value.
- **Second species B**: set the fraction, its epsilon, sigma and mass. The A-B parameters follow Lorentz-Berthelot, scaled by the A-B multiplier.

## The method

Reduced units: epsilon, sigma, the mass of A and Boltzmann's constant are 1. The pair potential is u(r) = 4 eps [(sigma/r)^12 - (sigma/r)^6], shifted so that u(rc) = 0. Forces use a cell list (cells at least rc wide) with the minimum image convention. Velocity Verlet advances positions and velocities. Temperature is 2 KE / (d (N-1)), the pressure is P = (2 KE + sum of r.f over pairs) / (d V), g(r) is a pair-distance histogram divided by the ideal-gas count, the MSD is averaged over many time origins and the diffusion coefficient is D = slope / (2 d). The heat capacity comes from fluctuations: in NVE C_V = 1 / (2/dof - var(KE)/mean(KE)^2) (Lebowitz, Percus and Verlet 1967), in a canonical run C_V = var(E) / T^2.

## Worked example

The "3D liquid" preset (256 particles, density 0.8, T = 1.0, Nose-Hoover, 6000 steps of equilibration and then 20000 steps averaged, seed 1) gives a mean temperature of 0.9998, a pressure of 1.66, a total energy of -3.20 per particle (potential -4.69), a g(r) first peak at 1.065 sigma of height 2.6, and a diffusion coefficient near 0.06 (in sigma squared per time unit; 256 particles, so about 10 percent uncertain). In real argon units (sigma 0.34 nm, epsilon/kB 120 K) T = 1 is 120 K. Checks in the repository: the potential energy and virial of a perfect fcc lattice match a brute-force numpy sum to 1e-6; the NVE energy drift over 2000 steps is below 2e-5 of the total; and a dilute gas at T = 2 has P/(rho T) within 0.8 percent of 1 + B2 rho with the second virial coefficient B2 = -0.772 found by numerical integration.

## Limits

- LJ only: no bonds, charges, rigid molecules, Ewald sums or force-field files.
- At most 1200 particles and two species; simulation times of a few hundred time units in a browser tab.
- Only the Berendsen barostat; no Parrinello-Rahman or Nose-Hoover chains.
- No neighbour-list skin tricks, GPU or multi-core: a 1000-particle 3D run does a few hundred steps a second.
- A heat capacity from fluctuations needs long runs and is noisy for small systems.

## FAQs

**Why does my crystal not melt?** Melting needs a temperature above about 0.4 in 2D at this density, and time. Raise T slowly and wait; a perfect lattice can superheat.

**Why is the pressure negative?** At low T and moderate density attractions dominate, so the system wants to shrink. That is normal for a liquid at a density below its equilibrium value.

**Are results reproducible?** Yes: the same seed and settings give the same run, apart from the speed at which your device steps.

**Can I load a LAMMPS file?** Export or convert it to XYZ with a Lattice line (extended XYZ) or three box lengths on the comment line; only the first frame is read.
