---
name: Signal scaling
num: 3531
shelf: everyday
code: T1431
section: production
title: "4-20 mA scaling calculator with thermocouple and RTD conversion"
summary: "Convert 4-20 mA, 0-10 V and 1-5 V signals to engineering values and back, with percent of span. Also converts type K, J and T thermocouple voltage to temperature and Pt100 or Pt1000 resistance to temperature."
status: live
ads: false
order: 3531
icon: sliders
works: offline
updated: 2026-12-07
related: [ohms-law-lab, op-amp-calculator, resistor-colour-code]
sources:
  - "Thermocouple reference functions: NIST Monograph 175, Temperature-Electromotive Force Reference Functions and Tables for the Letter-Designated Thermocouple Types Based on ITS-90 (Burns et al., 1993), checked 2026-12-07. Check the official source."
  - "RTD: IEC 60751 Callendar-Van Dusen equation, A = 3.9083e-3, B = -5.775e-7, C = -4.183e-12, checked 2026-12-07."
  - "4-20 mA fault bands: NAMUR NE43 (below 3.8 mA and above 20.5 mA)."
flow:
  - { icon: sliders, label: "Pick signal" }
  - { icon: ruler, label: "Set range" }
  - { icon: check, label: "Read value" }
---

## What it does

Plant sensors send their reading as a small electrical signal. A pressure transmitter might send 4 to 20 mA, a controller input 0 to 10 V, or an older loop 1 to 5 V. This signal scaling tool turns the signal into the real value (psi, litres, degrees) and back again, and shows the percentage of span. Type in either box and the other follows.

It also converts thermocouple voltage to temperature for types K, J and T, with cold-junction compensation, and Pt100 or Pt1000 resistance to temperature. Everything runs in your browser. If you are checking the electronics around the signal, [[ohms-law-lab]], [[op-amp-calculator]] and [[resistor-colour-code]] are good next steps.

## How to use it

1. Pick the signal type and type the range low and high that the transmitter was set to, and a unit name.
2. Type the signal (for example 12 mA) to get the value, or type the value to get the signal.
3. For a thermocouple, choose the type, set the cold junction temperature if your meter terminals are not at 0 degrees C, then type the temperature or the millivolts.
4. For an RTD, choose Pt100 or Pt1000 and type the temperature or the resistance.

## What each setting does

- **Range low and high**: the values at the bottom and top of the signal (4 mA and 20 mA for a 4-20 mA loop).
- **Percent of span**: how far along the range the signal is, 0 at the bottom and 100 at the top.
- **Cold junction**: the temperature where the thermocouple wires meet your meter. Its small voltage is added back so the hot-end temperature is right.
- **Fault bands**: on 4-20 mA, readings below 3.8 mA or above 20.5 mA are flagged, following NAMUR NE43.

## Worked example

A pressure transmitter is ranged 0 to 200 psi on 4 to 20 mA. A reading of 12 mA is halfway, so 100 psi and 50% of span. Going the other way, 150 psi needs 4 + 0.75 x 16 = 16 mA.

For a type K thermocouple with the cold junction at 0 degrees C, 100 degrees C gives 4.096 mV (NIST table value). A Pt100 at 100 degrees C measures 138.51 ohms, and 60.26 ohms means -100 degrees C.

## FAQs

**Why does 4 mA mean zero?** A live zero lets you tell a real zero reading from a broken wire, which would read 0 mA.

**Does it work for a 2-wire transmitter loop power supply?** It only scales the signal. It does not size the loop supply or resistor; [[ohms-law-lab]] helps with that.

**Which thermocouple ranges are covered?** K from -270 to 1372, J from -210 to 1200 and T from -270 to 400 degrees C. Outside that it says out of range.

**Is the temperature from voltage exact?** It is solved from the NIST reference polynomials, so it matches the tables to well under 0.01 degrees C. Real thermocouples have tolerance of their own.

**Does it cover other RTD types?** Only the standard platinum 0.00385 curve, Pt100 and Pt1000.
