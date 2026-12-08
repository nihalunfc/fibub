---
name: Cosmic rays
num: 4314
shelf: science
code: T2014
section: nuclear-and-particle-physics
title: "Cosmic rays: B/C leaky box and diffusion halo, solar modulation, Hillas criterion and GZK"
summary: "Cosmic-ray propagation in your browser: leaky-box and diffusion-halo boron-to-carbon and 10Be/9Be against rigidity, force-field solar modulation, the Hillas criterion, energy-loss times and the GZK and pair-production thresholds."
status: live
ads: true
order: 4314
icon: sliders
works: offline
updated: 2026-12-08
related: [relativistic-kinematics, particle-detectors, radiation-processes, decay-calculator, plasma-parameters, cosmology-calculator]
seoTitle: "Cosmic rays: B/C propagation, Hillas and GZK calculator"
sources:
  - "Leaky-box grammage, cross sections (sigma C to B 71 mb, O to B 37 mb, inelastic about 45 A^(2/3) mb) and the 10Be half-life of 1.387 Myr as used in arXiv:2502.15115 (Critical examination of the nested leaky box model, 2025); the disc-halo solution follows Jones (1979) and Maurin et al. (2001), ApJ 555, 585."
  - "Feature energies (knee about 5 PeV, second knee about 100 PeV, ankle about 5 EeV, suppression near 50 EeV) and spectral indices: Particle Data Group (2024), Cosmic rays review."
  - "Force-field solar modulation: Gleeson, L. J. and Axford, W. I. (1968), ApJ 154, 1011."
  - "Hillas, A. M. (1984), Ann. Rev. Astron. Astrophys. 22, 425. Photopion loss rate with a top-hat Delta resonance (0.5 mb, 340 MeV, width 100 MeV, inelasticity 0.2): lecture notes arXiv:0902.3012."
flow:
  - { icon: sliders, label: "Pick model" }
  - { icon: curve, label: "B/C, Be" }
  - { icon: chart, label: "Modulate" }
  - { icon: sigma, label: "Hillas" }
---

## What it does

Cosmic rays are charged particles, mostly protons and nuclei, that reach Earth from space with energies from about a GeV up to over 10^20 eV. This tool does the everyday jobs people open a propagation code for: how far cosmic rays travel before they escape the Galaxy (the **grammage**), what that does to the **boron-to-carbon ratio** (B/C) and the **10Be/9Be** clock, how the Sun changes the flux at Earth, what a source needs to reach a given energy (the **Hillas criterion**), and how fast particles lose energy. It is a simplified teaching and estimation tool, not a replacement for a full numerical code, and it is not affiliated with any package.

Boron is almost all made when carbon and oxygen nuclei break up on interstellar gas, so B/C measures the gas thickness crossed. In the leaky-box picture that thickness X falls with rigidity R as X = X0 (R/R0)^-δ; in the diffusion-halo picture a thin gas disc sits in a bigger diffusive halo and X = n m v h L / D. For energies and rates see the [[relativistic-kinematics]] tool, and for the detectors behind the data the [[particle-detectors]] and [[radiation-processes]] tools.

## How to use it

1. Pick an **example** (leaky box with δ = 1/2 or 1/3, or a diffusion halo of 4 or 1 kpc) or change any number. Read the grammage, B/C and 10Be/9Be at the rigidity you type; the plots show the whole range.
2. **Solar modulation**: type Φ (MV), choose a species and the interstellar index.
3. **Hillas**: type the field B (microgauss), the size R (parsec), the shock speed β and the charge Z.
4. **Loss times**: set the magnetic field, light energy density and gas density.

## What each setting does

