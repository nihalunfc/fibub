---
name: CMB acoustic peaks
num: 4410
shelf: science
code: T2110
section: galactic-and-extragalactic-astronomy
title: "CMB acoustic peaks: temperature power spectrum, peak positions and Silk damping online"
seoTitle: "CMB power spectrum calculator: acoustic peaks online"
summary: "Compute the CMB temperature power spectrum from the baryon, dark matter and neutrino densities: acoustic peak positions and heights, the sound horizon angle, Silk damping, and an overlay of your own measured spectrum."
status: live
ads: true
order: 4410
icon: sliders
works: offline
updated: 2026-12-08
related: [cosmic-recombination, matter-power-spectrum, cosmology-calculator, blackbody-calculator]
sources:
  - "Hu, W. and Sugiyama, N. (1995), Anisotropies in the cosmic microwave background: an analytic approach, The Astrophysical Journal 444, 489; Hu, W. and Sugiyama, N. (1996), Small-scale cosmological perturbations: an analytic approach, The Astrophysical Journal 471, 542."
  - "Ma, C.-P. and Bertschinger, E. (1995), Cosmological perturbation theory in the synchronous and conformal Newtonian gauges, The Astrophysical Journal 455, 7 (the equations and adiabatic initial conditions)."
  - "Hu, W. and White, M. (1997), The damping tail of cosmic microwave background anisotropies, The Astrophysical Journal 479, 568 (the diffusion scale k_D with polarisation)."
  - "Lewis, A., Challinor, A. and Lasenby, A. (2000), Efficient computation of CMB anisotropies in closed FRW models, The Astrophysical Journal 538, 473 (CAMB, used to check this tool); Peebles recombination and z_* from the cosmic recombination tool."
flow:
  - { icon: sliders, label: "Densities" }
  - { icon: wave, label: "Spectrum" }
  - { icon: target, label: "Peaks" }
  - { icon: check, label: "Overlay" }
---

## What it does

About 380,000 years after the Big Bang sound waves in the photon-baryon plasma were frozen into the cosmic microwave background. Their pattern on the sky, the temperature power spectrum D_ℓ against multipole ℓ, has a series of peaks whose positions, heights and fall-off carry the geometry of space, the amount of baryons and dark matter, the number of neutrino species and the primordial tilt. This tool computes that spectrum in your browser from a small semi-analytic Boltzmann model: it follows each Fourier mode of dark matter, baryons, the tightly coupled photon fluid and free-streaming neutrinos through the radiation era to last scattering, adds Silk damping and the thickness of the last-scattering layer, projects it onto the sky with exact spherical Bessel functions, and adds the integrated Sachs-Wolfe effect for large scales. It is the quick "what happens to the peaks if I change this" job people open CAMB or CLASS for, not a replacement for them.

You get the temperature spectrum, the sound-horizon angle θ* and acoustic scale ℓ_A, the positions and heights of the first peaks and troughs with their phase shifts, the odd-to-even peak height ratios, and an overlay of the Planck-like curve for comparison. Paste your own measured spectrum (ℓ, D_ℓ and optionally errors) to see it with the model and get a χ². Nothing is uploaded. For the physics that sets z* and the sound horizon use [[cosmic-recombination]], for the same ruler in galaxy clustering the [[matter-power-spectrum]], and for distances and ages the [[cosmology-calculator]].

## How to use it

1. Pick a preset or type h, the physical baryon density Ωb h², the cold dark matter density Ωc h², N_eff, the spectral index n_s, the amplitude A_s (in units of 10⁻⁹), the reionisation optical depth τ and the helium fraction.
2. Wait a few seconds: the background numbers appear at once and the spectrum fills in with a progress note. A Stop button halts a long run. Changing a number restarts it.
3. Read the headline (first peak position and height), the table of background numbers, and the table of peaks and troughs. Peak n is expected near ℓ_A (n − φ_n); the phase shift φ_n is listed.
4. Tick or untick the dashed Planck-like curve to compare. Paste or open measured data under the plot to overlay it.
5. Copy the result, download the spectrum as CSV, the plot as SVG, or a PNG, PDF or Word report.

## What each setting does

- **h**: the expansion rate today in units of 100 km/s/Mpc. At fixed Ωb h² and Ωc h², lowering h raises Ωm and makes the sky distance to last scattering shorter, so the peaks move to lower ℓ.
- **Ωb h², Ωc h²**: the physical densities of baryons and cold dark matter. More baryons load the photon fluid, which raises the odd (compression) peaks relative to the even ones; more dark matter lowers the first peak by changing the potential decay at last scattering.
- **N_eff**: the effective number of neutrino species. More radiation delays matter-radiation equality, shifts the peaks and raises the damping.
- **Σm (eV)**: the neutrino mass sum, one massive species as Planck and CAMB assume (0.06 eV is the minimum from oscillations). It changes the expansion history after last scattering and so the distance to it (about 0.16 percent in θ*); set 0 for massless.
- **n_s, A_s**: tilt and amplitude of the primordial scalar spectrum (pivot 0.05 per Mpc).
- **τ**: the optical depth to reionisation. The spectrum is multiplied by exp(−2τ) at ℓ above about 30; the reionisation bump in the largest angles is not modelled.
- **Largest multipole**: 1500, 2000 or 2500. Larger takes longer.

