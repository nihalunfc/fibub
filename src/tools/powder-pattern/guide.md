---
name: Powder pattern
num: 3964
shelf: science
code: T1665
section: crystallography
title: "Powder XRD pattern simulator: from a CIF or a typed cell, with structure factors and hkl peak list online"
summary: "Simulate a powder X-ray diffraction pattern from a CIF or a typed cell and atoms: hkl peak list with d, 2θ, multiplicity and intensity, Kα doublet, Caglioti peak widths, and an overlay of your measured pattern."
status: live
ads: false
order: 3962
icon: chart
works: offline
updated: 2026-12-08
related: [xrd-peak-calculator, cif-viewer, electron-diffraction-indexer, diffraction-patterns, miller-index-calculator, rietveld-refinement, small-angle-scattering]
sources:
  - "Structure factor, multiplicity and Lorentz-polarisation factor: Cullity and Stock, Elements of X-ray Diffraction (3rd ed., Prentice Hall, 2001), chapter 4; Giacovazzo et al., Fundamentals of Crystallography (3rd ed., Oxford, 2011). Atomic scattering factors: International Tables for Crystallography, Vol. C (2004), Table 6.1.1.4 (Cromer-Mann four-Gaussian coefficients for neutral atoms, elements 1 to 98). Peak widths: Caglioti, Paoletti and Ricci (1958), Nuclear Instruments 3, 223; pseudo-Voigt after Thompson, Cox and Hastings (1987), Journal of Applied Crystallography 20, 79. K-alpha wavelengths: Bearden (1967), Reviews of Modern Physics 39, 78."
  - "Checked against an independent numpy brute-force calculation of every hkl with space-group operators and form factors from the gemmi library, loosely against pymatgen's XRDCalculator, and the fcc, bcc and diamond absence rules (tests/research2/powder-pattern.mjs)."
flow:
  - { icon: file, label: "Open CIF" }
  - { icon: sliders, label: "Pick source" }
  - { icon: chart, label: "See pattern" }
  - { icon: check, label: "Compare" }
---

## What it does

A powder X-ray pattern is a list of lines: each family of lattice planes (h k l) reflects the beam at an angle 2θ given by Bragg's law, and the line's height depends on how the atoms in the cell scatter and add up their waves. This tool does the everyday jobs people open VESTA, Mercury or PowderCell for: take a structure from a CIF or from a typed cell, space group and atom list, and produce the peak list (hkl, d, 2θ, |F|, multiplicity, relative intensity) and the full simulated pattern with realistic peak shapes, then draw your measured pattern over it. It runs in your browser and your files are read locally.

It starts with silicon at Cu Kα, and has presets for NaCl, CsCl, copper, α-iron, rutile TiO₂, corundum Al₂O₃ and wurtzite ZnO. To turn a measured peak list into a cell or crystallite size, use [[xrd-peak-calculator]]; to look at the structure itself, [[cif-viewer]]; for the electron-diffraction version, [[electron-diffraction-indexer]].

## How to use it

1. Pick an example, or open a CIF file (or paste one under "Or paste a CIF"). A CIF fills the cell, the symmetry operators and the atoms with their displacement parameters (B, or U converted to B = 8π²U).
2. To enter a structure by hand, type the cell, choose a space group from the list (or "Operators typed", one operator per line) and give the atoms of the asymmetric unit as "element x y z occupancy B".
3. Choose the radiation. Cu, Mo, Co, Cr, Fe and Ag Kα come with the Kα1/Kα2 doublet; a single typed wavelength covers a synchrotron.
4. Set the 2θ range and step, the peak widths U, V, W and the peak shape η. Read the peak list and the plot; download the list or the pattern as CSV, or the plot as PNG, PDF or Word.
5. To compare with data, paste or open two columns (2θ, intensity). Use "Zero shift" for a sample-height error.

## What each setting does

