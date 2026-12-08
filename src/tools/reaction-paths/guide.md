---
name: Reaction paths
num: 4334
shelf: science
code: T2034
section: computational-chemistry
title: "Reaction path finder: NEB, climbing image, string and dimer methods online"
seoTitle: "Reaction path finder: NEB, string and dimer methods"
summary: "Find minimum energy paths and saddle points on 2D energy surfaces with the nudged elastic band, climbing image, string and dimer methods, then get the barrier, saddle Hessian and a harmonic transition state theory rate."
status: live
ads: true
order: 4334
icon: curve
works: offline
updated: 2026-12-08
related: [molecular-dynamics, potential-map, reaction-kinetics-fitter, ode-solver, thermochemistry-calculator, free-energy-methods]
sources:
  - "Muller, K. and Brown, L. D. (1979), Location of saddle points and minimum energy paths by a constrained simplex optimization procedure, Theor. Chim. Acta 53, 75. Parameters checked against arXiv 1804.10171."
  - "Henkelman, G. and Jonsson, H. (2000), Improved tangent estimate in the nudged elastic band method, J. Chem. Phys. 113, 9978."
  - "Henkelman, G., Uberuaga, B. P. and Jonsson, H. (2000), A climbing image nudged elastic band method, J. Chem. Phys. 113, 9901."
  - "E, W., Ren, W. and Vanden-Eijnden, E. (2002), String method for the study of rare events, Phys. Rev. B 66, 052301."
  - "Henkelman, G. and Jonsson, H. (1999), A dimer method for finding saddle points on high dimensional potential energy surfaces, J. Chem. Phys. 111, 7010."
  - "Bitzek, E. et al. (2006), Structural relaxation made simple, Phys. Rev. Lett. 97, 170201."
  - "Vineyard, G. H. (1957), Frequency factors and isotope effects in solid state rate processes, J. Phys. Chem. Solids 3, 121."
  - "Sato, S. (1955), On a new method of drawing the potential energy surface, J. Chem. Phys. 23, 592."
flow:
  - { icon: pointer, label: "Surface" }
  - { icon: curve, label: "Find path" }
  - { icon: target, label: "Saddle" }
  - { icon: download, label: "Save" }
---

## Reaction paths and saddle points on a surface you can see

A chemical reaction, a diffusion hop or a conformational change is a path on a potential energy surface from one minimum to another over a saddle point. The saddle sets the barrier, and the barrier sets the rate. This tool does the everyday jobs people open the nudged elastic band tools in a package like ASE for: it runs the nudged elastic band (NEB), the climbing-image NEB, the string method and the dimer method on 2D model surfaces (Muller-Brown, Wolfe-Quapp, a LEPS-type A + BC surface, or your own formula V(x, y)), shows the path on a map, and then works out the barrier, the saddle position, the Hessian eigenvalues there and a harmonic transition state theory rate.

Because the surface has only two coordinates you can see everything: where the images go, why a plain band under-shoots the saddle, and how the climbing image fixes it. It is not an electronic structure code: the energies come from a formula, not from atoms. When you have a barrier from a real calculation, [[thermochemistry-calculator]] and [[reaction-kinetics-fitter]] help with the rate step, and [[free-energy-methods]] shows what happens when entropy matters.

## How to use it

1. Pick an **Example**, or choose a surface and give a start and an end (type numbers, or set "A tap on the map sets" and tap the map). Keep "Relax the end points" ticked so they sit in the nearest minima.
2. Choose a method and press **Run**. The band moves live on the map; **Stop** ends it.
3. Read the barrier, the saddle position and its Hessian eigenvalues (one negative: a first-order saddle). Then set what one energy unit and one length unit mean, the mass and the temperature to get a rate.
4. Copy the result, download the path as CSV, the map as PNG or the profile as SVG, or save a report as PDF or Word.

## What each method does

- **Climbing-image NEB**: images joined by springs relax onto the minimum energy path; the top image feels no springs and climbs to the saddle.
- **NEB**: the same band without climbing. The top image sits near, not on, the saddle, so the polished saddle is computed from it by a Newton search.
- **String method**: images roll downhill and are re-spaced evenly along a smooth curve; there are no springs to tune.
- **Dimer**: no end points. Two nearby points give the curvature; the axis turns to the softest direction (in 2D three axis angles fix it exactly), the dimer climbs along it and descends across it.

## Method and equations

The NEB tangent follows Henkelman and Jonsson (2000); images move with the FIRE optimiser. Convergence is judged on the force perpendicular to the path (the force on the climbing image in full). Frequencies come from Hessian eigenvalues lambda: nu = sqrt(lambda / m) / (2 pi). Harmonic TST: k = (nu1 nu2 / nu_saddle) exp(-E_barrier / kT), with the two real frequencies at the minimum and the one real frequency at the saddle (Vineyard 1957). A Wigner factor 1 + (h nu_imag / kT)^2 / 24 estimates tunnelling.

## Worked example

On Muller-Brown the deepest minimum is at (-0.5582, 1.4417) with energy -146.6995 and the lower-right minimum at (0.6235, 0.0280) with energy -108.1667. The climbing-image NEB finds the highest saddle at (-0.8220, 0.6243) with energy -40.6648, so the forward barrier is 106.035 and the reverse barrier is 67.502 (scipy root finding gives the same). The dimer started at (-0.7, 0.55) with its axis along y finds that saddle in a handful of steps; started at (0.1, 0.35) along x it finds the other saddle, energy -72.2489. With 0.01 eV per energy unit, 1 Angstrom per length unit, 12 amu and 300 K, the barrier is 1.06 eV, the prefactor is 2.6e13 per second and the rate 4.1e-5 per second.

## Limits

Two coordinates only, energies from formulas, no atoms, no forces from a calculator, no constraints or periodic cells. The string method is the simple version (no climbing, no finite-temperature variants). The dimer uses an exact 2D lowest-mode fit instead of the iterative rotation of the original. The LEPS surface is a model with a symmetric Sato parameter, not a fitted H3 surface.

## FAQs

**Why is the NEB barrier a little low?** The highest image is rarely exactly on the saddle; use the climbing image or read the polished saddle value.

**Why does my path go through an extra minimum?** The band finds the path through every minimum between the ends, which is correct: each hill is a separate step.

**What does the spring constant do?** It spaces the images; too weak and they bunch up, too strong and the band is stiff and slow.

**Does anything leave my device?** No. Everything runs in your browser.
