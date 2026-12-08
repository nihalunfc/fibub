---
name: Laser dynamics
num: 3903
shelf: science
code: T1391
section: optics-and-photonics
title: "Laser dynamics: rate equations, relaxation oscillations, Q-switching and mode locking online"
seoTitle: "Laser dynamics simulator: rate equations and Q-switching"
seoDescription: "Free laser dynamics simulator: 3- and 4-level rate equations, threshold, relaxation oscillations, Q-switching, diode laser modulation and mode locking."
summary: "Simulate how a laser starts, rings and pulses: 3- and 4-level rate equations with threshold and slope efficiency, relaxation oscillations and gain switching, active and passive Q-switching with the Wagner-Lengyel and Degnan formulas, a semiconductor laser with gain compression and its modulation response, and mode locking as a sum of longitudinal modes."
status: live
ads: true
order: 3903
icon: curve
works: offline
updated: 2026-12-08
related: [gaussian-beam, fibre-optic-calculator, dielectric-function]
sources:
  - "Laser rate equations, Q-switching and mode locking: Siegman, Lasers (University Science Books, 1986), chapters 7, 24 and 27; Svelto, Principles of Lasers, 5th ed. (Springer, 2010), chapters 7 and 8; Koechner, Solid-State Laser Engineering, 6th ed. (Springer, 2006), chapter 8."
  - "Active Q-switching energy extraction: Wagner and Lengyel (1963), Journal of Applied Physics 34, 2040. Passive Q-switching with a saturable absorber: Degnan (1995), IEEE Journal of Quantum Electronics 31, 1890."
  - "Semiconductor laser rate equations, gain compression and modulation response: Coldren, Corzine and Mashanovitch, Diode Lasers and Photonic Integrated Circuits, 2nd ed. (Wiley, 2012), chapter 5."
  - "Checked against scipy (solve_ivp, brentq, fsolve) and numpy (eigenvalues of the Jacobian, direct mode sums); the cross-sections and material numbers in the examples are typical textbook values, so check the source for your own device (tests/research2/laser-dynamics.mjs)."
flow:
  - { icon: sliders, label: "Laser" }
  - { icon: curve, label: "Turn-on" }
  - { icon: chart, label: "Q-switch" }
  - { icon: check, label: "Mode locking" }
---

## What it does

A laser is a system of two coupled populations: the atoms in the upper level and the photons in the cavity. This tool writes down the rate equations for both and lets you watch them. For a 3- or 4-level solid-state laser you give the wavelengths, cross-section, mirror reflectivity, loss and upper-level lifetime, and the tool works out the photon lifetime, threshold inversion, threshold pump power, slope efficiency and steady output. It then integrates the equations to show the turn-on delay, the relaxation oscillations (the ringing a laser always shows when disturbed) and gain switching with a short pump pulse. Active Q-switching uses the Wagner–Lengyel energy-extraction equation; passive Q-switching with a saturable absorber uses Degnan's analytic solution and a full simulation side by side. A semiconductor laser section adds gain compression and the small-signal modulation response, giving the 3 dB bandwidth. The last section builds a mode-locked pulse train as a sum of N longitudinal modes. It does the everyday jobs people write a quick rate-equation script for, with no installation. For the beam inside the cavity start with [[gaussian-beam]]; for the light that leaves through a fibre see [[fibre-optic-calculator]]; for the material response see [[dielectric-function]].

## How to use it

1. Pick an example laser (Nd:YAG, Ti:sapphire, Nd:YVO4, ruby) or type your own wavelengths, cross-section, mode area, cavity length, mirror reflectivity, loss, lifetime and pump ratio. The numbers in "The laser" card update at once.
2. Open the turn-on card to see the output power and the inversion against time. Choose a pump pulse to see gain switching.
3. In the Q-switching card choose active (type the pumping time in lifetimes) or passive (absorber loss, saturation ratio, initial gain).
4. For a diode laser choose an example and set the bias current relative to threshold; read the relaxation frequency and the 3 dB bandwidth.
5. In the mode-locking card choose the number of modes, spacing, spectrum shape and phases.
6. Copy the result, download all the plotted data as CSV, or save the figures as PNG, PDF or Word.

