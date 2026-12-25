---
name: GW matched filter
num: 4127
shelf: science
code: T1827
section: relativity-and-gravitation
title: "GW matched filter: SNR, horizon distance, TaylorF2 templates and chirp-mass search online"
seoTitle: "Gravitational wave matched filter: SNR and horizon distance"
summary: "Compute the optimal signal-to-noise ratio and horizon distance of a compact binary for an analytic LIGO, Einstein Telescope-like or pasted noise curve with a TaylorF2 template, then run a matched filter on simulated noise and search over chirp mass."
status: live
ads: true
order: 4127
icon: wave
works: offline
updated: 2026-12-08
related: [gw-chirp, schwarzschild-orbits, cosmology-calculator, wavelet-viewer, fisher-forecast]
sources:
  - "Sathyaprakash, B. S. and Schutz, B. F. (2009), Physics, astrophysics and cosmology with gravitational waves, Living Reviews in Relativity 12, 2 (stationary-phase waveform, SNR, analytic noise fits)."
  - "Arun, K. G., Buonanno, A., Faye, G. and Ochsner, E. (2009), Higher-order spin effects in the amplitude and phase of gravitational waveforms emitted by inspiraling compact binaries: ready-to-use gravitational waveforms, Physical Review D 79, 104023 (TaylorF2 phasing coefficients to 3.5PN and the spin-orbit parameter)."
  - "Allen, B., Anderson, W. G., Brady, P. R., Brown, D. A. and Creighton, J. D. E. (2012), FINDCHIRP: an algorithm for detection of gravitational waves from inspiraling compact binaries, Physical Review D 85, 122006 (the matched-filter statistic)."
  - "Checked by fibub against SciPy: the SNR integral with scipy.integrate.quad, the PN coefficients as exact fractions, the luminosity distance, and the FFT matched filter on seeded noise; see tests/research2/gw-matched-filter.mjs. The aLIGO and initial LIGO noise curves are published analytic fits, not the collaborations' measured or official design files, and the Einstein Telescope and Cosmic Explorer curves are simplified fibub models. All example systems are made up."
flow:
  - { icon: sliders, label: "Binary" }
  - { icon: curve, label: "Noise" }
  - { icon: target, label: "SNR" }
  - { icon: search, label: "Filter" }
---

## What it does

A gravitational-wave detector's output is mostly noise. A signal from two merging black holes or neutron stars is found by **matched filtering**: the data are compared with a template of the expected waveform, weighted by how noisy each frequency is, and the result is a **signal-to-noise ratio** (SNR). A candidate is usually kept above SNR 8. This is the everyday job people open template-based search toolkits such as PyCBC for, in its simplest form.

This tool does four things:

- **Optimal SNR and horizon distance.** For two masses, a distance (or redshift) and a noise curve it integrates ρ² = 4 ∫ |h(f)|² / S_n(f) df from your start frequency to the last stable orbit, and gives the farthest distance (the horizon) at which the same signal would reach your threshold.
- **A TaylorF2 template**, the frequency-domain inspiral waveform with phasing to 3.5PN and aligned-spin effects at leading spin-orbit order.
- **Noise curves**: analytic fits for Advanced LIGO design and initial LIGO, simplified Einstein Telescope-like and Cosmic Explorer-like models, white noise, or your own pasted amplitude spectral density.
- **A matched filter on simulated noise**: it makes Gaussian noise coloured by the curve, hides the signal in it, filters at every time shift with an FFT, and then searches a grid of chirp masses.

It does not cover the merger and ringdown. For how frequency and strain rise during the inspiral, see the [[gw-chirp]] calculator; for the orbit's final plunge see [[schwarzschild-orbits]], and the [[cosmology-calculator]] for luminosity distance and redshift.

## How to use it

1. Pick an example or type the two masses, the distance (or a redshift), and the start frequency, which is the lowest frequency where the detector is usable.
2. Choose the noise curve. For your own, pick "My own curve" and paste two columns, frequency and amplitude spectral density, or open a file.
3. Read the optimal SNR, the horizon distance and the plots: the signal's strength 2f|h(f)| against the detector's noise √(f S), and how the SNR builds up with frequency.
4. Press "Run the matched filter" to see the whitened data, the SNR against time with its peak, and the peak SNR for each trial chirp mass. "Draw new noise" uses a new seed; untick "Add the noise" to see the ideal result.

