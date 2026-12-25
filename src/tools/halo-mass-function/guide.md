---
name: Halo mass function
num: 4045
shelf: science
code: T1745
section: galactic-and-extragalactic-astronomy
title: "Halo mass function: Press-Schechter, Sheth-Tormen, Tinker, halo bias, NFW concentration and cluster counts online"
seoTitle: "Halo mass function calculator: Tinker, ST, bias, counts"
summary: "Compute sigma(M), the halo mass function (Press-Schechter, Sheth-Tormen, Tinker 2008, Watson 2013), halo bias, NFW concentration, mass-definition conversion and expected cluster counts for any flat cosmology."
status: live
ads: true
order: 4045
icon: sliders
works: offline
updated: 2026-12-08
related: [matter-power-spectrum, cosmology-calculator, fisher-forecast, gravitational-lensing, weak-lensing]
sources:
  - "Press, W. H. and Schechter, P. (1974), Formation of galaxies and clusters of galaxies by self-similar gravitational condensation, The Astrophysical Journal 187, 425; Sheth, R. K. and Tormen, G. (1999), Large-scale bias and the peak background split, Monthly Notices of the Royal Astronomical Society 308, 119."
  - "Tinker, J. et al. (2008), Toward a halo mass function for precision cosmology: the limits of universality, The Astrophysical Journal 688, 709 (spherical-overdensity mass function with its redshift evolution); Tinker, J. L. et al. (2010), The large-scale bias of dark matter halos, The Astrophysical Journal 724, 878."
  - "Watson, W. A. et al. (2013), The halo mass function through the cosmic ages, Monthly Notices of the Royal Astronomical Society 433, 1230; Sheth, R. K., Mo, H. J. and Tormen, G. (2001), Ellipsoidal collapse and an improved model for the number and spatial distribution of dark matter haloes, MNRAS 323, 1."
  - "Duffy, A. R. et al. (2008), Dark matter halo concentrations in the WMAP5 cosmology, MNRAS 390, L64; Bhattacharya, S. et al. (2013), Dark matter halo profiles of massive clusters: theory vs. observations, The Astrophysical Journal 766, 32; Bryan, G. L. and Norman, M. L. (1998), Statistical properties of X-ray clusters, The Astrophysical Journal 495, 80 (virial overdensity)."
  - "sigma(M) uses the Eisenstein and Hu (1998) transfer function from the matter power spectrum tool. Checked against colossus (an independent implementation of the same fits) and scipy.integrate.quad for the counts; see tests/research2/halo-mass-function.mjs."
flow:
  - { icon: sliders, label: "Cosmology" }
  - { icon: curve, label: "dn/dlnM" }
  - { icon: target, label: "Counts" }
---

## What it does

A halo mass function says how many dark matter haloes of each mass exist per unit volume at a given redshift. It is the link between a cosmological model and the abundance of galaxy clusters, the first galaxies, and the haloes that host quasars and galaxy groups. This tool does the everyday jobs people open colossus or hmf for: it turns the linear power spectrum into σ(M), the rms density fluctuation in a sphere that holds mass M, and from that gives the Press-Schechter, Sheth-Tormen, Tinker et al. (2008) and Watson et al. (2013) mass functions for any overdensity definition (200 times mean, 200 times critical, 500c, virial). It also gives the linear halo bias, the NFW concentration from the Duffy et al. (2008) or Bhattacharya et al. (2013) fits, conversion of a halo mass between definitions, and the number of clusters you would expect in a survey of a given area and redshift range. Everything runs in your browser; nothing is uploaded.

It uses the Eisenstein and Hu (1998) fit for the power spectrum, so σ(M) is good to about a few percent compared with a Boltzmann code, and there are no massive neutrinos or baryonic effects. For the spectrum behind σ(M) see the [[matter-power-spectrum]], for volumes and distances the [[cosmology-calculator]], and to turn abundances into parameter errors the [[fisher-forecast]].

## How to use it

1. Pick a preset or type h, Ωm, Ωb, n_s, σ8 and the dark energy parameters w0 and wa (w = −1 and 0 is a cosmological constant), then a redshift.
2. Choose the mass definition. The mass function fits are calibrated for particular definitions, so match the one your simulation or survey uses.
3. Choose the main mass function and the concentration model. All four fits appear in the plots; the main one is used for the table and the cluster counts.
4. Type a halo mass to see σ, the peak height, the abundance, the bias, the concentration and the same halo in every other definition.
5. Set a mass threshold, redshift range and sky area for cluster counts, and download the tables as CSV or the report as PNG, PDF or Word.

## What each setting does

