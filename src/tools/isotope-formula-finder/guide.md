---
name: Formula finder
num: 4008
shelf: science
code: T1708
section: analytical-chemistry
title: "Formula finder: molecular formula from accurate mass and isotope pattern"
summary: "Type a measured m/z and optional isotope peaks to get ranked molecular formulas: mass error, Seven Golden Rules filters and isotope-pattern match. Runs in your browser."
status: live
ads: false
order: 4008
icon: flask
works: offline
updated: 2026-12-08
related: [isotope-pattern-calculator, molar-mass-calculator, peptide-mass-calculator, chromatography-calculator]
sources:
  - "Element and isotope masses and abundances are the standard IUPAC values used by the isotope pattern calculator. The filters follow Kind and Fiehn 2007, Seven Golden Rules for heuristic filtering of molecular formulas obtained by accurate mass spectrometry (BMC Bioinformatics 8:105). The isotope score is a cosine similarity of the M, M+1, M+2 ... peak intensities; the mass score is a Gaussian in ppm. Checked against a brute-force enumeration and a separate isotope convolution in Python."
flow:
  - { icon: sliders, label: "Enter m/z" }
  - { icon: curve, label: "Add pattern" }
  - { icon: check, label: "Rank" }
  - { icon: download, label: "Save" }
---

## What it does

You measured an accurate mass on an Orbitrap, a time-of-flight or an FT-ICR and want to know which molecular formulas it could be. Type the m/z, choose the ion type and a ppm tolerance, and the tool lists every formula of the elements you allow whose calculated mass is inside the window. It is the free, in-browser version of the formula-prediction step people open instrument software or SIRIUS for.

Many formulas fit a mass, especially above 300 u. Two things narrow it down. First, the "Seven Golden Rules" filters throw out formulas that cannot exist or almost never do (negative or fractional ring-and-double-bond counts, impossible valences, silly H/C or heteroatom ratios). Second, if you paste the isotope peaks (M, M+1, M+2 ...), each candidate's calculated pattern is compared with yours, which separates formulas with the same mass but different atoms. Candidates are ranked by both, and the best ones are drawn against your spectrum.

Privacy: the numbers you type or open stay in your browser and nothing is uploaded. For the pattern of one known formula use the [[isotope-pattern-calculator]]; for molar masses use the [[molar-mass-calculator]]; to check peptides use the [[peptide-mass-calculator]].

![Measured isotope peaks (circles) against the calculated pattern of C8H10N4O2 (bars) for caffeine [M+H]+](/guides/isotope-formula-finder/figure.png)

## How to use it

1. Type the measured m/z of your ion (for example 195.0877) and pick the ion type: [M+H]+, [M+Na]+, [M-H]- and so on.
2. Set the tolerance in ppm. Orbitrap and FT-ICR data are often within 1 to 3 ppm; time-of-flight 5 to 10.
3. Optional but powerful: paste the measured isotope peaks, one "m/z intensity" per line, or open a CSV. Include the monoisotopic peak.
4. Open **Elements and filters** and keep only the elements your sample can contain. Turning on Cl, Br or S widens the search but also shows how strongly their patterns separate candidates.
5. Read the table. Tap a row to see that candidate's calculated peaks against yours. Download the list as CSV or copy the top formula.

## What each setting does

- **Ion type**: what was added to or removed from the molecule. The tool subtracts it (and the electron mass) to get the neutral molecule's mass.
- **Mass tolerance**: the window around the neutral mass, in parts per million of the measured m/z.
- **Element limits**: the fewest and most atoms tried of each element. A maximum of 0 removes the element.
- **LEWIS rule**: the ring and double bond count (RDBE) of a neutral molecule must be a whole number of at least 0.
- **SENIOR rule**: the sum of valences must be even, and large enough to join all the atoms into one molecule.
- **H/C ratio and element/C ratios**: reject formulas with unusual hydrogen or heteroatom content. Common covers about 99.7 % of known compounds; extended covers more.
- **N, O, P, S combinations**: limits when several of these heteroatoms occur together.
- **Isotope weight**: how much of the score comes from the isotope pattern (default 0.6) rather than the mass error.

## How the score works

The mass score is exp(-0.5 (e / s)^2) where e is the error in ppm and s is the tolerance divided by 2.5. The isotope score is the cosine similarity between the measured and calculated intensities of M, M+1, M+2 ..., matching each peak within 3 times the tolerance (at least 5 mDa). The score shown is 100 times (0.4 mass score + 0.6 isotope score) when peaks are given, and 100 times the mass score otherwise. It is a ranking aid, not a probability.

## Worked example

Caffeine, measured as [M+H]+ at m/z 195.0877 with peaks 195.0877 (100), 196.0902 (10.3) and 197.0922 (0.9), at 5 ppm, with C up to 60, H up to 120, N up to 10, O up to 15, P up to 3 and S up to 4. Two formulas pass the filters inside the window: C8H10N4O2 (error 0.25 ppm, RDBE 6, pattern match 100.0 %, score 99.7) and C8H18OS2 (2.6 ppm, RDBE 0, pattern match 99.5 %, score 76.4). The mass error and the score already prefer caffeine; with a poorer isotope match the gap would widen. The numbers in this example are checked in the test suite against a brute-force enumeration and a separate isotope calculation.

## Limits: what the big packages do that this does not

- SIRIUS and vendor software also use MS/MS fragmentation trees, adduct detection across many peaks and structure databases; this tool uses the MS1 mass and isotope pattern only.
- The pattern comparison uses unit-mass peaks, not fine isotope structure, so it needs about 10,000 resolving power or less to match; it does not model your instrument's intensity bias.
- Element ranges, not mass-dependent default limits, are set by you. Very wide searches stop at a safe size and say so.
- Positive and negative ions with one or two charges are covered by the ion list; radical cations are in the list as M+. (EI).

## FAQs

**Why is the top answer wrong for my sample?** Accurate mass alone cannot decide above about 400 u. Add the isotope peaks, restrict the elements to what your sample can contain, and confirm with MS/MS.

**Which ion type should I pick?** The one your method forms. In positive electrospray it is usually [M+H]+, with [M+Na]+ in salty samples; in negative mode [M-H]-.

**Does it send my data anywhere?** No. Everything is calculated in your browser.

**What if nothing fits?** Widen the tolerance, add elements (Cl, Br, F, Na), try another ion type, or relax a filter. The message says how many formulas the filters removed.
