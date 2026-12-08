---
name: Stellar oscillations
num: 4048
shelf: science
code: T1748
section: stellar-astrophysics
title: "Asteroseismology calculator: numax, delta nu, echelle diagram"
summary: "Turn numax and the large frequency separation into a star's mass and radius, or paste a light curve to get its power spectrum, echelle diagram and the period spacing of mixed modes."
status: live
ads: false
order: 4048
icon: wave
works: offline
updated: 2026-12-08
related: [period-finder, stellar-structure, hr-diagram, magnitude-flux-converter, transit-fitter]
sources:
  - "Scaling relations: Ulrich, R. K. (1986), ApJ 306, L37; Kjeldsen, H. and Bedding, T. R. (1995), A&A 293, 87. Solar reference values: Huber, D. et al. (2011), ApJ 743, 143 (numax 3090 uHz, Delta nu 135.1 uHz); Teff 5772 K from IAU 2015 Resolution B3."
  - "Envelope width and numax-Delta nu relations: Mosser, B. et al. (2012), A&A 537, A30; Stello, D. et al. (2009), MNRAS 400, L80. Epsilon of red giants: Corsaro, E. et al. (2012), ApJ 757, 190."
  - "Period spacing of mixed modes: Bedding, T. R. et al. (2011), Nature 471, 608; Mosser, B. et al. (2012), A&A 540, A143."
  - "Checked by fibub against NumPy (scaling arithmetic, FFT periodogram) and on simulated light curves with known answers. The example light curve is simulated by fibub."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: chart, label: "Spectrum" }
  - { icon: sliders, label: "Echelle" }
  - { icon: calculator, label: "M and R" }
seoTitle: "Asteroseismology calculator: numax, Δν, echelle diagram"
seoDescription: "Free asteroseismology tool: mass and radius from numax and Δν, power spectrum and echelle diagram from a light curve, and mixed-mode period spacing."
---

## What it does

Many stars ring like bells. Sound waves bounce inside them and make the brightness flicker by a few parts per million. Because the waves travel through the whole star, their frequencies carry its mass, radius and even what is burning in its core. Researchers usually reach for packages such as lightkurve or PBjam for this. This tool does the everyday jobs: it turns the two headline numbers, the frequency of maximum power (ν_max) and the large frequency separation (Δν), into a mass and a radius with uncertainties; it takes a light curve you paste or open and finds ν_max and Δν itself; it draws the power spectrum and the échelle diagram; and it measures the period spacing of mixed modes in red giants, which separates stars burning hydrogen in a shell from stars burning helium in the core.

If your data are unevenly spaced and you want any period at all, use the [[period-finder]]; to place the resulting star on the temperature and luminosity chart, open the [[hr-diagram]], and the [[stellar-structure]] tool shows what models predict.

## How to use it

1. For a quick mass and radius, type ν_max, Δν, the effective temperature and their uncertainties at the top.
2. To measure them, keep the simulated red giant or choose "My light curve", paste two columns (time and brightness), and give the time unit. Open a file instead if you have one.
3. Choose the frequency range (the highest frequency cannot exceed the Nyquist frequency, shown under the box). Long, fast data need a narrow range or time-binning to stay quick.
4. Read ν_max and Δν, then "Use the values measured below" to feed them into the mass and radius.
5. Use the échelle diagram to check Δν. The ridges should stand straight.
6. For mixed modes, pick the peaks in a frequency range that holds only ℓ = 1 modes, or paste their frequencies, and read the period spacing ΔΠ₁.

## What each setting does

- **Uncertainties**: propagated linearly. δR/R = √((δν_max/ν_max)² + (2δΔν/Δν)² + (δT/2T)²), and for the mass the factors are 3, 4 and 1.5.
- **Δν correction factor**: models show Δν is not exactly √density; a factor near 1 (0.97 to 1.03 for red giants) can be applied here.
- **Bins**: averages the light curve into longer steps before the spectrum, which is faster and lowers the Nyquist frequency.
- **Shift in the échelle**: slides the diagram sideways so a ridge sits in the middle; it does not change the data.

## The method and equations

ν_max ∝ g/√T_eff and Δν ∝ √(M/R³) give R/R☉ = (ν_max/3090) (Δν/135.1)⁻² (T/5772)^½ and M/M☉ = (ν_max/3090)³ (Δν/135.1)⁻⁴ (T/5772)^(3/2). The power density comes from the generalised Lomb-Scargle periodogram scaled by Parseval's theorem so that its integral equals the variance. The background is a running median divided by ln 2. ν_max is the centre of the strongest excess seen through a Gaussian of the envelope's width (0.66 ν_max^0.88); Δν is the highest autocorrelation peak near 0.263 ν_max^0.772. The period spacing tests trial ΔΠ against the periods 1/ν with the Rayleigh statistic.

## Worked example

A red giant has ν_max = 100 ± 2 µHz, Δν = 9.2 ± 0.1 µHz and T = 4700 ± 80 K. The scaling relations give R = 6.30 ± 0.19 R☉, M = 1.16 ± 0.09 M☉, log g = 2.903 and L = 17 L☉. The simulated light curve (120 days at 30 minutes, true ν_max = 100, Δν = 9.2, ΔΠ₁ = 80 s) comes back as ν_max = 96.7 µHz, Δν = 8.98 µHz, and from six ℓ = 1 modes ΔΠ₁ = 79.9 s, the signature of a hydrogen-shell-burning giant.

## Limits

The scaling relations are good to a few percent in radius and ten in mass for ordinary stars, and are known to drift for hot, evolved or metal-poor ones; they assume the Sun's reference values. The tool does not fit individual modes (Lorentzian peak-bagging), does not identify the degree of each peak, does not solve the coupling that makes mixed-mode spacings wobble, and does not model granulation, rotation splitting or stellar activity. Gaps in the light curve add sidelobes that can mimic peaks. A very noisy spectrum may give a ν_max that is only a noise bump; the tool warns when the excess is weak.

## FAQs

**Why does my Δν differ from the published one?** Published values come from fitting the radial modes; this one is the autocorrelation of the whole spectrum, which can differ by a percent or two when ℓ = 1 modes blur the signal.

**Is the Nyquist limit real?** Yes. Data at a 30-minute cadence cannot show frequencies above 278 µHz; modes above it fold back down.

**How long can the light curve be?** Up to 100,000 rows. Very long, fast data are slow: bin them.

**Does the data leave my device?** No. The spectrum is computed in your browser and works offline.
