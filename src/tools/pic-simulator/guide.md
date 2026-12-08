---
name: PIC simulator
num: 3429
shelf: science
code: T1363
section: plasma-physics
title: "PIC simulator: 1D particle-in-cell plasma with Landau damping, two-stream and linear theory online"
summary: "Run a one-dimensional electrostatic particle-in-cell plasma in your browser with up to 200,000 particles per species, watch phase space live, and compare measured growth and damping rates with kinetic linear theory."
status: live
ads: true
order: 3429
icon: wave
works: offline
updated: 2026-12-07
related: [plasma-parameters, particle-drifts, langmuir-probe, pde-explorer, molecular-dynamics, plasma-waves, vlasov-solver]
sources:
  - "Birdsall, C. K. and Langdon, A. B. (1985), Plasma Physics via Computer Simulation, McGraw-Hill (cloud-in-cell weighting, leapfrog, energy and momentum bookkeeping, quiet starts)."
  - "Landau, L. D. (1946), On the vibrations of the electronic plasma, J. Phys. USSR 10, 25; Fried, B. D. and Conte, S. D. (1961), The Plasma Dispersion Function, Academic Press."
  - "Weideman, J. A. C. (1994), Computation of the complex error function, SIAM J. Numer. Anal. 31, 1497 (the Faddeeva function used for Z)."
  - "Checked against scipy.special.wofz (Faddeeva function), scipy.optimize.fsolve on the dielectric function (all linear-theory roots), numpy.fft and numpy.roots (cold two-stream); the PIC runs are compared with those theory values."
flow:
  - { icon: sliders, label: "Species" }
  - { icon: play, label: "Run" }
  - { icon: wave, label: "Phase space" }
  - { icon: curve, label: "Theory" }
---

## What it does

A plasma is a gas of charged particles that pushes on itself through the electric field it creates. A particle-in-cell (PIC) code follows a large number of simulated particles, puts their charge on a grid, solves for the field and pushes the particles, over and over. This page is a compact one-dimensional electrostatic version with a periodic box, which is the standard way people first study Landau damping, the two-stream instability, beam-plasma instability, plasma oscillations and ion acoustic waves; it replaces the short research script or notebook that many students write for exactly this.

You choose the species (charge, mass, density, thermal speed, drift speed, number of particles), the box and the grid. The run happens in a Web Worker so the page stays responsive, up to about 200,000 particles per species. You see the phase space (position against velocity) live, the field energy, energies and momentum, the electric field's frequency and wave-number spectrum, and, most usefully, a measured growth or damping rate set next to the result from linear kinetic theory, which is computed on the page from the plasma dispersion function.

Set up the plasma with [[plasma-parameters]], follow single particles in [[particle-drifts]], and compare with a probe measurement from [[langmuir-probe]].

## How to use it

1. Pick an example. The first, Landau damping, has already run: the plot of the mode amplitude shows the decay with the fitted line and the theory line on top of each other.
2. Press Pause or Restart, or change "Run until" and press Run to continue a finished run.
3. Open Settings to change the box, grid, time step, the watched mode, the starting ripple size and the species. Any change restarts the run.
4. Read the table under "Growth or damping against linear theory". Fix the fit window by typing "Fit from" and "Fit to" if the automatic window is not what you want.
5. Download the data (CSV), the mode plot (SVG) or a report (image, PDF, Word).

## What each setting does

- **Box length L and grid cells** set the smallest and largest wavelength. The grid must be a power of 2. Keep the cell size below about three Debye lengths or the plasma heats itself.
- **Time step dt** in units of 1/ω_p. 0.1 is fine for most runs; use 0.05 for cold plasma.
- **Mode m watched** is the Fourier mode whose amplitude is fitted and compared with theory (k = 2πm/L).
- **Starting ripple ε** is the size of a small sinusoidal displacement given to the species marked "Ripple". Use 1e-5 for instabilities so the growth is clean, 0.05 for damping.
- **Poisson solver**: spectral uses the exact k; finite difference uses the modified wave numbers of a second-order scheme, which shifts the frequencies slightly.
- **Species**: charge q, mass m, density n (relative), thermal speed (0 = a cold beam) and drift v₀. The electrons with q = −1, m = 1, n = 1 define ω_p = 1 and, with a thermal speed of 1, a Debye length of 1. A uniform neutralising background is always present.
- **Highest ω in the ω-k plot** zooms the frequency axis, for example to 0.25 for ion acoustic waves.

## Method and equations

Particles are loaded on an evenly spaced, low-noise set (a Hammersley-type arrangement with Maxwellian velocities from the inverse normal distribution). Charge is deposited with linear weights, ρ is transformed with an FFT, E_k = −ik ρ_k/k², and E is interpolated back with the same weights, which conserves momentum. The leapfrog update is v(t+dt/2) = v(t−dt/2) + (q/m)E dt, x(t+dt) = x(t) + v(t+dt/2) dt. Linear theory solves D(k, ω) = 1 + Σ_s (ω_ps²/(k²v_th,s²))[1 + ζ_s Z(ζ_s)] = 0 with ζ_s = (ω − k v₀,s)/(√2 k v_th,s), by a complex Newton iteration from many starting points; cold beams use −ω_ps²/(ω − k v₀)². The growth rate is a straight-line fit to ln|E_m(t)|, on the peaks for an oscillating wave.

## Worked example

Landau damping at kλ_D = 0.5 (the first example: 100,000 electrons, L = 4π, 64 cells): linear theory gives ω = 1.4157 and γ = −0.1534; the run measures ω = 1.405 and γ = −0.1522, within 1 %. The two-stream example (two cold beams at ±1, k v₀ = 0.6) has cold-fluid growth rate 0.3534 and measures 0.349. The cold oscillation example oscillates at ω = 0.999 ω_p. All of these are checked by the page's tests, and total energy stays constant to about 0.01 %.

## Limits

This is 1D electrostatic and periodic: no magnetic fields, no electromagnetic waves, no collisions, no 2D or 3D, no open boundaries or sources. Real research codes (EPOCH, OSIRIS, Smilei and others) run in several dimensions on thousands of processors. The fit is a simple one and the automatic window can need adjusting for an unusual case. Theory compares only the least damped or most unstable root.

## FAQs

**Why does the Landau damping plot level off at a noise floor?** The finite number of particles produces a noise field of order 1/√N; after the wave has decayed below that, only the noise is left. More particles push the floor down.

**Why is the fitted growth rate a little below theory?** The seed wave also contains a stable partner mode that interferes at early times, and the growth is nonlinear near the top. The automatic window avoids both, but not perfectly.

**Can I add ions?** Yes: tick a second row, set q = +1 and a mass such as 100 (or 1836), a small thermal speed, and give the ripple to the ions for an ion acoustic wave.

**Is anything uploaded?** No. The simulation runs in a worker in your browser.
