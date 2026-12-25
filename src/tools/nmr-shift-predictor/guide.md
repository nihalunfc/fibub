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
  - "Silicon, alkyne and ortho-ketone rules (2026-12-08): typical shifts of tetramethylsilane, hexamethyldisiloxane, phenyl-, allyl- and phenylethynyl-trimethylsilane, benzyl tert-butyldimethylsilyl ether, diphenylacetylene, 1-phenylpropyne and 2-substituted acetophenones as listed in the SDBS database (AIST, Japan) and in Pretsch, Buhlmann, Badertscher (Structure Determination of Organic Compounds); 29Si environments after Marsmann H (1981) NMR Basic Principles and Progress 17:65. Acetylene 71.9 ppm base with substituent increments fitted to propyne, phenylacetylene, diphenylacetylene and PhC#C-SiMe3. The list on the page marks which compounds were used to adjust a rule."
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

Ethyl acetate, CCOC(C)=O. The page predicts 13C signals at 172.0 (C=O), 60.8 (OCH2), 21.0 (CH3 of the acetyl group) and 14.3 ppm (CH3 of the ethyl group), against measured values near 171.1, 60.4, 21.0 and 14.2: mean difference 0.4 ppm, largest 0.9 ppm for the carbonyl. For 1H it predicts 4.09 (2H, quartet, J about 7 Hz), 2.18 (3H, singlet) and 1.27 ppm (3H, triplet), against measured 4.12, 2.04 and 1.26. Over twelve simple benzene, carbonyl, alkene and alcohol compounds the mean absolute error was about 0.5 ppm for carbon and 0.08 ppm for hydrogen (after the 2026-12-08 rule updates: a methyl on a carbonyl, such as the acetyl methyl above, now sits 3.3 ppm higher than the plain alkane rule gave, and a methyl aryl ether such as anisole 2.4 ppm higher); those compounds are the easy cases and some of them guided the choice of constants, so expect errors several times larger for polyfunctional molecules.

## Silicon, alkynes and ortho-substituted ketones

**Silicon.** SiMe3 and tert-butyldimethylsilyl (TBS) groups are common in papers, so the tool now has rules for them. The Si-CH3 and the tert-butyl on silicon are tabulated by what else is on the silicon: tetramethylsilane 0.0 ppm (13C) and 0.00 (1H), alkyl-SiMe3 about -1.5 and 0.00, aryl-SiMe3 -1.1 and 0.25, alkynyl-SiMe3 0.0 and 0.20, a trimethylsilyl ether about 1.2 and 0.08, a disiloxane 2.0, a TBS ether -5.3 and 0.05 with the tert-butyl at 25.9, 18.3 (13C) and 0.90 (1H). Other carbons next to silicon use an alpha increment of +4.5 ppm (13C) and a 1H constant that makes an alkyl CH2 next to silicon about 0.5 ppm; the silicon is not counted as an alkane neighbour, and the oxygen of a silyl ether is treated as in the alcohol (PhCH2OTBS 65.0 against benzyl alcohol 65.2). Silicon on a benzene ring adds +10.9, +4.9, -0.6 and +0.4 ppm at ipso, ortho, meta and para. 29Si is a table of typical shifts by environment, not an additive model: Me4Si 0, aryl-SiMe3 -4.5, alkynyl-SiMe3 -18, vinyl -7, a trialkylsilyl ether +17, a TBS ether +19, a disiloxane +7, a chlorosilane +30, dialkoxy -4, trialkoxy -41 and tetraalkoxy -82, each good to about 5 ppm; silicon with an Si-H or an unlisted pattern gets a rough guess flagged as such. Tin, germanium and other elements still have no rules.

**Internal alkynes.** An alkyne carbon is now worked out from acetylene (71.9 ppm) with an increment for each group on the same carbon and on the other one: methyl +7.2 and -5.0, longer alkyl +12.5 and -4.3, phenyl +11.6 and +5.3, silyl +16.5 and +21.5. That puts diphenylacetylene at 88.8 (measured 89.4, it was 83) and PhC≡C-SiMe3 at 93.7 and 105.0 (measured 94.2 and 105.2). Groups outside this table (for example a carbonyl or a heteroatom on the alkyne) keep the older rough values.

**Ortho-substituted aryl ketones.** A group next to the C=O on the ring twists the carbonyl out of the plane of the ring, so it loses its conjugation: the C=O and the carbon next to it move down field. The tool adds +3.4 (C=O) and +3.0 (alpha carbon) for one ortho alkyl or aryl group, +2.0 and +4.8 for one ortho oxygen, nitrogen or halogen, and +8 and +5.5 for two ortho groups (a mesityl ketone), and raises the ring carbon that carries the ketone by 5 ppm when the ortho group is an oxygen or nitrogen. 2'-Methoxyacetophenone now gives C=O 200.0 (199.8 measured) and 128.4 for the ring carbon (128.3), instead of 198.0 and 123.4. These steps were fitted to a handful of compounds, so treat them as good to a couple of ppm.

**How accurate is it?** The page has a fold-out list of 16 known compounds with the typical literature shifts and the prediction side by side, and says which of them were used to adjust a rule. Over all 16 the mean error is 0.6 ppm for 13C and 0.06 ppm for 1H; over the four compounds not used to adjust a rule it is 0.6 ppm and 0.06 ppm. That is a small, easy set, so it flatters the tool: unknown polyfunctional compounds are still off by several ppm. The literature values are the usual textbook figures for CDCl3 and vary in the last digit between papers; check against SDBS or your own reference spectrum.

## Limits

No molecule-specific 3D effects: conformers, hydrogen bonding, solvent, concentration and pH change real shifts (OH and NH shifts are shown as typical values and flagged as variable). It does not distinguish diastereotopic protons or stereo-isomers, ignores second-order effects and long-range couplings, assumes E for acyclic double bonds, and has only rough rules for rings with several heteroatoms, fused heterocycles, strained rings, charged atoms and elements other than C, H, N, O, F, Cl, Br, I, S and Si (silicon has rules only for the groups above, and no Si-H protons). It does not predict 13C intensities beyond equal weight per carbon type. A neural-network or database predictor will usually be more accurate on drug-like molecules; use this for transparent, instant estimates and teaching.

## FAQs

**Can I draw the molecule instead?** Draw it in the Molecule sketcher and copy its SMILES here.

**Why is my OH peak just a singlet?** OH and NH protons usually exchange quickly, so they are shown as broad singlets without coupling.

**Why are two protons of the same CH2 not shown separately?** The model treats them as equivalent. In chiral molecules they can differ; real spectra then show a more complex pattern.
