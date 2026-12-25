---
name: Fluid instabilities
num: 4518
shelf: science
code: T2218
section: fluid-dynamics
title: "Hydrodynamic stability calculator: Rayleigh-Bénard, Taylor-Couette, Orr-Sommerfeld"
summary: "Linear stability of six classic flows: Rayleigh-Taylor and Kelvin-Helmholtz growth rates with gravity and surface tension, Rayleigh-Plateau jet breakup, and eigenvalue solvers for Rayleigh-Bénard onset, Taylor-Couette onset at any gap and the Orr-Sommerfeld spectrum of plane Poiseuille flow."
status: live
ads: true
order: 4518
icon: sliders
works: offline
seoTitle: "Hydrodynamic stability: Rayleigh-Bénard, Orr-Sommerfeld"
updated: 2026-12-08
related: [boundary-layer, turbulence-2d, lattice-boltzmann, chebyshev-solver, potential-flow]
sources:
  - "Chandrasekhar, S. (1961), Hydrodynamic and Hydromagnetic Stability, Oxford: Rayleigh-Bénard critical values (ch. II), circular Couette flow equations (ch. VII), Rayleigh-Taylor and Kelvin-Helmholtz dispersion relations (ch. X and XI)."
  - "Rayleigh, Lord (1879), Proc. London Math. Soc. 10, 4: instability of jets. Drazin, P. G. and Reid, W. H. (2004), Hydrodynamic Stability, 2nd ed., Cambridge."
  - "Orszag, S. A. (1971), J. Fluid Mech. 50, 689: Orr-Sommerfeld by Chebyshev polynomials, Re_c = 5772.22 at α = 1.02056. Trefethen, L. N. (2000), Spectral Methods in MATLAB, SIAM (clamped fourth-derivative matrix)."
  - "Checked against scipy (linalg.eig of the Orr-Sommerfeld and Taylor-Couette generalised eigenproblems, special.iv, optimize) and the exact free-free value 27π⁴/4."
flow:
  - { icon: wave, label: "Flow" }
  - { icon: sliders, label: "Parameters" }
  - { icon: sigma, label: "Eigenvalues" }
  - { icon: chart, label: "Growth" }
---

## What it does

Every flow has a threshold where small ripples stop dying out and start to grow: a heavy liquid on top of a light one, wind over water, a dripping tap, a pan heated from below, a spinning cylinder, a channel flow at high Reynolds number. Linear stability theory finds that threshold and the fastest-growing wave. This tool covers the six classic textbook and research cases in one place. Three have closed-form dispersion relations. Three are eigenvalue problems that people usually solve with a few hundred lines of MATLAB or Python, or with spectral packages such as Dedalus or Chebfun, and here they run in the browser with Chebyshev collocation.

Pick the instability, type the fluids and speeds, and the growth rates, critical numbers, neutral curves, mode shapes or eigenvalue spectrum appear at once. For the boundary layer that becomes unstable through the same Tollmien-Schlichting waves, see [[boundary-layer]]; to watch flows go unstable and turbulent, use [[turbulence-2d]] or [[lattice-boltzmann]]; for spectral methods on your own equations, try the [[chebyshev-solver]].

## How to use it

1. Choose the instability from the list.
2. Type the densities, speeds, surface tension and gravity (Rayleigh-Taylor, Kelvin-Helmholtz), the jet size and speed (Rayleigh-Plateau), the wall types (Rayleigh-Bénard), the radius and rotation ratios (Taylor-Couette), or the Reynolds number and wavenumber (Orr-Sommerfeld).
3. Read the summary line, the facts and the plots. For Orr-Sommerfeld, press the button to locate the critical Reynolds number with this solver (it takes a few seconds; Stop works).
4. Copy the result or download the data as CSV, and the full report as PNG, PDF or Word.

## What each setting does

