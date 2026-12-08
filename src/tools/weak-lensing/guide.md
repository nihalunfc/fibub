---
name: Weak lensing
num: 4126
shelf: science
code: T1826
section: galactic-and-extragalactic-astronomy
title: "Weak lensing: tangential shear profiles, NFW cluster mass fit and aperture mass online"
seoTitle: "Weak lensing calculator: NFW shear profile and mass fit"
summary: "Compute the convergence, tangential shear and reduced shear of an NFW halo, isothermal sphere or point mass, fit M200 and concentration to a pasted shear profile, and find the aperture mass, for any source and lens redshift."
status: live
ads: false
order: 4126
icon: sliders
works: offline
updated: 2026-12-08
related: [gravitational-lensing, halo-mass-function, cosmology-calculator, curve-fitter, dark-matter-detection]
sources:
  - "Navarro, J. F., Frenk, C. S. and White, S. D. M. (1997), A universal density profile from hierarchical clustering, The Astrophysical Journal 490, 493 (the NFW profile)."
  - "Bartelmann, M. (1996), Arcs from a universal dark-matter halo profile, Astronomy and Astrophysics 313, 697; Wright, C. O. and Brainerd, T. G. (2000), Gravitational lensing by NFW halos, The Astrophysical Journal 534, 34 (projected surface density, mean surface density and shear of an NFW halo)."
  - "Schneider, P. (1996), Detection of (dark) matter concentrations via weak gravitational lensing, Monthly Notices of the Royal Astronomical Society 283, 837 (aperture mass and its shear filter)."
  - "Duffy, A. R. et al. (2008), Dark matter halo concentrations in the WMAP5 cosmology, MNRAS 390, L64 (mass-concentration relation for 200 times critical)."
  - "Checked by fibub against SciPy: the NFW density integrated along the line of sight and over the disc with scipy.integrate.quad, flat-LCDM distances with quad, and the aperture mass with the convergence filter; see tests/research2/weak-lensing.mjs. Example catalogues are simulated (made up) and flagged as such."
flow:
  - { icon: sliders, label: "Lens" }
  - { icon: curve, label: "Shear" }
  - { icon: target, label: "Fit" }
  - { icon: scale, label: "Mass" }
---

## What it does

A massive cluster of galaxies bends the light of faint galaxies far behind it. Far from the centre the bending is too weak to make arcs. It only stretches each background galaxy a little, along the circle around the cluster. This is **weak lensing**. Averaging the stretch (the **tangential shear**) over thousands of galaxies in rings gives a profile that measures the cluster's mass without assuming it is in equilibrium. It is the everyday job people open weak-lensing cluster-mass pipelines for.

This tool does the profile part of that job:

- **Predict.** Give a lens redshift, a source redshift, a cosmology and a lens (an NFW halo from M200 and concentration, an isothermal sphere from its velocity dispersion, or a point mass). It draws the convergence κ, the tangential shear γ_t and the reduced shear g_t = γ_t / (1 − κ), and the excess surface density ΔΣ, with the critical density Σcr, r200 and the scale radius.
- **Fit.** Paste measured g_t (or γ_t) against radius, with uncertainties. It fits M200, and the concentration if you wish, with a weighted least-squares fit and reports the errors, χ² and the correlation between mass and concentration.
- **Aperture mass.** The Schneider (1996) filter turns the tangential shear into a weighted mean convergence inside a circle, for the model and for your data.

It does not draw the strong-lensing arcs or multiple images; the [[gravitational-lensing]] lab does that, and the shared NFW distances agree with it. To compare your mass with what the universe predicts, see the [[halo-mass-function]], and for distances see the [[cosmology-calculator]].

## How to use it

1. Pick an example, or set the lens redshift, source redshift, H₀ and Ωm.
2. Choose the lens model and type its mass and concentration (or tick the box to take c from the Duffy relation).
3. Read the facts and the two plots. Switch the radius between arcminutes and Mpc.
4. To fit data, paste three columns (radius, shear, uncertainty) in the fit box, or open a CSV file. Choose the radius unit, whether the shear column is reduced shear g_t or γ_t, and how the concentration is treated. The fit updates as you type.
5. Press "Simulate a new catalogue" to draw a noisy catalogue from the lens above (a fresh random draw each time) and see how well a given number of sources per square arcminute recovers the mass.
6. Download the profile or the fitted values as CSV, or the whole result as PNG, PDF or Word.

