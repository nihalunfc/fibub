---
name: Josephson junctions
num: 4340
shelf: science
code: T2022
section: condensed-matter-physics
title: "Josephson junctions: RCSJ simulator, I-V, Shapiro steps and SQUID"
summary: "Simulate one Josephson junction in your browser: I-V curves with hysteresis, Shapiro steps under microwaves, thermal escape from the tilted washboard, Fraunhofer and DC SQUID patterns."
seoTitle: "Josephson junction simulator: I-V, Shapiro, SQUID"
status: live
ads: true
order: 4340
icon: curve
works: offline
updated: 2026-12-08
related: [superconductor-calculator, ode-solver, quantum-transport, chaos-explorer]
sources:
  - "Josephson (1962), Possible new effects in superconductive tunnelling, Phys. Lett. 1, 251; Stewart (1968), Appl. Phys. Lett. 12, 277, and McCumber (1968), J. Appl. Phys. 39, 3113: the RCSJ model. Shapiro (1963), Phys. Rev. Lett. 11, 80: steps. Ambegaokar and Baratoff (1963), Phys. Rev. Lett. 10, 486."
  - "Kramers (1940), Physica 7, 284; Buttiker, Harris and Landauer (1983), Phys. Rev. B 28, 1268: thermal escape with damping. Tinkham, Introduction to Superconductivity (2nd ed., 1996); Clarke and Braginski (eds.), The SQUID Handbook (2004). Physical constants are the exact SI values since 2019. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Junction" }
  - { icon: curve, label: "I-V curve" }
  - { icon: wave, label: "Steps" }
  - { icon: target, label: "Field" }
---

## What it does

This is a Josephson junction simulator for the jobs people open a circuit simulator or a quick Python script for: how one junction behaves when you push current through it, shake it with microwaves, warm it up or thread a magnetic field through it. A Josephson junction is two superconductors separated by a thin barrier. It carries a supercurrent Ic sin φ with no voltage, where φ is the difference in the quantum phase across it, and when a voltage V appears the phase runs at dφ/dt = 2eV/ħ.

Give it the critical current Ic, the shunt resistance R, the capacitance C and the temperature. It then gives you:

- the **characteristic numbers**: the Stewart-McCumber parameter βc, the plasma frequency, Q, the Josephson and charging energies and the Josephson inductance;
- the **current-voltage curve** from a simulation of the RCSJ equation (resistively and capacitively shunted junction), up and down, so the **hysteresis** of underdamped junctions shows, with switching and retrapping currents;
- **Shapiro steps**: the flat steps at V = n h f / 2e when you add microwave current;
- the **tilted washboard**, barrier height, thermal escape rate (with the Kramers damping correction), the crossover temperature to quantum tunnelling and the **switching-current distribution** for a ramped bias;
- the **Fraunhofer pattern** of one junction and the **DC SQUID** modulation with screening and asymmetry.

For the superconducting material side (gap, coherence length, Ic Rn) see the [[superconductor-calculator]]; to see how the same kind of damped nonlinear oscillator turns chaotic read the [[chaos-explorer]] and the [[ode-solver]].

## How to use it

1. Pick an example or type Ic (microamps), R (ohms), C (picofarads) and T (kelvin). The numbers update at once.
2. Press **Run sweep** for the I-V curve. Tick the noise box to add thermal noise at the temperature you gave.
3. In the Shapiro card give a drive frequency and amplitude, then press **Run Shapiro sweep**.
4. Move the bias slider to tilt the washboard and read the barrier and escape rate; the histogram shows where the junction would switch if you ramp the current.
5. In the last card set the SQUID screening and asymmetry to see the magnetic-field patterns.

## What each setting does

- **Ic**: the largest zero-voltage current. **R** and **C**: the shunt and the junction capacitance. With them βc = 2e Ic R² C / ħ. Below about 1 the junction is overdamped (single-valued I-V curve); well above 1 it is underdamped and hysteretic.
- **Temperature**: sets the thermal noise strength kT / EJ and the escape rate.
- **Largest bias, steps**: the range and resolution of the sweep (in units of Ic).
- **Drive current**: the microwave current amplitude in units of Ic; the steps are widest near amplitude of order the frequency in units of ωc.
- **Ramp rate**: how fast the bias increases in the switching-current histogram.
- **βL = 2 L Ic / Φ₀**: loop screening of the SQUID; **asymmetry**: the difference of the two junction currents over their sum.

## Method

The simulation integrates βc φ'' + φ' + sin φ = i(t) (time in units of 1/ωc, ωc = 2e Ic R / ħ, voltage in Ic R) with the classical fourth-order Runge-Kutta method; the dc voltage is the average of φ' over a window that holds a whole number of phase slips (or drive periods), after a transient. Below βc = 0.05 the first-order (overdamped) equation is used. The barrier of the washboard U = −EJ cos φ − (ħ I / 2e) φ is 2 EJ (√(1 − i²) − i arccos i). The escape rate is Γ = a (ωp / 2π) exp(−ΔU / kT) with ωp = ωp0 (1 − i²)^¼ and the Kramers-Büttiker-Harris-Landauer factor a = √(1 + 1/4Q²) − 1/2Q. The SQUID critical current is found from the two junction phases and flux quantisation, φ2 − φ1 = 2π Φ/Φ₀ + (π βL / 2)(i1 sin φ1 − i2 sin φ2).

## Worked example

The default junction has Ic = 10 µA, R = 10 Ω and C = 1.3 pF. Then Ic R = 100 µV, ωc / 2π = 48.36 GHz, βc = 3.95, the plasma frequency is 24.33 GHz and Q = 1.99. Run the sweep: the junction switches at Ic, jumps onto the resistive branch, and on the way back down it retraps near 0.64 Ic: a hysteresis loop. EJ = ħ Ic / 2e = 238 K. At bias 0.9 Ic the washboard barrier is 0.0599 EJ = 14.3 K. In the Shapiro card a 10 GHz microwave produces steps spaced by h f / 2e = 20.678 µV. For a single uniform junction the first zero of the Fraunhofer pattern is at one flux quantum; for a 10 µm wide junction with a 2 nm barrier and 90 nm London depth that is a field of 1.14 mT. A symmetric SQUID with βL = 0.5 keeps 66% of its critical current as modulation depth, close to 1/(1 + βL).

For a low-temperature case, choose "Small junction at low temperature" (Ic = 1 µA, EJ = 23.8 K): ramped at 100 µA/s the mean switching current is 0.939 Ic at 0.05 K and 0.900 Ic at 0.1 K.

## Limits

This is a classical single-junction (and simple SQUID) tool. It does not do quantum dynamics of the junction (macroscopic quantum tunnelling rates, Cooper-pair boxes, transmons: see [[quantum-dynamics]]), non-sinusoidal current-phase relations, long junctions and fluxon dynamics, or frequency-dependent shunts as a full circuit simulator would. The Kramers escape rate is valid for barriers well above kT; the SQUID critical current takes the largest of all flux-consistent states, so for βL well above 1 it can slightly overestimate the stable value. Treat the junction as ideal: real junctions have sub-gap leakage and a non-constant R.

## FAQs

**Why does the voltage in the I-V curve begin below Ic when noise is on?** Thermal noise lets the junction escape from the zero-voltage state before the bias reaches Ic.

**Why does the retrapping current differ from the formula 4 / (π √βc)?** That formula is an estimate for βc well above 1; for small βc the exact value is higher.

**Is my data sent anywhere?** No. Everything runs in your browser and works offline.