- **Space group.** The operators generate every atom position in the cell from the atoms you list; special positions are merged, so Si at 1/8 1/8 1/8 in Fd-3m gives 8 atoms per cell. "Operators typed" accepts any operators, such as those from a CIF.
- **B (Å²).** The isotropic Debye-Waller factor exp(−B sin²θ / λ²) lowers the high-angle lines. Typical values are 0.3 to 1.5 Å².
- **Monochromator 2θ.** With a monochromator on the diffracted beam the polarisation factor changes from (1 + cos²2θ) to (1 + cos²2θ cos²2θm); leave it at 0 for none.
- **U, V, W and η.** FWHM² = U tan²θ + V tanθ + W (in degrees²). η blends Lorentzian (1) and Gaussian (0) shapes with the same width.
- **Kα2 / Kα1.** The weaker line of the doublet, normally half the intensity, shows up as a shoulder at high angle.

## How it works

Every hkl with d above the limit is listed. Reflections related by the point group of the operators (and by inversion, since powder data cannot tell h from −h) form one orbit, and the orbit's size is the multiplicity. One structure factor F = Σ occupancy × f(s) × exp(−B s²) × exp(2πi(hx + ky + lz)) is computed per orbit, where s = sinθ/λ and f is the four-Gaussian Cromer-Mann form factor. Orbits with the same d (such as 511 and 333 in a cubic cell) are merged into one line with the summed multiplicity. The intensity is m |F|² Lp, with Lp = (1 + cos²2θ) / (sin²θ cosθ) for no monochromator. Reflections whose |F| vanishes are systematic absences and are left out. Each line is drawn as an area-normalised pseudo-Voigt peak and the pattern is scaled so that the highest point is 100.

## Worked example

Silicon with a = 5.4309 Å at Cu Kα1 (1.540562 Å) gives the 111 line at d = 3.1355 Å, 2θ = 28.442°, multiplicity 8, then 220 at 47.302° (m = 12, relative intensity 64.5), 311 at 56.121° (m = 24, 37.5), 400 at 69.13°, 331 at 76.37° and 422 at 88.03°. The 200 and 222 lines are absent: the diamond structure removes reflections with mixed-parity hkl and those with h + k + l = 4n + 2. Rock salt shows the opposite pattern of strong and weak lines: 200 is the strongest because Na⁺ and Cl⁻ scatter in phase, while 111 (all odd) is weak because they scatter in antiphase (8.5 against 100). The test script reproduces these values from a separate numpy calculation.

## How the maths was checked

For seven structures (Si, NaCl, CsCl, Fe, rutile, corundum and ZnO) every line's d, 2θ, multiplicity and relative intensity matches a brute-force numpy calculation, in which gemmi supplies the space-group operators and the form-factor table and every hkl is computed individually. pymatgen's XRDCalculator agrees within a few intensity points when Debye-Waller factors are set to zero (it uses a different scattering-factor table). All 22 space groups produce the right number of operators, and the absence rules of fcc, bcc and diamond hold.

## Limits

- Not VESTA or GSAS-II: no anomalous dispersion (f′, f″), no ions (neutral-atom scattering factors only, so ionic compounds differ slightly at low angle), no anisotropic displacement, no preferred orientation, no absorption or microabsorption, no instrument asymmetry, no refinement.
- Peak widths come from U, V, W: crystallite-size and strain broadening are not computed (see [[xrd-peak-calculator]]).
- Space groups are listed for 22 common groups with standard settings (hexagonal axes for R); for any other group, paste the operators from a CIF.
- Elements from hydrogen to californium are supported. Partial occupancy scales the scattering; disorder is not modelled further.

## FAQs

**Why do some lines I expect not appear?** They are systematic absences: the atoms in the cell scatter exactly out of phase. The "reflections absent" count in the facts says how many were removed.

**Why is my measured pattern shifted?** Sample height and zero error move all lines by a roughly constant angle: use "Zero shift". A wrong lattice parameter instead moves lines by an amount that grows with angle.

**Is the CIF uploaded?** No. The file is read by your browser and discarded when you leave the page.

**What is multiplicity?** The number of equivalent planes that reflect at the same angle: 8 for {111} in a cubic cell, 6 for {100}.

**Can I use a different wavelength?** Choose "Single wavelength" and type it in ångström; the Kα2 line is then switched off.