## What each setting does

- **Lens redshift and source redshift**: set the distances and Σcr = c²/(4πG) · Ds/(Dl Dls). All sources are placed at one redshift. Real catalogues have a spread; use the mean of Dls/Ds if you need to correct for it.
- **M₂₀₀ and concentration c**: the mass inside r200 (a sphere 200 times the critical density at the lens redshift), and c = r200 / rs. The NFW density is ρ = ρs / [(r/rs)(1 + r/rs)²].
- **Take c from the Duffy relation**: sets c = 5.71 (M₂₀₀ h / 2×10¹² M☉)^−0.084 (1 + z)^−0.47. Handy when the data cannot fix c.
- **Isothermal sphere σ**: κ = γ_t = θE / 2θ with θE = 4π (σ/c)² Dls/Ds.
- **Reduced shear or shear**: surveys measure g_t = γ_t / (1 − κ); the difference matters inside about 1 Mpc of a massive cluster.
- **Concentration in the fit**: fit it too (two parameters, strongly correlated with mass), take it from the Duffy relation at each trial mass, or hold it fixed at the value above.
- **Aperture radius θ**: the radius of the Schneider filter, in arcminutes.

## The method

For an NFW halo with x = R/rs and the scale density ρs = δc ρcrit(z), δc = (200/3) c³ / [ln(1 + c) − c/(1 + c)], the surface density is Σ(x) = 2 ρs rs (1 − F(x)) / (x² − 1), with F = arccosh(1/x)/√(1 − x²) for x < 1 and arccos(1/x)/√(x² − 1) for x > 1. The mean surface density inside x is 4 ρs rs h(x)/x² with h = ln(x/2) + F-type term. Then κ = Σ/Σcr, γ_t = (Σ̄ − Σ)/Σcr and g_t = γ_t / (1 − κ). The aperture mass is M_ap(θ) = 2π ∫ ϑ Q(ϑ) γ_t(ϑ) dϑ with Q = 6 (ϑ²/θ²)(1 − ϑ²/θ²)/(π θ²), which equals ∫ U κ d²ϑ for any circular lens. The fit minimises χ² = Σ ((g_model − g_i)/σ_i)² with Levenberg-Marquardt, started from a coarse grid, and takes uncertainties from (JᵀJ)⁻¹.

## Worked example

Take a cluster with M₂₀₀ = 10¹⁵ M☉, c = 4 at z = 0.3, sources at z = 1, H₀ = 70, Ωm = 0.3. The tool gives Σcr = 2835 M☉/pc², r200 = 1.862 Mpc and rs = 0.4656 Mpc. At R = 0.7 Mpc, κ = 0.0632, γ_t = 0.0686 and g_t = 0.0732. These match a numerical projection of the NFW density in SciPy to better than 0.01 %. The aperture mass at 1.5 Mpc is 0.0524 from both the shear filter and the convergence filter.

## Limits

Real weak-lensing pipelines also measure galaxy shapes from images, correct for the point-spread function, select background galaxies, fit a redshift distribution, model miscentring, cluster member contamination and the mass-sheet degeneracy, and fit the full 2D shear field with the cluster centre free. This tool starts from a binned tangential profile that you already have, with a known centre and one source redshift. Triaxiality and large-scale structure add scatter to real masses that is not in the formal error. Truncated NFW (BMO) and cored profiles are not included.

## FAQs

**Why is the weak-lensing mass different from the X-ray or dynamical mass?** They measure different things. Lensing responds to all mass along the line of sight and does not need equilibrium, but projected structure adds scatter, and the fitted mass depends on the assumed profile shape.

**Do I fit g_t or γ_t?** Fit whichever your catalogue gives. Shape measurements are of reduced shear, so g_t is the usual choice; the two differ by about 3 percent at R = 1 Mpc for the example cluster.

**Why does the fit give large errors on c?** Over 0.5 to 15 arcmin the profile bends only slowly, so mass and concentration trade off against each other. Fixing c from the Duffy relation shrinks the mass error but ties the answer to that relation.

**Is anything uploaded?** No. Pasted numbers and opened files are read and fitted in your browser only.