- **Densities, speeds, g, σ**: the two layers of Rayleigh-Taylor or Kelvin-Helmholtz; surface tension stabilises short waves and gravity stabilises long ones when the heavier fluid is below.
- **Jet radius, speed and initial ripple**: the ripple size sets how long the growth takes to pinch the jet (breakup time ln(a/ε)/ω).
- **Wall types**: rigid walls have no slip; free walls have no shear stress (an idealised free surface).
- **Your Rayleigh number**: gαΔT d³/(νκ) for your layer, compared with the critical value.
- **Radius ratio η and rotation ratio μ**: R₁/R₂ and Ω₂/Ω₁ for Taylor-Couette; the gap and viscosity convert the critical Reynolds number into a speed in rpm.
- **Re, α and Chebyshev points**: the Orr-Sommerfeld Reynolds number on the centre speed and half-height, the streamwise wavenumber, and the resolution (more points for larger Re).

## Method and equations

Rayleigh-Taylor: n² = A g k − σ k³/(ρ_h + ρ_l) with Atwood number A; the cutoff is k_c = √((ρ_h − ρ_l) g/σ) and the fastest wave is at k_c/√3. Kelvin-Helmholtz: ω = k(ρ₁U₁ + ρ₂U₂)/(ρ₁+ρ₂) ± √D with D = [gk(ρ₁−ρ₂) + σk³]/(ρ₁+ρ₂) − k²ρ₁ρ₂ΔU²/(ρ₁+ρ₂)². Rayleigh-Plateau: ω² = σ/(ρa³) x I₁(x)/I₀(x) (1 − x²), x = k a.

Rayleigh-Bénard solves (D² − k²)²W = Ra k² Θ and (D² − k²)Θ = −W; Taylor-Couette solves (DD* − k²)²u = 2k²Ω(r)v and (DD* − k²)v = 2A u for the full gap; both by Chebyshev collocation and inverse iteration, then a golden-section search over k for the critical point. Orr-Sommerfeld solves (U − c)(D² − α²)v − U″v = (D² − α²)²v/(iαRe) for U = 1 − y², with the clamped fourth-derivative matrix; all eigenvalues come from a complex Hessenberg QR, and the critical Reynolds number from a secant search on c_i = 0 inside a golden-section search over α.

## Worked example

Rayleigh-Bénard between rigid walls gives Ra_c = 1707.762 at k_c d = 3.1163 (rolls 2.02 d wide per pair); free walls give 657.511, which is 27π⁴/4 exactly; rigid below and free above gives 1100.65. Taylor-Couette with η = 0.875 and the outer cylinder at rest gives Re_c = 118.157 at k d = 3.1295; scipy's generalised eigensolver gives the same to 8 digits. Orr-Sommerfeld at Re = 10 000 and α = 1 gives the Tollmien-Schlichting wave c = 0.2375265 + 0.0037397 i (growing), and the critical-point search returns Re_c = 5772.22 at α = 1.0205. For water under air, Rayleigh-Taylor has a cutoff wavelength of 17.0 mm and a fastest wavelength of 29.5 mm growing at 37.3 per second, and Kelvin-Helmholtz needs a wind jump of at least 6.66 m/s. A 1 mm water jet at 2 m/s breaks into drops 3.78 mm across, 9.01 mm apart, after about 75 ms (15 cm down the jet).

## Limits

- Rayleigh-Taylor, Kelvin-Helmholtz and Rayleigh-Plateau are inviscid sharp-interface results; viscosity, finite shear layers and density gradients change the short waves.
- Taylor-Couette finds axisymmetric onset only, for 0 ≤ μ < η²; strongly counter-rotating cylinders first go unstable to spirals, which need the non-axisymmetric equations.
- Orr-Sommerfeld is two-dimensional temporal stability of plane Poiseuille flow. Squire's theorem makes 2D waves the first to go unstable, but transition in practice often happens far below Re_c through transient growth and 3D modes; Dedalus or a full Navier-Stokes code handle spatial stability, other base flows and non-modal growth.

## FAQs

**Why does the Orr-Sommerfeld spectrum look like a Y?** The eigenvalues fall on three branches: wall modes (A), centre modes (P) and a vertical line of strongly damped modes (S) at c_r ≈ 2/3. The tool plots all of them.

**Why is the rigid-wall value so much higher than the free one?** No-slip walls slow the rolls down near the boundaries, so more heating is needed before buoyancy beats friction.

**How accurate are the eigenvalue solvers?** With the default resolution they match scipy to 7 or more digits and the published critical values to all their printed digits.
