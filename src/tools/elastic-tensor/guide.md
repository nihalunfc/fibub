---
name: Elastic tensor
num: 4122
shelf: science
code: T1822
section: mechanical-behaviour
title: "Elastic tensor: Voigt-Reuss-Hill moduli, Born stability, directional Young's modulus and sound speeds"
summary: "Paste a 6 x 6 elastic stiffness matrix (or type the constants of a cubic, hexagonal, trigonal, tetragonal, orthorhombic or isotropic crystal) and get the Voigt, Reuss and Hill bulk, shear and Young's moduli, the Born stability test, anisotropy indices, directional Young's, shear and Poisson plots and Christoffel sound speeds."
status: live
ads: true
order: 4122
icon: sliders
works: offline
updated: 2026-12-08
related: [tensor-calculator, phonon-dispersion, stress-strain-analyser, powder-pattern, magnetic-materials]
sources:
  - "Hill, R. (1952), The elastic behaviour of a crystalline aggregate, Proc. Phys. Soc. A 65, 349. Voigt (1928) and Reuss (1929) averages are textbook; see also Nye, J. F. (1957), Physical Properties of Crystals."
  - "Universal anisotropy index: Ranganathan, S. I. and Ostoja-Starzewski, M. (2008), Phys. Rev. Lett. 101, 055504. Log-Euclidean index: Kube, C. M. (2016), AIP Advances 6, 095209. Pugh ratio: Pugh, S. F. (1954), Phil. Mag. 45, 823. Hardness estimate: Chen, X.-Q. et al. (2011), Intermetallics 19, 1275. Debye temperature: Anderson, O. L. (1963), J. Phys. Chem. Solids 24, 909."
  - "Directional properties follow the usual tensor formulas (as in ELATE, Gaillac, Pullumbi and Coudert 2016, J. Phys.: Condens. Matter 28, 275201). Checked in the tests against NumPy (full four-index tensors with einsum, eigh, a dense direction scan) and exact cubic identities."
  - "The presets are typical room-temperature literature values rounded for the example; use the numbers for your own sample."
flow:
  - { icon: table, label: "Matrix" }
  - { icon: check, label: "Stability" }
  - { icon: compass, label: "Directions" }
  - { icon: wave, label: "Sound" }
seoTitle: "Elastic tensor calculator: moduli, anisotropy, sound speed"
---

## What it does

A crystal's stiffness is a 6 × 6 matrix of constants Cij that links small strains to stresses. From it you can work out what a polycrystalline sample of the same material would do (the Voigt, Reuss and Hill averages of the bulk, shear and Young's moduli), whether the constants describe a stable crystal at all (the Born criterion), how different the crystal feels in different directions, and how fast sound travels along any direction. This tool does the everyday jobs people open ELATE or a spreadsheet of Voigt-Reuss-Hill formulas for, in the browser and with no upload. It is not affiliated with those packages.

Paste the matrix as 6 rows of 6 numbers, or a triangle of 21, or type one line such as `cubic 168.4 121.4 75.4` (also `hexagonal`, `trigonal`, `tetragonal`, `orthorhombic` and `isotropic E ν`). Pick a preset (copper, aluminium, iron, silicon, diamond, magnesium oxide, magnesium, titanium, zinc, quartz, sapphire, steel) to start from a real material. Constants from a first-principles code go straight in; the [[tensor-calculator]] and [[phonon-dispersion]] cover the neighbouring jobs of general tensor algebra and lattice vibrations, and the [[stress-strain-analyser]] works with measured curves.

## How to use it

1. Choose a preset, or paste your stiffness matrix in GPa (Voigt order 1 = xx, 2 = yy, 3 = zz, 4 = yz, 5 = xz, 6 = xy). The crystal axes a, b, c should lie along x, y, z.
2. Read the averages and the stability line. If the matrix fails the Born test, the page says so and shows nothing else, because every number after that would be meaningless.
3. Type a direction (x y z) to get Young's modulus, linear compressibility, the range of shear moduli and Poisson ratios, and the three sound speeds along it.
4. Choose a property and a cut plane to see a polar plot and an all-directions map. Download the moduli or the plane cut as CSV, the figures as PNG, or a report as PDF or Word.