## What each setting does

- **Levels**: a 4-level laser clamps the inversion at threshold with very little pump; a 3-level laser has to empty the ground state first, so it needs more pump and a threshold fraction ρ.
- **Pump ratio**: the pump divided by the pump needed for threshold. The steady output grows in proportion to r − 1.
- **Cavity length and mirrors**: set the round-trip time and loss, hence the photon lifetime τc, which sets how fast the ringing is.
- **Pumping time (active Q-switch)**: how long the cavity is blocked while the inversion builds; z = r (1 − e^(−t/τ)) times threshold.
- **Saturation ratio s (passive)**: how much easier the absorber bleaches than the gain depletes; bigger s means sharper, stronger pulses.
- **Gain compression ε (diode)**: the gain falls as the photon density rises, which damps the ringing and limits the bandwidth.
- **Phases (mode locking)**: locked equal phases add into a pulse; random phases give noise.

## The method

With inversion n = D/Dth and photon number y = φ/Dth the 4-level equations are dn/dt = (r − n)/τ − n y/τc and dy/dt = (n − 1) y/τc plus a small spontaneous term. Above threshold n = 1 and y = (r − 1) τc/τ. Linearising gives λ² + (r/τ) λ + (r − 1)/(τ τc) = 0, so the relaxation frequency is about √((r − 1)/(τ τc)) and the amplitude damping rate is r/(2τ). For active Q-switching the inversion falls from z to x z where z(1 − x) + ln x = 0; the peak photon number is (z − 1 − ln z)/γ and the pulse width is τc η z/(z − 1 − ln z), with extraction η = 1 − x. For the diode laser, dN/dt = I/(qV) − N/τn − vg g S and dS/dt = Γ vg g S − S/τp + Γ β N/τn with g = a (N − Ntr)/(1 + ε S). The response is found from the 2 by 2 Jacobian. A mode-locked train is |Σ a_k e^(i(2π k Δf t + φ_k))|².

## Worked example

Take the Nd:YAG example: 1064 nm, σ = 2.8×10⁻¹⁹ cm², 0.5 mm² mode, 30 cm cavity, 90% output mirror, 2% other loss, 230 µs lifetime, pump ratio 3, pumped at 808 nm. The round-trip loss is 0.1256, so the photon lifetime is 15.9 ns and the threshold inversion is 1.12×10¹⁵ ions. Threshold pump power is 1.20 W and the slope efficiency 63.7% (0.839 output coupling times 808/1064), so at r = 3 the output is 1.53 W. The relaxation frequency is 117.5 kHz and the ringing decays in 153 µs. Q-switch the same laser after pumping for 1.5 lifetimes: z = 2.33, 86.8% of the inversion is extracted, the pulse energy is 0.355 mJ, the peak power 5.34 kW and the width 66.5 ns. For the GaAs diode example at four times threshold the threshold current is 28.5 mA, the relaxation frequency 8.99 GHz and the 3 dB bandwidth 13.8 GHz, 1.54 times the relaxation frequency.

## Limits

These are single-mode, uniform (zero-dimensional) rate equations: no spatial hole burning, no thermal lensing, no multimode or spectral dynamics, no pulse shaping by dispersion or nonlinearity (so no soliton or Kerr-lens mode-locking models) and no noise except a fixed spontaneous seed. Passive Q-switching treats a ground-state absorber with optional excited-state absorption and no recovery during the pulse. The diode model has one carrier reservoir and no parasitic or transport effects. Full laser-design packages model these; this is the first-estimate level.

## FAQs

**Why does the output ring after turn-on?** The inversion overshoots threshold; the photon number follows with a delay, drains the inversion below threshold, and so on. The two populations exchange energy at the relaxation frequency until the pump damping wins.

**Why is the 3 dB bandwidth about 1.55 f_R?** For a lightly damped second-order response, the point where the magnitude falls to 1/√2 of d.c. is at √(1 + √2) times the resonance frequency.

**Why a longer cavity gives a longer pulse?** Q-switch pulse width scales with the photon lifetime τc, which grows with the round-trip time.

**Is anything uploaded?** No. Everything is computed in your browser and works offline.
