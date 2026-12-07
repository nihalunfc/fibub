---
name: Electronics calculator
num: 3532
shelf: everyday
code: T1432
section: electrical
title: "Electronics calculator: 555 timer, voltage divider, RC, LC and SMD codes"
summary: "Five bench calculators in one page: 555 timer frequency and duty, voltage divider, RC and RL time constant with charge curve, LC resonance, and SMD resistor and capacitor code readers."
status: live
ads: false
order: 3532
icon: sliders
works: offline
updated: 2026-12-07
related: [resistor-colour-code, capacitor-inductor-calculator, led-resistor-calculator]
sources:
  - "555 timer timing equations: manufacturer datasheets for the NE555 (Texas Instruments, checked 2026-12-07). Check the official source and your part's datasheet."
  - "RC, RL, LC and divider formulas: standard circuit theory, checked 2026-12-07."
  - "SMD marking: EIA-96 (IEC 60062 style) three-digit, four-digit and E96 code conventions, checked 2026-12-07."
flow:
  - { icon: table, label: "Pick" }
  - { icon: sliders, label: "Values" }
  - { icon: check, label: "Result" }
---

## What it does

This electronics calculator puts the small sums of a hobby or repair bench in one page. It works out 555 timer frequency, duty cycle and pulse length, voltage dividers (and the resistor you need for a wanted output), RC and RL time constants with a charging curve, and LC resonance. A last tab reads the tiny codes printed on surface-mount resistors and ceramic capacitors, such as 472 or 104.

You can type values the way you say them: 10k, 4.7u, 100n, 1M. Everything runs in your browser. The next step is often [[resistor-colour-code]] for through-hole parts, [[capacitor-inductor-calculator]] for the part itself, or [[led-resistor-calculator]] for indicator lights.

## How to use it

1. Pick a tab: 555 timer, Voltage divider, RC and RL, LC resonance or SMD codes.
2. Type your part values. Results change as you type.
3. Use the "pick a part" boxes to turn it around, for example the R2 that gives 1 kHz, or the resistor that gives 5 V.
4. On the SMD tab, type the code on the part to read its value, or type a value to see how it would be marked.

## What each setting does

- **555 astable**: runs on its own. R1, R2 and C set the frequency, and duty cycle is (R1 + R2) / (R1 + 2 R2), always above 50%.
- **555 monostable**: gives one pulse of about 1.1 x R x C each time it is triggered.
- **Voltage divider**: two resistors share the input. A load on the output pulls it down, so keep the load much larger than R2.
- **Time constant**: RC is R x C, RL is L / R. After one time constant a charging circuit reaches 63.2% of its final value, and about 99.3% after five.
- **LC resonance**: the frequency where a coil and capacitor swap energy, 1 / (2 pi root LC).
- **SMD codes**: 3 digits are two digits and a count of zeros; 4 digits are three digits and zeros; R is a decimal point; EIA-96 is a two-digit code plus a letter.

## Worked example

A 555 with R1 = 1 k, R2 = 10 k and C = 100 nF runs at 686.9 Hz with a duty cycle of 52.38% (high 0.762 ms, low 0.693 ms). A divider from 12 V with 10 k over 5 k gives 4 V. An RC pair of 10 k and 100 nF has a time constant of 1 ms. A 10 uH coil with 100 pF resonates at 5.033 MHz. The code 472 is 4.7 k, and a capacitor marked 104 is 10 x 10,000 pF = 100 nF.

## FAQs

**Why is my 555 frequency a little different from the datasheet?** Datasheets round the constant to 1.44 and 0.693. This tool uses the exact natural log of 2, and real parts have tolerance.

**What does 4R7 mean?** The R stands for the decimal point, so 4R7 is 4.7 ohms. For capacitors it means 4.7 pF.

**How do I read EIA-96?** The two digits pick a value from a list of 96 (01 is 100, 96 is 976) and the letter is the multiplier (A = 1, B = 10, C = 100). So 01C is 10 k.

**Does the divider include a load?** No. It shows the unloaded output. A load in parallel with R2 lowers it.

**What does a letter after a capacitor code mean?** It is the tolerance: J is 5%, K is 10%, M is 20%.