- **Mass definition**: Δ times the mean matter density (m), times the critical density (c), or the virial overdensity of Bryan and Norman (1998). The Tinker fit covers 200 to 3200 times the mean; outside that it is switched off with a message.
- **Redshift**: the mass function is evaluated at this redshift by scaling σ(M) with the linear growth factor D(z)/D(0), computed from the growth equation for your dark energy.
- **Main mass function**: Tinker et al. (2008) for spherical-overdensity masses, Sheth-Tormen and Watson (2013, friends of friends) are universal curves, and Press-Schechter is the original spherical-collapse formula.
- **Concentration (blank = from the model)**: type your own NFW concentration to convert masses with it.
- **Mass threshold, z range, area**: set the survey for the counts. The count is the true number of haloes above the mass; a real survey needs its selection function on top.

## Method

σ²(M) = ∫ k²P(k)W²(kR)/(2π²) dk with a tophat window and R = (3M/4πρ̄m)^(1/3); σ(M) is tabulated once on a log grid and interpolated with a cubic spline, which also gives dlnσ/dlnM. The mass function is dn/dlnM = (ρ̄m/M) f(σ) |dlnσ⁻¹/dlnM| with f(σ) the fit: Press-Schechter f = √(2/π) ν e^(−ν²/2), ν = δc/σ and δc = 1.686; Sheth-Tormen with a = 0.707, p = 0.3 and A = 0.3222; Tinker f = A[(σ/b)^(−a) + 1] e^(−c/σ²) with parameters interpolated in Δ and evolved as (1+z)^(−0.14), (1+z)^(−0.06) and (1+z)^(−α); Watson (FoF) f = 0.282[(1.406/σ)^2.163 + 1] e^(−1.210/σ²). Bias is the peak-background split of Press-Schechter, the ellipsoidal fit of Sheth, Mo and Tormen (2001), or Tinker et al. (2010). Conversion between definitions solves the NFW mean-density condition for the new radius. Cluster counts are N = Ω ∫ dz (c/H) χ² n(>M, z) with χ the comoving distance.

## Worked example

Take h = 0.7, Ωm = 0.3, Ωb = 0.05, n_s = 0.96, σ8 = 0.8, a CMB temperature of 2.7255 K and the 200m definition. For M = 10¹⁴ M☉/h at z = 0 the tool gives σ = 0.909, a peak height ν = 1.855, and a Tinker abundance dn/dlnM = 4.40 × 10⁻⁵ (h/Mpc)³; colossus gives 4.40 × 10⁻⁵. At z = 1 the same halo has σ = 0.556, ν = 3.03 and dn/dlnM = 6.13 × 10⁻⁶ (colossus 6.15 × 10⁻⁶): clusters of this mass are seven times rarer then. The Tinker bias at z = 0 is 2.13. A halo of M200c = 10¹⁴ M☉/h with the Duffy concentration c200c = 4.11 has M200m = 1.45 × 10¹⁴ M☉/h (c = 6.95). Haloes above 2 × 10¹⁴ M☉/h (200m) in 100 square degrees between z = 0.2 and 1 number 167 (scipy integration of the colossus mass function: 167.1), with a typical bias near 5.7.

## Limits

- Linear power from a fitting formula: no massive neutrinos, no baryonic or warm dark matter effects, no running of the spectral index. colossus and hmf can use CAMB or CLASS spectra, which this tool does not.
- Calibrated mass function fits are good to 5 to 10 percent where they were calibrated (Tinker: 200 to 3200 times the mean, z up to 2.5); beyond that you are extrapolating. Press-Schechter is only for comparison.
- Concentration fits are power laws calibrated for 10¹¹ to 10¹⁵ M☉/h and z up to 2; the table warns when you go outside. Scatter in concentration and the mass-observable relation are not included.
- Counts are for flat universes and are not convolved with any selection function, mass scatter or Eddington bias.

## FAQs

**Why are the units M☉/h?** The power spectrum tools use h-scaled units so the numbers do not change when you vary h. To get M☉, divide the mass in M☉/h by h.

**Why does Press-Schechter disagree with the others?** It assumes spherical collapse and finds too few haloes at cluster mass and too many small ones; Sheth and Tormen fixed this with ellipsoidal collapse and the later fits were tuned to N-body simulations.

**Which fit should I use?** Match the mass definition of your data: Tinker et al. (2008) for spherical-overdensity masses, Watson et al. (2013) for friends-of-friends masses.

**What does the peak height mean?** ν = δc/σ(M, z). A halo with ν = 3 comes from a 3σ fluctuation and is rare and strongly biased.
