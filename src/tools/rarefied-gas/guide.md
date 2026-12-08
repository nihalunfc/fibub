---
name: Rarefied gas
num: 4320
shelf: science
code: T2020
section: fluid-dynamics
title: "DSMC rarefied gas simulator: Couette flow, heat transfer and normal shocks versus Navier-Stokes"
seoTitle: "DSMC rarefied gas simulator: slip flow and shocks"
summary: "Run Bird's direct simulation Monte Carlo (DSMC) in one dimension for hard-sphere or VHS molecules: Couette flow, heat transfer between plates and normal shock structure, with the Knudsen number, velocity slip and temperature jump compared with Navier-Stokes, slip and free-molecular theory."
status: live
ads: false
order: 4320
icon: wave
works: offline
updated: 2026-12-08
related: [kinetic-theory, molecular-dynamics, lattice-boltzmann, shock-tube, real-gas-calculator]
sources:
  - "Bird, G. A. (1994), Molecular Gas Dynamics and the Direct Simulation of Gas Flows, Oxford University Press (no-time-counter collisions, the variable hard sphere model, viscosity formula (3.73), mean free path, wall models)."
  - "Maxwell, J. C. (1879), Phil. Trans. R. Soc. 170, 231 (velocity slip with the accommodation coefficient); von Smoluchowski, M. (1898) (temperature jump); Rankine-Hugoniot jump conditions for a monatomic gas (gamma = 5/3)."
  - "The DSMC was checked against exact free-molecular kinetic theory (shear stress and heat flux), Navier-Stokes with slip and temperature jump, and Rankine-Hugoniot, with numpy/scipy reference values for the special functions (tests/research2/rarefied-gas.mjs). The air viscosity default of 18.5 microPa s at 25 C and the 64 to 68 nm mean free path of air are from Wikipedia, Mean free path."
flow:
  - { icon: sliders, label: "Pick case" }
  - { icon: wave, label: "Run DSMC" }
  - { icon: curve, label: "Profiles" }
  - { icon: check, label: "Vs theory" }
---

## What it does

When a gas is thin or the container is tiny, molecules fly many times their mean free path before hitting each other, and the Navier-Stokes equations stop working: the gas slips along walls, its temperature jumps at them, and a shock wave is several mean free paths thick. The standard method for those flows is **direct simulation Monte Carlo (DSMC)**, invented by Graeme Bird: simulate molecules as particles, move them freely, and let randomly chosen close pairs collide.

This tool does the everyday jobs people open a DSMC code for, in one space dimension (with three velocity components): **Couette flow** between two plates sliding past each other, **heat transfer** between a hot and a cold plate, and the structure of a **normal shock wave**. Molecules are hard spheres or **variable hard spheres (VHS)** with your own viscosity exponent ω; walls are diffuse with an accommodation coefficient α (the rest bounce specularly). For every run it prints what DSMC measured next to the Navier-Stokes value, the slip-corrected value and the free-molecular limit, so you can see exactly where continuum theory breaks down. A separate card turns pressure, temperature, size and viscosity into a **Knudsen number** and flow regime.

It is a teaching and checking tool, not a production code: one space dimension, monatomic gas, no chemistry, no internal energy. For the continuum side of the same flows see [[kinetic-theory]], [[molecular-dynamics]] and [[lattice-boltzmann]].

## How to use it

1. Pick an **example** (Couette at Kn = 0.1, 0.02, 1 and 20, heat transfer at Kn = 0.03 and 1, shocks at Mach 1.5, 3 and 8) or set the **flow**, the **Knudsen number** (mean free path divided by the plate gap), the molecule model and the wall accommodation.
2. Press **Run**. The profile is shown while it is being averaged; **Stop** keeps what is done.
3. Read the table: the shear stress or heat flux from DSMC against the theories, the measured velocity slip or temperature jump, or the shock's density, temperature and speed jump and its thickness.
4. Look at the figures. For Couette the velocity profile is drawn against the no-slip and slip lines; for heat transfer the temperature profile against the continuum curves with and without the jump; for the shock the normalised profiles and the temperature along and across the flow.
5. Copy the result, download the profiles as CSV, or save figures as PNG or SVG; the report buttons make an image, PDF or Word file.

## What each setting does