## What each setting does

- **Density**: only used for sound speeds (v = √(C/ρ) along the symmetry directions) and the Debye temperature. Leave it out if you only need moduli.
- **Formula mass and atoms per formula unit**: only for the Debye temperature of Anderson (1963).
- **Show**: the property drawn. Shear modulus and Poisson's ratio depend on a second direction, so the plot shows the largest and smallest value over all perpendicular directions. Sound speeds show the fastest, middle and slowest wave.
- **Cut plane**: the plane whose circle of directions is drawn on the left. Dashed red parts of a plot are negative values, drawn by size.

## The method

With C in Voigt form and S = C⁻¹ (the compliance), the Voigt averages are K_V = [(C11 + C22 + C33) + 2(C12 + C13 + C23)]/9 and G_V = [(C11 + C22 + C33) − (C12 + C13 + C23) + 3(C44 + C55 + C66)]/15. The Reuss averages use the same combinations of S: 1/K_R = (S11 + S22 + S33) + 2(S12 + S13 + S23) and 15/G_R = 4(S11 + S22 + S33) − 4(S12 + S13 + S23) + 3(S44 + S55 + S66). The Hill value is the mean of the two, E = 9KG/(3K + G) and ν = (3K − 2G)/(2(3K + G)). A crystal is stable when all eigenvalues of C are positive. Along a unit vector n, 1/E(n) = S_ijkl n_i n_j n_k n_l, the linear compressibility is S_ijkk n_i n_j, and the sound speeds come from the eigenvalues ρv² of the Christoffel matrix Γ_ik = C_ijkl n_j n_l. The universal anisotropy index is A^U = 5 G_V/G_R + K_V/K_R − 6, which is 0 for an isotropic crystal.

## Worked example

Copper (cubic): C11 = 168.4, C12 = 121.4, C44 = 75.4 GPa. K_V = K_R = 137.07 GPa; G_V = 54.64, G_R = 40.03, so the Hill shear modulus is 47.34 GPa, E = 127.35 GPa and ν = 0.345. A^U = 1.824 and the Zener ratio 2·C44/(C11 − C12) = 3.209, strongly anisotropic. Young's modulus runs from 66.69 GPa along [100] to 191.1 GPa along [111]. Poisson's ratio goes from −0.136 to 0.819 depending on the directions. With ρ = 8960 kg/m³ the longitudinal speed along [100] is √(C11/ρ) = 4.335 km/s and along [111] 5.150 km/s. All of these are checked in the tests against NumPy.

## Limits

ELATE and similar packages also draw rotatable 3D surfaces, accept lattice-aware crystal directions, and read Materials Project and VASP files. This tool uses Cartesian directions, shows 2D cuts and an equal-area map, and has no 3D view. Third-order constants, temperature and pressure dependence, and elastic tensors of amorphous or textured aggregates are outside it. The Vickers hardness formula is an empirical estimate for covalent and ionic solids, not for metals.

## FAQs

**Why is my matrix refused as unstable?** Some eigenvalue of C is zero or negative, so the crystal would collapse under some strain. Check signs, the Voigt order (4, 5, 6 are shear terms yz, xz, xy) and units, and that C12 is smaller than C11 for cubic crystals.

**Do I need C66 for hexagonal crystals?** No: write `hexagonal C11 C12 C13 C33 C44` and C66 = (C11 − C12)/2 is filled in.

**Voigt or Reuss?** They bound the true polycrystal value; Hill's average is the common estimate. For a strongly anisotropic crystal the two differ a lot (copper's shear modulus: 54.6 against 40.0 GPa).

**Is anything stored or sent?** No. The matrix is read in this page and never leaves it.
