---
name: Radiation processes
num: 4047
shelf: science
code: T1747
section: stellar-astrophysics
title: "Radiation processes calculator: synchrotron, inverse Compton, pion decay"
summary: "Pick electrons or protons and their energy spectrum, and get the photon spectrum from synchrotron, inverse Compton, bremsstrahlung and pion decay, or a one-zone self-Compton model."
status: live
ads: true
order: 4047
icon: wave
works: offline
updated: 2026-12-08
related: [blackbody-calculator, spectral-index-calculator, plasma-parameters, accretion-disks, em-spectrum, sed-fitter]
sources:
  - "Synchrotron: Rybicki, G. B. and Lightman, A. P. (1979), Radiative Processes in Astrophysics, Wiley, eqs. 6.17 and 6.50; self-absorbed sphere: Gould, R. J. (1979), A&A 76, 306."
  - "Inverse Compton and bremsstrahlung: Blumenthal, G. R. and Gould, R. J. (1970), Rev. Mod. Phys. 42, 237."
  - "Pion decay: Kelner, S. R., Aharonian, F. A. and Bugayov, V. V. (2006), Phys. Rev. D 74, 034018; Aharonian, F. A. and Atoyan, A. M. (2000), A&A 362, 937."
  - "Checked by fibub against SciPy (Bessel K_5/3 integrals, a brute-force Compton sum) and exact limits. The example sources are made up."
flow:
  - { icon: wave, label: "Particles" }
  - { icon: sliders, label: "Processes" }
  - { icon: chart, label: "Spectrum" }
  - { icon: download, label: "Save" }
seoTitle: "Synchrotron, inverse Compton and pion decay calculator"
seoDescription: "Free calculator for photon spectra from electrons and protons: synchrotron, inverse Compton, bremsstrahlung, pion decay and one-zone SSC models."
---

## What it does

Most of what we know about distant jets, supernova remnants and gas clouds comes from the light made by fast particles. A relativistic electron spiralling in a magnetic field gives off synchrotron light. The same electron hitting a low-energy photon boosts it to a much higher energy (inverse Compton). Passing close to a nucleus it gives off bremsstrahlung. A fast proton hitting gas makes neutral pions that decay into gamma rays. This tool does the everyday jobs people open a radiation-modelling package such as naima for. You describe the particles (a power law, a cutoff, a break or a curve, with the total energy they hold) and the surroundings, and it draws the photon spectrum of each process and their sum, as a spectral energy distribution.

Where the electrons get their energy from a shock or a jet, the [[spectral-index-calculator]] helps match the measured slope to a particle index, and the [[blackbody-calculator]] gives the energy density of the photons they scatter. The [[em-spectrum]] tool shows which part of the spectrum your peaks fall in.

## How to use it

1. Pick an example: a jet blob with self-Compton emission, a supernova remnant dominated by protons or by electrons, or a gas cloud with both. The spectrum appears at once.
2. Tick Electrons or Protons and set their energy spectrum, lowest and highest energy, and total energy W.
3. Set the magnetic field, the gas density and the processes to include. For a one-zone blob, add the radius, the Doppler factor, the redshift and the distance.
4. Read the table (peak energy, peak height and power of each process) and the facts below it.
5. Copy the result, save the spectrum as CSV, or download the figures as Image, PDF or Word.

## What each setting does

- **Shape and index**: N(E) ∝ E^(−p). The cutoff shape multiplies by exp(−E/E_c); the broken power law steepens from index p to a second index at the break; the log parabola curves with β.
- **W**: all the particle energy between the lowest and highest energy. Doubling it doubles the spectrum, except for self-Compton, which grows four-fold.
- **Magnetic field**: sets the synchrotron colour (peak energy grows with B and with E²) and the electrons' magnetic energy density.
- **Gas density**: the hydrogen nuclei per cm³ that protons hit (pion decay) and electrons pass (bremsstrahlung).
- **Self-absorption**: below some energy the blob is opaque to its own synchrotron light and the spectrum turns over; this needs the radius.
- **Self-Compton**: the electrons also scatter their own synchrotron light, computed with the full Klein-Nishina cross-section.
- **Doppler factor and distance**: observed energies are multiplied by δ/(1+z), and νF_ν = δ⁴ νL_ν/(4π D²). With no distance, you see the luminosity in the source frame.

## The method and equations

Synchrotron power per electron is (√3 e³ B/mc²) F(x), with F(x) = x∫K_{5/3}, averaged over pitch angles. Inverse Compton uses the isotropic kernel dN/dt dE₁ = (2π r₀² c/γ²) ∫ n(ε)/ε [2q ln q + (1+2q)(1−q) + ½ (Γq)²(1−q)/(1+Γq)] dε, with Γ = 4εγ/mc² and q = E₁/(Γ(γmc² − E₁)). Bremsstrahlung uses the unscreened Born cross-section for electron-ion and electron-electron collisions. Pion decay uses the Kelner-Aharonian-Bugayov formula above 100 GeV and the delta-function approximation below it. Every kernel is checked against SciPy integrals and exact limits (the total synchrotron power (4/3)σ_T c γ² U_B, the Thomson Compton power, the bremsstrahlung loss rate, and the symmetry of the pion bump).

## Worked example

A 1 TeV electron (γ = 1.96 × 10⁶) in a 10 µG field:

- Its synchrotron critical energy is 0.66 eV (photon frequency 1.6 × 10¹⁴ Hz), so its power peaks near 0.19 eV, in the infrared.
- On the cosmic microwave background (2.725 K), Γ = 0.0097, so scattering is in the Thomson regime and the photons average 3.2 GeV.
- Magnetic energy density is 4.0 × 10⁻¹² erg/cm³ and the CMB adds 4.2 × 10⁻¹³, so the electron loses its energy in 1.1 × 10⁵ years.

For the proton remnant example (1 kpc, n = 1 cm⁻³, 10⁵⁰ erg of protons with p = 2.1 and a 100 TeV cutoff), the pion-decay spectrum peaks near 0.3 GeV at about 3 × 10⁻¹¹ erg/cm²/s.

## Limits

This is the core of what packages such as naima offer, not all of it. It has no time-dependent cooling, no particle injection, no Compton on arbitrary photon fields other than the CMB, one blackbody and the blob's own light, no anisotropic scattering (external jet fields), no gamma-ray absorption by pair production, no radio-to-IR dust emission, and no second-order effects. The pion branch is the analytic parametrisation, good to roughly 20 to 30 %, least well near the 100 GeV join; the detailed fits to accelerator data (Kafexhiou et al. 2014, Kamae et al. 2006) are better at low energy. Bremsstrahlung is the high-energy formula, so keep electrons above about 10 MeV.

## FAQs

**Why does Compton dominance change when I change the radius?** A smaller blob packs the same synchrotron photons into less volume, so there is more to scatter.

**Why is the radio part flat or falling?** Self-absorption: tick it and give the radius. Without it the spectrum keeps climbing as a power law to low energies.

**Which energy is the proton energy?** Kinetic energy. For the electron it is the total energy.

**Does anything leave my device?** No. It all runs in your browser, offline once loaded.