## What each setting does

- **Redshift**: if above 0, masses are multiplied by 1 + z (what the detector sees) and the distance is the luminosity distance for H₀ = 70, Ωm = 0.3.
- **Start frequency**: the lower limit of the integral and of the template. Lower means more SNR and a longer signal; a neutron-star pair from 25 Hz lasts about 80 s, and a 5 Hz start is only practical in the simulation for heavy systems.
- **Source orientation**: best case is face-on and overhead. "Average" scales the amplitude by 0.4, the root-mean-square over sky and orientation, for one detector. Or give an inclination ι and antenna factors F+ and F×: the amplitude factor is √(F+² (1 + cos²ι)²/4 + F×² cos²ι).
- **Phasing accuracy**: how many post-Newtonian terms the template phase keeps, from Newtonian to 3.5PN.
- **Spins**: aligned dimensionless spins enter through the 1.5PN spin-orbit parameter β = (1/12) Σ (113 (mᵢ/M)² + 75η) χᵢ. Higher-order and precessing spin effects are not included.
- **Threshold**: the SNR used for "detectable" and the horizon.

## The method

For an optimally oriented source the Fourier amplitude is |h(f)| = √(5/24) π^(−2/3) (G𝓜/c³)^(5/6) (c/D) f^(−7/6), with chirp mass 𝓜 = (m₁m₂)^(3/5)/M^(1/5). The phase is Ψ(f) = 2π f t_c − φ_c − π/4 + (3/(128 η v⁵)) Σ α_k v^k with v = (π G M f/c³)^(1/3), α₂ = (20/9)(743/336 + 11η/4), α₃ = −16π + 4β, α₄ = 10(3058673/1016064 + 5429η/1008 + 617η²/144) and the 2.5, 3 and 3.5PN terms. The template stops at f_ISCO = c³/(6^(3/2) π G M). The filter statistic is z(t) = 4 ∫ d(f) h*(f)/S_n(f) e^(−2π i f t) df, normalised by σ² = 4 ∫ |h|²/S_n df, so a signal equal to the template gives |z|/σ = ρ. The data's noise is drawn with variance S_n T/4 in each of the real and imaginary parts of every frequency bin, which is the continuous-Fourier normalisation; the chirp-mass search keeps the mass ratio fixed.

## Worked example

Two black holes of 36 and 29 solar masses at 410 Mpc, Advanced LIGO design noise from 20 Hz, best-case orientation. The chirp mass is 28.10 M☉, the last stable orbit is at 67.6 Hz, and the optimal SNR is 60.18, the same as a SciPy numerical integral to six figures. The horizon at SNR 8 is 60.18 × 410 / 8 = 3084 Mpc. With the default seed the matched filter peaks at SNR 61.4 at the injected merger time, within the ±1 noise spread of the optimal value, and the chirp-mass search peaks at 28.10 M☉. For a neutron-star pair (1.4 + 1.4) from 10 Hz the horizon is 498 Mpc, which is about 220 Mpc after dividing by 2.26 for the sky average; the design target for Advanced LIGO is a little under 200 Mpc, so the fit is close but not exact.

## Limits

Real searches such as PyCBC also use inspiral-merger-ringdown waveforms, template banks over masses and spins, a signal-consistency χ² test, noise estimated from the data, glitch rejection, multiple detectors with time delays, and background estimation by time slides. This tool does one detector, Gaussian stationary noise, a non-precessing inspiral template and a one-parameter search. The analytic noise fits describe the shape and scale of the design curves approximately and are not the official files; Einstein Telescope and Cosmic Explorer are simplified models, so paste the official curve for real work.

## FAQs

**Why is SNR 8 the usual threshold?** With noise that is not truly Gaussian, a single-detector peak of 8 is rare enough by chance when combined with a coincidence and consistency tests across detectors; it is a convention, not a law. Change the threshold box to see other values.

**Why does the matched-filter peak differ from the optimal SNR?** The noise adds a random amount of about ±1 to the peak. Untick the noise box and the two agree.

**Why not use inspiral templates all the way to merger?** The TaylorF2 inspiral is accurate until about the last stable orbit; after that the real waveform needs numerical relativity or calibrated merger models.

**Is anything uploaded?** No. The filter runs in a Web Worker in your browser and pasted curves stay on your device.