- **Knudsen number**: λ/L. Below 0.001 continuum, up to 0.1 slip flow, up to 10 transition, above 10 free molecular. The tool accepts 0.01 to 200 (smaller values need too many time steps for a browser tab).
- **Molecules**: hard spheres (ω = 0.5) or VHS with viscosity μ ∝ T^ω (ω = 0.74 is roughly nitrogen-like; real gases differ and you should look up your own).
- **Wall accommodation α**: fraction of molecules re-emitted from the wall in equilibrium with it; α = 1 is fully diffuse; α = 0 is a mirror (no shear stress, no heat flux).
- **Plate speed ±U**, **hot and cold plate T**: in the reduced units below.
- **Mach number** and **box length** (shock): upstream gas enters on the left with density 1 and temperature 1; the box is kept centred on the shock.
- **Cells and molecules per cell**: the cell width should be under a third of a mean free path; more molecules per cell reduce the noise.

Reduced units: the mean free path at the reference state is 1, speeds are in the most probable speed √(2k_BT₀/m) at the reference temperature T₀, temperatures are in T₀ and the number density at the reference state is 1.

## The method and equations

Each time step moves the molecules, reflects them at the walls (diffuse with probability α) and then lets pairs in each cell collide with Bird's **no-time-counter** method: N_pairs = ½ N(N−1) F (σ c_r)_max Δt / V_cell attempts, each accepted with probability σ c_r / (σ c_r)_max. For VHS the cross-section is σ_T = σ_ref [2kT_ref/(m_r c_r²)]^(ω−1/2) / Γ(5/2−ω), with isotropic scattering. The viscosity is μ = 15 √(π m k T_ref) / (2 σ_ref (5−2ω)(7−2ω)) (T/T_ref)^ω and the conductivity κ = (15/4)(k/m)μ (Prandtl number 2/3).

Theory shown for comparison: Couette shear stress τ = μ·2U/(L + 2ζλ) with Maxwell slip length ζλ, ζ = (2−α)/α, λ = (μ/p)√(πRT/2); Fourier heat flux from ∫κ dT with the temperature jump ζ_T λ q/κ at each plate, ζ_T = ζ·(2γ/(γ+1))/Pr; free-molecular Couette stress (ρc̄/2)U α/(2−α) and heat flux from the half-Maxwellian fluxes of the two walls; Rankine-Hugoniot for the shock.

## Worked example

Couette flow at Kn = 0.1, hard spheres, α = 1, plate speed ±0.5: the Navier-Stokes no-slip stress is 0.05539, with slip it is 0.04630 and the free-molecular limit is 0.2821. DSMC gives about 0.047 (the test pins within 5 per cent of the slip value), so the slip-corrected theory is right to a few per cent at Kn = 0.1 and no-slip is about 15 per cent too high. At Kn = 20 DSMC returns the free-molecular value to about 1 per cent. For a Mach 3 shock, DSMC gives a density ratio of 3.00 (Rankine-Hugoniot 3), a temperature ratio of 3.67 and a max-slope thickness of about 3 mean free paths, with the temperature along the flow overshooting before the temperature across it catches up. Papers quote the thickness in different length units: the table also gives it in the viscosity length μ₁/(ρ₁√(RT₁)), which is 1/1.277 of a hard-sphere mean free path; in that unit a Mach 8 hard-sphere shock is about 3.0 thick and the peak of T along / T across the flow is about 2.6 (arXiv:2611.20302).

## Limits

- One space dimension only: no flow past bodies, no pipes, no 2D Poiseuille; monatomic molecules with no rotational or vibrational energy and no chemistry; no VSS/Lennard-Jones potentials; no gas mixtures.
- The slip and jump formulas are first order in Kn: they work to Kn of about 0.1; the table says nothing about second-order slip.
- The measured slip and jump come from straight lines through the middle of the gas, so they are approximate.
- Full DSMC codes (SPARTA, dsmcFoam) run 3D geometries on many cores; this runs in one tab with at most 60,000 molecules.

## FAQs

**Why is my result noisy?** DSMC is statistical: the error shrinks as one over the square root of the number of molecules times the number of time steps. Use more molecules per cell or run longer.

**What Knudsen number do I have?** Use the second card: pressure, temperature, viscosity of your gas and the length.

**Why does the shock move?** The box is kept centred by shifting the molecules; otherwise the shock would drift to one end with fixed inflow conditions.
