---
name: NMR shift predictor
num: 4185
shelf: science
code: T1885
section: organic-chemistry
title: "NMR shift predictor: estimate 1H and 13C spectra from a SMILES structure online"
summary: "Estimate 1H and 13C chemical shifts from a SMILES or MOL structure with additive rules, see multiplets and J values, simulate the spectrum and compare it with your measured shifts."
status: live
ads: false
order: 4185
icon: sliders
works: offline
updated: 2026-12-08
related: [molecule-sketcher, nmr-processor, smiles-checker, nmr-impurity-checker]
sources:
  - "Increment methods: Grant DM, Paul EG (1964) Carbon-13 magnetic resonance II: chemical shift data for the alkanes, Journal of the American Chemical Society 86:2984; Lindeman LP, Adams JQ (1971) Carbon-13 NMR spectrometry: a method for the correlation of chemical shifts, Analytical Chemistry 43:1245; Shoolery JN (1959) rule for methylene protons, Varian technical bulletin; benzene and alkene substituent increments as tabulated in Pretsch E, Buhlmann P, Badertscher M, Structure Determination of Organic Compounds, Springer (4th ed. 2009)."
  - "Checks: carbon and proton counts and symmetry classes against RDKit, the benzene increment arithmetic against an independent python implementation, multiplet intensities against scipy.stats.binom, the shift pairing against scipy.optimize.linear_sum_assignment, and a mean error on 12 simple compounds against measured shifts. Drawings are fibub's own."
flow:
  - { icon: flask, label: "Structure" }
  - { icon: calculator, label: "Predict" }
  - { icon: curve, label: "Spectrum" }
  - { icon: check, label: "Compare" }
---

## What it does

When you make or isolate a compound, the first question is whether the NMR spectrum looks like what you expected. This tool predicts it. Type or paste a SMILES (or a MOL file) and it estimates the 13C chemical shift of every distinct carbon and the 1H shift of every distinct proton group, tells you how each proton signal should split and with what J values, simulates the spectrum at the field you choose, and compares the prediction with the shifts you measured. It is meant for the quick job people do with the prediction function of ChemDraw or MestReNova (this tool is not affiliated with either): plan an assignment, spot a wrong structure, or check a few signals.

Be clear about what it is. It is a rule-based estimate: base shifts for each kind of carbon and proton plus additive corrections for the neighbouring groups (alkane, alkene, benzene and Shoolery-type increments), written as simple rules. It is not a quantum chemical calculation and not a database look-up, so typical errors are a few ppm for 13C and a few tenths of a ppm for 1H, and larger for crowded, charged, strained or heavily conjugated molecules. Everything runs in your browser and your structure is not uploaded. To draw a structure first use the [[molecule-sketcher]], to process a measured spectrum use [[nmr-processor]], and to flag solvent and impurity peaks use [[nmr-impurity-checker]].

![Simulated 1H spectrum of ethyl acetate at 400 MHz: a quartet near 4.1 ppm, a singlet near 2.2 ppm and a triplet near 1.2 ppm](/guides/nmr-shift-predictor/ethyl-acetate-1h.png)

*Ethyl acetate, 400 MHz, 1 Hz line width: the CH2 quartet, the acetyl singlet and the CH3 triplet.*

**Privacy:** your structure and shifts stay in the browser. Nothing is uploaded or stored.

## How to use it

1. Type a SMILES such as CCOC(C)=O, pick an example, or paste a MOL file. The structure is drawn with numbered atoms, with the formula and the number of distinct signals.
2. Choose 1H or 13C. For 1H the table lists each proton group with its shift, its atoms, the number of hydrogens, the multiplicity and J values; for 13C each distinct carbon with its shift and type.
3. Set the spectrometer frequency and line width to see how the spectrum would look on your instrument, and zoom into a region to read a multiplet.
4. To compare, paste your measured shifts for the chosen nucleus. Predicted and measured peaks are paired in order and the differences, mean error and largest error are shown; measured peaks appear as dashed lines on the spectrum.
5. Save the peak table as CSV, copy it, download the spectrum as PNG or SVG, or the full result as an image, PDF or Word file.

## What each setting does

- **Frequency**: the 1H frequency of the magnet; the 13C axis uses 25.1 % of it. A higher field spreads multiplets further apart in ppm.
- **Line width**: full width at half height of every line in Hz. Small values resolve couplings; large values mimic a poor shim or a broad signal.
- **Zoom**: restricts the plot to a ppm window, with the same resolution, so splitting patterns are visible.
- **Shift error**: the plus-or-minus beside each shift is a typical error for that kind of site, not a confidence interval.

## The method

Each carbon is classified (sp3, alkene, aromatic, carbonyl, nitrile, alkyne). Sp3 carbons use the additive alkane rule delta = -2.3 + sum of increments for carbons and substituents by distance (alpha, beta, gamma, delta) plus branching and ring corrections. Alkene carbons start at 123.3 ppm and benzene carbons at 128.5 ppm and add substituent increments for the same carbon, the neighbours and the other positions; carbonyls use a base value by type adjusted for conjugation and ring size; common heteroaromatic rings have their own base values. Protons follow a Shoolery-type rule for CH2 and CH groups (0.23 + sum of substituent constants when there are two or more substituents, a base plus 0.85 times the constant otherwise), a smaller increment for substituents on the neighbouring carbon, benzene ortho, meta and para increments, and alkene geminal, cis and trans increments. Multiplicities follow the n + 1 rule from protons on neighbouring carbons, grouped by equivalence (topological symmetry), with typical J values: 7 Hz open-chain, 8 Hz ortho and 2 Hz meta aromatic, about 15.5 Hz trans and 10 Hz cis vinyl, 2 Hz for aldehydes. The spectrum is the sum of Lorentzian lines at the first-order line positions.

## Worked example

Ethyl acetate, CCOC(C)=O. The page predicts 13C signals at 172.0 (C=O), 60.8 (OCH2), 17.7 (CH3 of the acetyl group) and 14.3 ppm (CH3 of the ethyl group), against measured values near 171.1, 60.4, 21.0 and 14.2: mean difference 1.1 ppm, largest 3.3 ppm for the acetyl methyl. For 1H it predicts 4.09 (2H, quartet, J about 7 Hz), 2.18 (3H, singlet) and 1.27 ppm (3H, triplet), against measured 4.12, 2.04 and 1.26. Over twelve simple benzene, carbonyl, alkene and alcohol compounds the mean absolute error was about 0.7 ppm for carbon and 0.1 ppm for hydrogen; those compounds are the easy cases and some of them guided the choice of constants, so expect errors several times larger for polyfunctional molecules.

## Limits

No molecule-specific 3D effects: conformers, hydrogen bonding, solvent, concentration and pH change real shifts (OH and NH shifts are shown as typical values and flagged as variable). It does not distinguish diastereotopic protons or stereo-isomers, ignores second-order effects and long-range couplings, assumes E for acyclic double bonds, and has only rough rules for rings with several heteroatoms, fused heterocycles, strained rings, charged atoms and elements other than C, H, N, O, F, Cl, Br, I and S. It does not predict 13C intensities beyond equal weight per carbon type. A neural-network or database predictor will usually be more accurate on drug-like molecules; use this for transparent, instant estimates and teaching.

## FAQs

**Can I draw the molecule instead?** Draw it in the Molecule sketcher and copy its SMILES here.

**Why is my OH peak just a singlet?** OH and NH protons usually exchange quickly, so they are shown as broad singlets without coupling.

**Why are two protons of the same CH2 not shown separately?** The model treats them as equivalent. In chiral molecules they can differ; real spectra then show a more complex pattern.
