---
name: FDTD simulator
num: 3326
shelf: science
code: T1303
section: electromagnetism
title: "FDTD simulator online: 1D thin films and 2D waves, slits, waveguides and photonic crystals"
summary: "Run a finite-difference time-domain simulation in your browser. 1D layered stacks give reflection and transmission spectra checked against the transfer-matrix result; 2D mode animates waves around slits, lenses, waveguides and photonic crystals."
status: live
ads: true
order: 3326
icon: sliders
works: offline
updated: 2026-12-07
related: [waveguide-modes, thin-film-coating, diffraction-patterns, field-line-plotter, electrostatics-solver, schrodinger-solver, photonic-bands]
sources:
  - "Method: Yee (1966), IEEE Trans. Antennas Propag. 14, 302 (the staggered grid); Roden and Gedney (2000), Microwave Opt. Technol. Lett. 27, 334 (convolutional PML); Mur (1981), IEEE Trans. Electromagn. Compat. 23, 377 (absorbing boundary); Taflove and Hagness, Computational Electrodynamics (3rd ed., 2005); transfer-matrix method as in Hecht, Optics. Checked against the exact transfer-matrix formula, closed-form Fresnel results and a NumPy FDTD run."
flow:
  - { icon: pencil, label: "Build scene" }
  - { icon: play, label: "Run" }
  - { icon: wave, label: "Watch waves" }
  - { icon: chart, label: "Spectra" }
---

## What it does

FDTD (finite-difference time-domain) solves Maxwell's equations by stepping the electric and magnetic fields through time on a grid, so you can watch a wave hit a lens, a slit or a mirror. This tool does the basic jobs people open Meep or Lumerical for, with no installation. It has two modes. **1D** takes a stack of dielectric layers, sends a short Gaussian pulse through it, and turns the recorded fields into reflection and transmission spectra with a Fourier transform; it plots them next to the exact transfer-matrix result so you can see the simulation is right. **2D** (TMz polarisation) draws the field Ez on a grid of up to 400 × 400 cells in real time, with absorbing boundaries, shapes you type as text, point, line and Gaussian-beam sources, a continuous wave or a pulse, a time-averaged intensity map and a flux monitor line.

Presets: a quarter-wave antireflection coating, a Bragg mirror and a Fabry-Perot slab (1D); a double slit, a waveguide bend, a lens focusing a beam, a prism and a photonic-crystal band gap (2D). For ready-made formulas for coatings try the [[thin-film-coating]] tool, for single-slit and grating patterns the [[diffraction-patterns]] tool, and for the modes of a guide the [[waveguide-modes]] tool.

## How to use it

1. Choose 1D or 2D, then an example. Everything updates after a short pause when you edit a box.
2. **1D**: type the layers from front to back (refractive index and thickness in wavelengths, or `qw` / `hw` for a quarter or half wave at frequency 1), the media in front and behind, the resolution and the frequency range. Read the spectra and the largest difference from the exact curve; drag the slider to see the pulse travel through the stack.
3. **2D**: type shapes one per line (or press an Add button), choose the source and press Play. Use Pause, Step, +50 steps and Reset, and switch between the instantaneous field and the time-average intensity. For a pulse with a monitor line the transmission spectrum fills in as the pulse passes.
4. Save the figures (PNG, SVG, PDF, Word) or the spectra as CSV.

## What each setting does

- **Units**: lengths are in vacuum wavelengths of the unit frequency, c = 1, frequency 1 means wavelength 1. A material of index n shortens the wavelength to 1/n.
- **Cells per wavelength**: the resolution. Accuracy improves with its square: errors of the Bragg example fall from 6.4 % at 60 cells to 1.6 % at 120 and 0.4 % at 240. Use at least 15 in 2D, more where n is large.
- **Courant number S**: S = c·Δt/Δx is the distance the light moves in one step, in cells. The explicit scheme is stable only if S ≤ 1 in 1D and S ≤ 1/√2 = 0.707 in 2D; above that the fields grow without limit (the tool refuses such values). 0.5 is a safe choice.
- **Boundaries**: PML (a graded absorbing layer, 24 cells in 1D) absorbs waves with reflections around 10⁻⁶; Mur (a first-order condition, 1D only) is simpler and leaves errors of about 1 %. 2D always uses a convolutional PML 12 cells thick.
- **Shapes (2D)**: `rect`, `circle`, `slab`, `doubleslit`, `wire` (a guide segment), `tri` (a prism), `crystal` (a lattice of rods) and `lens`, each with `n=` a refractive index or `n=metal` for a perfect conductor.
- **Source**: a line makes a plane wave, a point a circular wave, a Gaussian beam a narrow beam. A source also sends waves backwards; put it near the left edge so they are absorbed. A pulse has a Gaussian spectrum around the chosen frequency; the half-bandwidth is where its amplitude falls to 1/e.
- **Monitor**: the power flowing through a line. For a pulse it gives a spectrum, optionally divided by an empty-grid run so you see transmission directly.

