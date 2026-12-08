---
name: Polymer chains
num: 4419
shelf: science
code: T2119
section: polymer-chemistry
title: "Polymer chains: Rg, worm-like chain and force-extension fit online"
summary: "Size of a freely jointed, freely rotating or worm-like chain (end-to-end distance, radius of gyration, Kuhn and persistence length), sampled chains, and force-extension curves with a fit to pasted tweezers or AFM data."
status: live
ads: true
order: 4419
icon: sliders
works: offline
updated: 2026-12-08
related: [self-avoiding-walks, optical-tweezers, polymer-molar-mass, copolymer-composition, curve-fitter]
sources:
  - "Rubinstein and Colby (2003), Polymer Physics, Oxford University Press (ideal chains, Flory exponent). Kratky and Porod (1949), Recl. Trav. Chim. Pays-Bas 68, 1106; Benoit and Doty (1953), J. Phys. Chem. 57, 958 (worm-like chain sizes). Marko and Siggia (1995), Macromolecules 28, 8759; Bouchiat et al. (1999), Biophys. J. 76, 409 (coefficients a2 to a7 checked against the printed formula quoted in arXiv cond-mat/0103417); Odijk (1995), Macromolecules 28, 7016; Smith, Cui and Bustamante (1996), Science 271, 795. Checked against python evaluations of the closed forms and Monte Carlo sampling. Example molecules use rounded textbook values. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick chain" }
  - { icon: curve, label: "See size" }
  - { icon: flask, label: "Pull it" }
  - { icon: check, label: "Fit data" }
---

## What it does

This tool does the everyday jobs people open a polymer-physics textbook, a spreadsheet or a home-made fitting script for when they study a single chain. Pick a freely jointed chain (every link points anywhere), a freely rotating chain (a fixed bond angle, as in a polyethylene backbone) or a worm-like chain (a stiff thread such as DNA). It gives the mean end-to-end distance, the radius of gyration Rg, the Kuhn length and the persistence length, and it samples thousands of random chains so you can see the real spread of end-to-end distances next to the Gaussian curve.

The second half is about pulling. It draws force against extension for the freely jointed chain (Langevin function), the extensible freely jointed chain, the Marko-Siggia worm-like chain, the Bouchiat refinement and Odijk's extensible worm-like chain, and fits the one you choose to pasted optical-tweezers, magnetic-tweezers or AFM data to give the contour length, persistence length and stretch modulus with errors. For lattice walks and the self-avoiding exponent, see [[self-avoiding-walks]]; for the trap that makes the data, see [[optical-tweezers]]; for molar mass of the same polymers, see [[polymer-molar-mass]].

## How to use it

1. In section 1 choose the chain model and type its numbers. The sizes and the sampled histogram update as you type.
2. In section 2 pick an example (DNA, single-stranded DNA, an unfolded protein) or type your own contour length L, persistence length P and stretch modulus K. Tick the models you want to compare. Type a force to see every model's extension, or an extension to see every force.
3. In section 3 paste two columns, extension then force, choose the model and press Fit. Download a CSV of the curves or an image, PDF or Word report.
4. Section 4 gives the Flory exponent 3/(d+2) and fits your own size-against-N data to R = a N^nu.

## What each setting does

- **Bonds N, bond length**: the chain has N links of the length you give. For the worm-like chain the thread is cut into N equal bonds (use 100 or more).
- **Angle between bonds**: the angle between one bond direction and the next. 68 degrees is a polyethylene-like backbone.
- **Contour length, persistence length**: the total length of the thread, and the length over which its direction is remembered. The Kuhn length is twice the persistence length.
- **Stretch modulus K**: how much the backbone itself stretches under force. DNA is near 1000 pN.
- **Keep L as typed**: fixes the contour length in the fit when you know it from the base-pair count.

## The method

Mean square end-to-end distance of the freely rotating chain: R^2 = N l^2 [(1+c)/(1-c) - 2c(1-c^N)/(N(1-c)^2)] with c the cosine of the angle between neighbouring bond directions; c = 0 gives the freely jointed chain R^2 = N l^2. The radius of gyration is found by summing the exact mean squares between every pair of beads. The continuous worm-like chain has R^2 = 2 P Lc [1 - (P/Lc)(1 - exp(-Lc/P))] (Kratky and Porod) and Rg^2 = P Lc/3 - P^2 + 2P^3/Lc - 2P^4/Lc^2 (1 - exp(-Lc/P)) (Benoit and Doty). Force laws: freely jointed x/L = coth(fb/kT) - kT/(fb); Marko-Siggia f P/kT = 1/(4(1-r)^2) - 1/4 + r with r = x/L; Bouchiat adds a polynomial of degree 2 to 7 in r; Odijk x/L = 1 - (1/2) sqrt(kT/(fP)) + f/K. Fits are least squares in force for the models that give force directly and in extension for the others.

## Worked example

A worm-like chain of contour length 1000 nm and persistence length 50 nm has RMS end-to-end distance sqrt(95 000) = 308 nm and radius of gyration sqrt(14 404) = 120 nm (python check). A DNA of 16 500 nm (about 48.5 kb) with P = 50 nm, K = 1200 pN at 298.15 K stretched at 5 pN is 94.0 % extended (15 510 nm) in Odijk's model; the Marko-Siggia force at x/L = 0.8 with P = 50 nm is 0.560 pN, and the Bouchiat form gives 0.518 pN.

## Limits

This is single-chain, ideal-solution physics. It has no excluded volume for the sampled chains (the Flory section only gives the scaling), no solvent or charge effects, no twist or torque, no DNA overstretching plateau near 65 pN, and no molecular dynamics, which packages such as LAMMPS or GROMACS do. Use forces below about 30 pN for double-stranded DNA with these models.

## FAQs

**What are the units?** Lengths in nm, forces in pN, temperature in kelvin.

**Why is Rg^2 about R^2/6?** For a long ideal chain the ratio R^2/Rg^2 tends to 6. A rigid rod gives 12.

**Which model should I fit to DNA?** The extensible worm-like chain (Odijk) up to about 30 pN; Marko-Siggia is fine below about 10 pN. Single-stranded DNA is better described by the freely jointed models.

**Is my data uploaded?** No. Everything runs in your browser and works offline.