## The method

For a flat universe with matter, radiation (photons and N_eff neutrino species) and a cosmological constant, each mode k starts in the radiation era with the adiabatic initial conditions of Ma and Bertschinger (1995). A neutrino mass enters the background only, with the mean-energy approximation ρ_ν(a) = ρ_rel(a) √(1 + (a m / 3.15 k T_ν)²). The conformal-Newtonian-gauge equations for cold dark matter, baryons, the photon-baryon fluid in the tight-coupling limit and the neutrino multipole hierarchy are integrated with a fixed-step fourth-order Runge-Kutta scheme in ln a up to the redshift z* at which the optical depth is 1 (z* from Peebles' three-level recombination). The source at z* is the effective temperature (δγ/4 + ψ) plus the Doppler term θb/k. Silk damping is the envelope exp[−(k/(1.35 k_D))^1.2], where k_D is the diffusion scale of Hu and White (1997) integrated to z*, times a Gaussian for the thickness of the visibility peak. The exponent 1.2, the factor 1.35 and the width factor 0.7 are calibrated against CAMB on three different universes (Planck-like, baryon-rich, and N_eff = 4 with lower h); the physical scalings with the parameters come from the model. For k below 0.05 per Mpc the potentials are then followed to today with the photons treated as a free-streaming hierarchy to add the integrated Sachs-Wolfe effect (early and late). The multipoles are C_ℓ = 4π ∫ dlnk P_R(k) |Θ_ℓ(k)|², with Θ_ℓ = (δγ/4 + ψ) j_ℓ(kD) + (θb/k) j_ℓ'(kD) + ISW.

## Worked example

With the Planck-like preset (h = 0.674, Ωb h² = 0.0224, Ωc h² = 0.120, N_eff = 3.046, Σm = 0.06 eV, n_s = 0.965) and τ set to 0, the tool gives z* = 1090.1, a sound horizon r* = 144.4 Mpc and D_M = 13 870 Mpc, so 100 θ* = 1.0410 and ℓ_A = π/θ* = 301.8. CAMB with the same inputs gives 1.0412 and 144.4 Mpc. The first peak is at ℓ ≈ 226 with D = 6600 μK²; the second at ℓ ≈ 536 and the third at ℓ ≈ 816 (CAMB: 221, 537, 814; CAMB's first peak height is 6405, so the tool is 3 percent high there). Peak 1 is 2.27 times peak 2. Raise Ωb h² to 0.030 and that ratio climbs to 2.76 while ℓ_A moves to 308: more baryons, stronger odd peaks. Set N_eff = 4 and the first peak moves to ℓ ≈ 230.

## Limits

- It is a teaching model, not a precision code. Against CAMB (unlensed) peak heights agree within about 7 percent up to ℓ = 1500 and peak positions within 1 to 2 percent; the first peak is a few ℓ too high and the damping tail beyond ℓ ≈ 1800 can be 20 percent off.
- No gravitational lensing (it smooths the real peaks and fills the troughs), no polarisation (EE, TE, BB), no tensor modes, no reionisation bump at ℓ < 30, neutrino masses only in the background (no free-streaming suppression), no curvature, no dark energy beyond a cosmological constant.
- The photon-baryon fluid is treated at tight coupling with analytic damping rather than the full photon hierarchy through recombination.
- For parameter inference, use CAMB or CLASS with MCMC (Cobaya, CosmoMC) and the Planck likelihood.

## FAQs

**Why do the peaks have those positions?** A mode whose sound wave has just completed a compression (or rarefaction) at last scattering shows up as a peak. The first compression is at k r_s ≈ π, so on the sky ℓ ≈ π D_M / r_s = ℓ_A, reduced a little by a phase shift. Later peaks follow at roughly ℓ_A × (n − φ_n).

**Why do baryons make odd peaks higher?** The baryons add weight to the fluid, so compressions fall further into the potential wells than rarefactions rise out of them.

**Why does it take a few seconds?** It integrates about 270 modes and then sums over thousands of spherical Bessel functions. The page stays responsive and can be stopped.

**Can I overlay Planck data?** Yes: paste the binned spectrum as ℓ, D_ℓ, error (download it from the Planck Legacy Archive yourself); the tool reads it only in your browser.