- **X0, R0, δ** (box): the grammage at R0 (GV) and how fast it falls above R0. The values in the examples are illustrative, not a fit; fit them to your own B/C data.
- **D0, L, h, n** (halo): D0 in kpc²/Myr at R0, the halo half-height, the disc half-thickness and the disc gas density. For stable nuclei only D/L matters; 10Be separates them.
- **Source O/C**: oxygen to carbon at the source, since oxygen also makes boron.
- **Cross sections**: C to B 71 mb and O to B 37 mb are the energy-independent values used in the cited paper; inelastic cross sections use 45 A^(2/3) mb.
- **Φ**: the solar modulation potential. Each particle loses (Z/A) e Φ per nucleon crossing the heliosphere.
- **σ(pp), κ**: inelastic proton-proton cross section and the fraction of energy lost per collision; the loss time is 1/(n σ κ c).

## The method

Secondaries obey N_s = (σ_p→s / m) N_p / (1/X + σ_s / m), so B/C = (σ_CB + r σ_OB) / m / (1/X + σ_B / m) with r the O/C ratio after its own destruction. In the halo model a thin disc with density n and half-thickness h gives the flux n0 = q / (Γ + D / (h L)) for stable nuclei, and for a nucleus decaying at rate γ_d it becomes q / (Γ + (D κ / h) coth(κ L)) with κ = sqrt(γ_d / D); γ_d = 1 / (γ τ0) with time dilation. Force-field modulation is J_E(T) = J_IS(T + Φ Z/A) T (T + 2m) / ((T + Φ Z/A)(T + Φ Z/A + 2m)). The Hillas limit is E = Z e β B R c, which equals 0.925 × 10^15 eV per microgauss per parsec per Z β. Electron losses are 4/3 σ_T c γ² (U_B + U_rad) (Thomson regime), photopion losses use the loss-rate integral over the CMB with a top-hat Delta resonance, and thresholds follow from kinematics: E = ε′ m_p c² / (2 ε).

## Worked example

With the leaky-box example (X0 = 10 g/cm², R0 = 4 GV, δ = 1/2) at 10 GV: X = 6.325 g/cm², B/C = 0.2149 and 10Be/9Be = 0.529. B/C is flat at 0.267 below R0 and falls to 0.100 at 100 GV. The 4 kpc diffusion halo (D0 = 0.03 kpc²/Myr, h = 0.1 kpc, n = 1) gives X = 13.34 g/cm², B/C = 0.2975 and 10Be/9Be = 0.268 at 10 GV; shrinking to L = 1 kpc with D0/4 keeps B/C and X but raises 10Be/9Be to 0.439, which is how the halo height is measured. Force-field modulation with Φ = 500 MV leaves 0.052 of the proton flux at 0.3 GeV/n and 0.256 at 1 GeV/n. A source with B = 100 µG, R = 5 pc and β = 0.01 reaches E_max = 4.6 PeV, just below the knee. A 1 TeV electron in 3 µG plus the CMB (0.2606 eV/cm³) cools in 0.64 million years. The photopion threshold is 144.7 MeV in the nucleon frame, which on a mean CMB photon (0.634 meV) is 1.07 × 10^20 eV; the photopion loss length is about 200 Mpc at 10^20 eV and 28 Mpc at 3 × 10^20 eV in the top-hat model. All values are checked against independent NumPy, SciPy and astropy code in the repository tests.

## Limits

Full propagation codes solve the transport equation in a 2D or 3D Galaxy with energy losses, reacceleration, convection, a full network of nuclei and measured cross-section tables. Here B/C uses constant cross sections, one primary pair (C and O), no reacceleration and no helium in the gas, and the halo is the 1D thin-disc slab. The photopion loss uses a simple top-hat Delta resonance, so it is an order-of-magnitude guide near 5 × 10^19 eV (real loss lengths come from Monte Carlo codes); it leaves out multi-pion production, Bethe-Heitler pair losses and photodisintegration of nuclei. Electron loss times ignore Klein-Nishina suppression above about 10^13 eV on the CMB.

## FAQs

**What is rigidity?** Momentum divided by charge, R = pc / Ze in GV. Particles with the same rigidity bend the same way in a magnetic field.

**Why does B/C fall at high rigidity?** Fast particles escape sooner, cross less gas and make less boron.

**Why not trust a single B/C number?** The cross sections and the O/C ratio matter at the 10-20 percent level; fit your own.

**Is anything uploaded?** No. Everything is computed in your browser.
