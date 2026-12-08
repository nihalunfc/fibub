---
name: Free energy methods
num: 4333
shelf: science
code: T2033
section: computational-chemistry
title: "Free energy methods: umbrella sampling, WHAM, TI, BAR and Jarzynski online"
seoTitle: "Free energy calculator: umbrella sampling, WHAM, BAR"
summary: "Compute free energies from Langevin simulations in your browser: umbrella sampling with WHAM, thermodynamic integration, FEP and BAR, Jarzynski and Crooks pulling, and well-tempered metadynamics, each checked against the exact answer."
status: live
ads: true
order: 4333
icon: sliders
works: offline
updated: 2026-12-08
related: [molecular-dynamics, ising-model, partition-function, kinetic-monte-carlo, thermochemistry-calculator, reaction-paths]
sources:
  - "Torrie, G. M. and Valleau, J. P. (1977), Nonphysical sampling distributions in Monte Carlo free-energy estimation: umbrella sampling, J. Comput. Phys. 23, 187."
  - "Kumar, S. et al. (1992), The weighted histogram analysis method for free-energy calculations on biomolecules, J. Comput. Chem. 13, 1011."
  - "Zwanzig, R. W. (1954), High-temperature equation of state by a perturbation method, J. Chem. Phys. 22, 1420."
  - "Bennett, C. H. (1976), Efficient estimation of free energy differences from Monte Carlo data, J. Comput. Phys. 22, 245."
  - "Jarzynski, C. (1997), Nonequilibrium equality for free energy differences, Phys. Rev. Lett. 78, 2690."
  - "Crooks, G. E. (1999), Entropy production fluctuation theorem and the nonequilibrium work relation for free energy differences, Phys. Rev. E 60, 2721."
  - "Laio, A. and Parrinello, M. (2002), Escaping free-energy minima, Proc. Natl. Acad. Sci. USA 99, 12562."
  - "Barducci, A., Bussi, G. and Parrinello, M. (2008), Well-tempered metadynamics, Phys. Rev. Lett. 100, 020603."
  - "Leimkuhler, B. and Matthews, C. (2013), Rational construction of stochastic numerical methods for molecular sampling, Appl. Math. Res. Express 2013, 34."
flow:
  - { icon: sliders, label: "Model" }
  - { icon: curve, label: "Sample" }
  - { icon: check, label: "Compare" }
  - { icon: download, label: "Save" }
---

## Free energy methods you can run and check in a tab

A free energy is hard to get from a simulation because the states that matter (a barrier top, a rare basin) are almost never visited. The standard cures are what PLUMED and the alchemical-free-energy tools in the big molecular dynamics packages offer: bias the system and remove the bias afterwards (umbrella sampling with WHAM, metadynamics), connect two states through a made-up path (thermodynamic integration, free energy perturbation, BAR), or drag the system and use the work (Jarzynski and Crooks). This tool runs all of them on small model potentials with Langevin dynamics, so you can see how each method works, how it fails, and how far it is from the exact answer, which is known here because the models are one- or two-dimensional.

It is a teaching and testing bench, not a production code: one collective variable, model potentials (a double well, a tilted double well, a double well with a hidden coordinate, a harmonic well, or your own formula U(x)) and reduced units (mass 1, you choose kT). You can also paste histograms and work values from your own simulation. For the dynamics themselves see [[molecular-dynamics]]; for the statistical mechanics behind the exact answers see [[partition-function]]; for what a free energy barrier means for a rate see [[reaction-paths]].

## How to use it

1. Pick an **Example** or set the potential in step 1. The curve shows the exact free energy that every method tries to recover.
2. Choose a **Method** in step 2 and press **Run**. Runs take a second or two; **Stop** ends one early.
3. Read the result line, the numbers and the figures. Each method reports the exact value next to its estimate.
4. **Copy result**, save the **CSV**, or download the figures as PNG, SVG, PDF or Word.

## What each method does

- **Umbrella + WHAM**: restrains the system with springs at evenly spaced centres, collects a histogram per window and combines them with the weighted histogram analysis method. Check the overlap number: below about 0.05 neighbouring windows do not connect.
- **TI, FEP, BAR**: couples potential A to B with lambda from 0 to 1. TI integrates the average of dU/dlambda; forward and reverse FEP use the exponential average of energy differences; BAR solves Bennett's equation for each pair of neighbouring lambda values and is the most reliable.
- **Jarzynski, Crooks**: pulls the particle with a moving harmonic trap, forward and backward. The exponential average of the work (Jarzynski) and the BAR estimate from both directions (Crooks) give Delta F; the mean work is always an upper bound.
- **Metadynamics**: adds Gaussian hills where the system has been. Well-tempered hills shrink as the bias grows (bias factor gamma), and F = -gamma/(gamma - 1) times the bias.
- **My own data**: windows as lines "centre, k, x1, x2, ..." for WHAM, or forward and reverse work values.

## Method and equations

Dynamics use the BAOAB Langevin integrator. WHAM iterates P(x) = sum_i n_i(x) / sum_j N_j exp((f_j - w_j(x)) / kT) and exp(-f_i / kT) = sum_x P(x) exp(-w_i(x) / kT) to convergence (1e-9). BAR solves sum_F 1 / (1 + (nF/nR) exp((W_F - Delta F) / kT)) = sum_R 1 / (1 + (nR/nF) exp((W_R + Delta F) / kT)). Errors in TI come from block averages; Jarzynski and BAR errors from bootstrapping.

## Worked example

Pick **Umbrella sampling of a 5 kT double well**: 21 windows with spring constant 30 between -1.6 and 1.6, 100 000 steps each. WHAM returns a barrier of 5.0 kT (within about 0.1 of the exact 5) and an RMS error under 0.1 kT. Now **TI, FEP and BAR: stiffening a spring**: the exact free energy of changing k from 1 to 2 is (1/2) kT ln 2 = 0.3466 kT; TI, FEP and BAR with 11 lambda values and 200 000 steps each all land within 0.01 of that (the test run gave BAR 0.3457). In **Jarzynski** a trap pulled 3 units over a harmonic well changes the free energy by exactly 3 kT; 300 pulls give a Jarzynski estimate near 2.99 while the mean work is about 3.2.

## Limits

This is not PLUMED or an alchemical engine: no molecules, force fields, GPUs, multi-dimensional collective variables (the hidden coordinate is simulated but only x is biased), MBAR, or error analysis beyond block averages and bootstrap. Typed potentials need a confining shape over the x range you give.

## FAQs

**Why does umbrella sampling fail with only a few windows?** Neighbouring histograms must overlap; stiffer springs or fewer windows leave gaps WHAM cannot bridge.

**Why is the Jarzynski estimate noisy?** The exponential average is dominated by rare low-work pulls. Pull more slowly or more times.

**What are the energy units?** Whatever you like: kT sets the scale (default 1). All reported free energies are in the same units.

**Does anything leave my device?** No. The simulations run in your browser and work offline.
