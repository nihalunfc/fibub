---
name: Liquid crystals
num: 4335
shelf: science
code: T2035
section: phase-and-thermal-behaviour
title: "Liquid crystal calculator: Maier-Saupe, Freedericksz, Jones calculus and defects"
seoTitle: "Liquid crystal calculator: Freedericksz and nematic order"
summary: "Explore nematic liquid crystals: the Maier-Saupe and Landau-de Gennes transitions, Frank elastic constants and the Freedericksz threshold, twisted nematic and ECB cell transmission by Jones calculus, and defect textures between crossed polarisers."
status: live
ads: true
order: 4335
icon: eye
works: offline
updated: 2026-12-08
related: [polarisation-calculator, ginzburg-landau, phase-field, ising-model, waveguide-modes]
sources:
  - "Maier, W. and Saupe, A. (1958, 1959, 1960), Eine einfache molekular-statistische Theorie der nematischen kristallinflussigen Phase, Z. Naturforsch. 13a, 564; 14a, 882; 15a, 287."
  - "de Gennes, P. G. and Prost, J. (1993), The Physics of Liquid Crystals, 2nd ed., Oxford University Press."
  - "Freedericksz, V. and Zolina, V. (1933), Forces causing the orientation of an anisotropic liquid, Trans. Faraday Soc. 29, 919."
  - "Deuling, H. J. (1972), Deformation of nematic liquid crystals in an electric field, Mol. Cryst. Liq. Cryst. 19, 123."
  - "Gooch, C. H. and Tarry, H. A. (1975), The optical properties of twisted nematic liquid crystal structures with twist angles up to 90 degrees, J. Phys. D 8, 1575."
  - "Jones, R. C. (1941), A new calculus for the treatment of optical systems, J. Opt. Soc. Am. 31, 488."
  - "Lebwohl, P. A. and Lasher, G. (1972), Nematic-liquid-crystal order: a Monte Carlo calculation, Phys. Rev. A 6, 426."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: curve, label: "Switch" }
  - { icon: eye, label: "View" }
  - { icon: download, label: "Save" }
---

## Nematic liquid crystals: order, switching and defects

A nematic liquid crystal is a fluid whose rod-like molecules point, on average, the same way. That one fact explains the display in your phone and the swirling dark brushes under a polarising microscope. This tool puts the core calculations of liquid crystal physics in one page: how order drops to zero at the nematic-isotropic transition (Maier-Saupe and Landau-de Gennes theory), how a cell responds to a voltage (Frank elasticity and the Freedericksz transition), how light passes through twisted and field-controlled cells (Jones calculus), and what the director does around a defect (a 2D relaxation seen between crossed polarisers). It covers the everyday jobs people turn to a liquid crystal simulation or a display-design package for, with the equations visible, and nothing you type leaves your device. To go further with light and polarisers see [[polarisation-calculator]]; for another Landau-type theory see [[ginzburg-landau]]; for domain growth and interfaces see [[phase-field]].

## How to use it

1. **Transition**: pick Maier-Saupe (enter T_NI) or Landau-de Gennes (enter a, B, C and T*). The curve is the order parameter S against temperature; the numbers give the jump, the latent heat and the limits of metastability.
2. **Freedericksz cell**: enter the elastic constants, permittivities and thickness, and slide the voltage. Nothing happens below V_th = pi sqrt(K11 / (eps0 delta eps)); above it the director tilts and the profile and switching times appear.
3. **Optics**: choose a field-controlled cell (it uses the profile above, between crossed polarisers at 45 degrees) or a twisted nematic. Read the transmission against voltage, wavelength or thickness.
4. **Defects**: choose the charge on the rim and press Relax. Use Shake and cool to let defects escape grid pinning. Rotate the polariser to see the brushes turn.

## What the settings mean

- **S**: the order parameter, <(3 cos^2 a - 1) / 2>: 1 for perfect alignment, 0 for random.
- **a, B, C, T***: Landau-de Gennes coefficients in f = (a/2)(T - T*) S^2 - (B/3) S^3 + (C/4) S^4. The cubic term B makes the transition first order.
- **K11, K22, K33**: splay, twist and bend stiffness. K11 sets the splay threshold.
- **Permittivities**: their difference, delta eps, is the strength of the electric torque.
- **Twist**: 90 degrees for a classic twisted nematic display.

## Method and equations

Maier-Saupe: S = <P2(cos theta)> in the mean field exp(S P2 U / kT), solved by Gauss-Legendre quadrature; the transition is where the nematic free energy equals the isotropic one. Landau-de Gennes: T_NI = T* + 2B^2 / (9aC), S_NI = 2B / (3C), T** = T* + B^2 / (4aC). Freedericksz: the first integral of the Euler-Lagrange equation gives the voltage and the thickness as integrals of the midplane tilt, which is solved exactly (no small-angle approximation). Jones calculus multiplies 2x2 matrices of 400 thin birefringent layers. The defect texture minimises sum (1 - cos 2 delta phi) / 4 over bonds with site-wise updates (Lebwohl-Lasher form of one-constant elasticity).

## Worked example

Maier-Saupe: the order jumps from 0 to 0.4290 at kT/U = 0.22019 with an entropy jump of 0.418 k_B per molecule, and the nematic cannot exist above kT/U = 0.2228 (scipy and the tool agree). Freedericksz: K11 = 6.4 pN, K33 = 10 pN, permittivity 18.5 along and 7 across the director gives V_th = 0.7876 V; at 1.5 times threshold the midplane tilt is 0.8419 rad (48.2 degrees), matching an independent boundary-value solution. A 5 micrometre twisted nematic with the default indices (1.53 and 1.71) at 550 nm and a 90 degree twist passes 94.70 percent between crossed polarisers and 5.30 percent between parallel ones, equal to the Gooch-Tarry formula. A rim charge of +1 relaxes into two +1/2 defects.

## Limits

Uniaxial order only (no biaxiality or Q-tensor dynamics), strong anchoring and zero pretilt, positive dielectric anisotropy in the voltage calculation, no flow or backflow, no refractive-index dispersion, normal incidence only (no 4x4 matrices), one Frank constant in the 2D defects. The preset parameter values are illustrative sizes, not measurements of a named material: enter your own material's values.

## FAQs

**Why does the threshold not depend on thickness?** Elastic torque and electric torque both scale with the thickness, so the voltage at which they balance does not.

**Why does the defect pair not annihilate?** On a grid, defects can stick; use Shake and cool.

**Why four brushes for a +1 defect?** The director turns through 2 pi, so it is parallel to a polariser axis four times.