## How it works

Fields live on a Yee grid: Ez at the grid points and Hy half a cell away (and Hx in 2D), each updated from the curl of the other, so E and H leapfrog in time. In 1D the update is Ez += (S/ε)(Hy[i] − Hy[i−1]) and Hy += S (Ez[i+1] − Ez[i]). The recorded pulse is Fourier transformed at the chosen frequencies. For reflection the empty (reference) run is subtracted from the run with the stack at a monitor in front, R = |E_total − E_incident|² / |E_incident|², and T = (n_back/n_front)·|E_behind|² / |E_reference|² (the factor is the ratio of the media). The exact answer multiplies 2 × 2 characteristic matrices of the layers. In 2D a convolutional PML (Roden and Gedney) absorbs outgoing waves, and metal is a perfect electric conductor (Ez = 0).

## Worked example

The default is a quarter-wave antireflection coating on glass. A layer of index √1.5 = 1.2247 and quarter-wave thickness makes the two surface reflections cancel at frequency 1. Bare glass (n = 1.5) reflects ((1 − 1.5)/(1 + 1.5))² = 4 %. FDTD at 60 cells per wavelength gives R = 0.00004 at frequency 1, the transfer matrix 0.00004, and across 0.4 to 1.6 the largest difference is 0.0007 in R and 0.0037 in T, with R + T within 0.0043 of 1. The Bragg preset (4 pairs of n = 3.5 and 1.5 quarter-wave layers at 120 cells per wavelength) reflects 99.5 % at frequency 1 and above 90 % from 0.70 to 1.25; FDTD matches the transfer matrix within 0.019 (the band edges are steep, so a small shift of the edge gives the largest error). In 2D, the double-slit preset shows an interference pattern on the time-average view; the photonic-crystal preset (rods of n = 3.4, spacing 0.5) shows transmission dropping near zero in a band gap around frequencies 0.6 to 0.85.

## How the maths was checked

The test script compares 1D FDTD with the transfer-matrix result for a quarter-wave coating, a single interface, a thick film (average reflectance 1/9, the Fresnel value), a Bragg mirror and Mur boundaries; checks R + T = 1 and stability at S = 0.5; compares the 2D fields with an independent NumPy FDTD run to 10⁻⁹; checks that a pulse leaves the box through the PML (energy drops below 10⁻³ of its peak), that a continuous wave stays bounded for 6000 steps, that a slab of n = 2 delays a pulse by (n − 1)·thickness, and that a metal wall blocks it.

## Limits

- Meep and Lumerical do far more: 3D, dispersive and nonlinear materials (Drude, Lorentz), subpixel smoothing, oblique and Bloch-periodic boundaries, mode sources and eigenmode solvers, adjoint optimisation and parallel runs. This tool is 1D and 2D TMz only, with lossless non-dispersive dielectrics and perfect conductors.
- Dispersion errors grow with refractive index and frequency: check by doubling the cells per wavelength.
- Sources are soft sources that radiate both ways, not one-way total-field/scattered-field sources.
- The grid is limited to 400 × 400 cells.

## FAQs

**Why does my result change when I raise the resolution?** The grid has a numerical dispersion error that falls as the square of the cell size. Doubling the resolution cuts it about four times.

**Why does the simulation blow up?** The Courant number is too large (above 0.707 in 2D). Lower it.

**What is the TMz polarisation?** The electric field points out of the page (Ez) and the magnetic field lies in the page.

**Is anything uploaded?** No. The simulation runs in your browser and nothing is stored.
