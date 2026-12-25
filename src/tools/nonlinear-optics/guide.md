---
name: Nonlinear optics
num: 4129
shelf: science
code: T1829
section: optics-and-photonics
title: "Nonlinear optics: phase-matching angle, walk-off and QPM period for SHG, SFG, OPA and SPDC"
seoTitle: "Phase-matching angle calculator: SHG, OPA, QPM period"
summary: "Pick a crystal (BBO, KDP, LBO, LiNbO3) and wavelengths: get the phase-matching angle, walk-off, acceptance bandwidths and tuning curve for second-harmonic, sum-frequency, parametric amplification and photon-pair generation, or the poling period for quasi phase matching."
status: live
ads: true
order: 4129
icon: sliders
works: offline
updated: 2026-12-08
related: [sellmeier-fitter, gaussian-beam, thin-film-coating, polarisation-calculator, fibre-optic-calculator]
sources:
  - "BBO: Eimerl, Davis, Velsko, Graham and Zalkin, Optical, mechanical, and thermal properties of barium borate, J. Appl. Phys. 62, 1968 (1987). Two-term Sellmeier equations for n_o and n_e."
  - "KDP: Zernike, Refractive indices of ammonium dihydrogen phosphate and potassium dihydrogen phosphate between 2000 A and 1.5 micron, J. Opt. Soc. Am. 54, 1215 (1964), as collected in Nikogosyan, Nonlinear Optical Crystals: A Complete Survey (Springer, 2005)."
  - "LBO: Chen, Wu, Jiang, You, Li and Lin, Nonlinear-optical properties of LiB3O5 crystal, J. Opt. Soc. Am. B 6, 616 (1989), as collected in Nikogosyan (2005). n_x, n_y and n_z, no temperature term."
  - "Congruent LiNbO3: Zelmon, Small and Jundt, Infrared corrected Sellmeier coefficients for congruently grown lithium niobate, J. Opt. Soc. Am. B 14, 3319 (1997), for the ordinary index; Jundt, Temperature-dependent Sellmeier equation for the index of refraction n_e in congruent lithium niobate, Opt. Lett. 22, 1553 (1997), for the extraordinary index and its temperature dependence."
  - "Phase matching, walk-off and acceptance bandwidth: Boyd, Nonlinear Optics (Academic Press), chapter 2 and 3; Dmitriev, Gurzadyan and Nikogosyan, Handbook of Nonlinear Optical Crystals (Springer). The sinc squared half-width constant 1.39156 is the solution of sin x = x / sqrt 2."
  - "Checked against SciPy brentq on the same published equations, and against well-known angles: BBO doubling of 1064 nm at 22.8 degrees, KDP type I at 41.2 degrees and type II at 59.1 degrees, LBO in the xy plane at 11.6 degrees, BBO photon pairs from 405 nm at 28.8 degrees. The Sellmeier coefficients are typed in from the equations in the papers (check them against the originals for work that matters); no table was copied."
flow:
  - { icon: sliders, label: "Crystal" }
  - { icon: wave, label: "Waves" }
  - { icon: curve, label: "Angle" }
  - { icon: download, label: "Download" }
---

## What it does

When a strong laser beam goes through a crystal, new colours can appear: a green 532 nm beam from an infrared 1064 nm one (second harmonic), the sum of two colours, a weak beam amplified while a third colour is made (a parametric amplifier or optical parametric oscillator), or a blue photon split into two red ones (spontaneous parametric down-conversion, the source of entangled photon pairs). Each only works efficiently if the waves stay in step as they travel, which is called **phase matching**. This tool does the everyday job people open SNLO for: it finds the angle (or the poling period) that keeps the waves in step, and tells you how forgiving that setting is.

For the crystal you choose it solves the phase-matching condition from published Sellmeier equations, then gives the phase-matching angle, the **walk-off** of each beam, the **acceptance bandwidths** (angle, wavelength and, for lithium niobate, temperature), a tuning curve and a plot of how the efficiency falls when you are off. A second method gives the **quasi-phase-matching period** of a periodically poled crystal. It does not replace a full simulation: it does not solve the coupled-wave equations or give the effective nonlinear coefficient (see the limits below).

Fit your own refractive-index data first in the [[sellmeier-fitter]], and check that your beam size suits the crystal length in the [[gaussian-beam]] calculator.

## How to use it

1. Press a preset (BBO doubling of 1064 nm, KDP type II, LBO, BBO sum frequency, an amplifier, photon pairs, or a periodically poled lithium niobate for doubling or an OPO) or choose the **process** and **crystal** yourself.
2. Choose the **polarisations**. "o" is the ordinary wave, whose index stays the same at every angle; "e" is the extraordinary wave, whose index changes with the angle. In type I the two inputs share a polarisation; in type II they differ.
3. Type the wavelengths in nanometres. For doubling you give only the fundamental; for sum frequency two inputs; for an amplifier or photon pairs the pump and the signal (the idler is the energy left over).
4. Type the crystal length. The acceptance bandwidths scale as 1 / length.
5. Read the angle, then the table of each wave's index and walk-off. For photon pairs, type the crystal cut angle to see which pairs of colours come out along the pump.
6. Copy the result, download the tuning curve as CSV, or the two figures as one PNG.

## What each setting does

- **Process**: second-harmonic generation (SHG), sum-frequency generation (SFG), parametric amplification or difference-frequency generation (OPA, DFG), or photon pairs (SPDC). All obey 1/λ3 = 1/λ1 + 1/λ2.
- **Crystal**: BBO, KDP and congruent LiNbO3 are uniaxial (one optic axis); LBO is biaxial, so you also choose a principal plane (xy, xz or yz) in which the beams travel.
- **Method**: angle phase matching turns the crystal; quasi phase matching reverses the crystal's sign every half period so no angle tuning is needed and the largest coefficient d33 can be used.
- **Temperature**: only for LiNbO3 quasi phase matching, where the extraordinary index changes with temperature (Jundt's equation).
- **Grating order**: a poling period m times longer works in order m, with a weaker effect.

## The method

For each wave the tool takes the refractive index from its Sellmeier equation. The phase mismatch is Δk = 2π (n3/λ3 − n1/λ1 − n2/λ2). In a principal plane one wave has a constant index n_c, and the other an index n(θ) with 1/n² = cos²θ / n_a² + sin²θ / n_b². The tool finds every angle between 0 and 90 degrees where Δk = 0. The walk-off angle is tan ρ = ½ n² |1/n_b² − 1/n_a²| sin 2θ. The efficiency falls as sinc²(Δk L / 2); each acceptance bandwidth is the full width at half maximum, found by moving the angle, wavelength or temperature until |Δk| L / 2 = 1.392. At a non-critical point, where the first derivative vanishes, it still finds the correct (wider) width.

## Worked example

Doubling 1064 nm in BBO, type I (o + o gives e), 10 mm long. n_o(1064 nm) = 1.6545, and the 532 nm extraordinary wave has the same index at **θ = 22.78 degrees**. The 532 nm beam walks off by **55.6 mrad (3.19 degrees)**, so beams narrower than about 1 mm separate quickly. The angle acceptance is **0.51 mrad** for 10 mm (0.51 mrad·cm), and the wavelength acceptance about **2.0 nm** at the fundamental. Type II (o + e gives e) in KDP at 1064 nm needs 59.13 degrees; type I needs 41.21 degrees.

For quasi phase matching, doubling 1064 nm in congruent LiNbO3 at 25 degrees C needs a period of **6.784 µm**, and an OPO that turns a 1064 nm pump into 1550 nm and 3393 nm needs **30.06 µm**. The temperature acceptance for doubling in 10 mm is about 3.2 K.

## Limits

SNLO also gives the effective nonlinear coefficient d_eff, many more crystals, temperature and angle tuning of every crystal, beam focusing (Boyd-Kleinman), pulse and gain simulations, and non-collinear geometries. This tool gives the collinear phase-matching condition in a principal plane, with no d_eff, no temperature dependence outside LiNbO3 and no absorption. The Sellmeier equations are only as good as their fit range: a warning shows when you leave it. Lithium niobate here is the congruent crystal; magnesium-doped crystals and the grating's thermal expansion (about 1.5 × 10⁻⁵ per kelvin) are not included. Real crystals differ from the published fit by a few thousandths in index, which moves the angle by a few tenths of a degree: tune on the bench.

## FAQs

**Why does my crystal's maker quote a different angle?** The angle in the crystal differs from the angle outside, which depends on the cut and the refraction at the face. This tool gives the internal angle. Makers may also use a different Sellmeier equation; a 0.2 degree difference is normal.

**What does "no solution" mean?** The birefringence cannot make up for the dispersion for that type and wavelength. Try the other polarisation type, another plane, or a longer-wavelength fundamental.

**Is critical phase matching bad?** Critical means the angle matters a lot (the angle acceptance in the table is small) and the beams walk off. A non-critical setting (90 degrees, or quasi phase matching) has none of the walk-off and a wide angle acceptance.

**What is the difference between SPDC and OPA?** The mathematics is the same: pump = signal + idler. In an amplifier you send in the signal; for photon pairs it starts from vacuum noise, and the pairs that match along the beam are listed for the crystal cut you enter.
