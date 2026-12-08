---
name: Power bank
num: 4082
shelf: everyday
code: T1782
section: electrical
title: "Power bank calculator: how many phone charges do I get?"
summary: "Work out how many real charges a power bank gives a phone, tablet or laptop, allowing for conversion losses, and check its watt-hours against airline limits."
seoTitle: "Power bank calculator: charges and flight limit"
seoDescription: "See how many real charges a power bank gives your phone or laptop, with losses, and its watt-hours against the 100 Wh flight limit."
status: live
ads: false
order: 4082
icon: sliders
works: offline
updated: 2026-12-08
related: [battery-pack-calculator, battery-solar-sizing, electricity-cost]
sources:
  - "Watt-hours = mAh × volts ÷ 1000, with power bank mAh quoted at the cell voltage (3.7 V). Efficiency (60 to 85% reaches the device; 70% default) is a fibub rule of thumb, editable. Flight limits: IATA lithium battery guidance and FAA PackSafe (up to 100 Wh in carry-on, 100 to 160 Wh with airline approval, over 160 Wh not allowed): not re-opened on 2026-12-08, so check the official source and your airline."
flow:
  - { icon: phone, label: "Bank" }
  - { icon: sliders, label: "Device" }
  - { icon: calculator, label: "Charges" }
  - { icon: check, label: "Flight" }
---
## What it does

A power bank's label says something like 20,000 mAh, but you will never get 20,000 mAh into your phone. This power bank calculator converts the label to watt-hours, subtracts the energy lost in conversion, and divides by your device's battery to show how many real full charges you get.

It also shows the bank's watt-hours against the common airline limit of 100 Wh. Nothing you type leaves your browser. For bigger batteries, see [[battery-pack-calculator]]; for solar charging, try [[battery-solar-sizing]]; and for the cost of the electricity, [[electricity-cost]].

## How to use it

1. Type the bank's mAh and the voltage on its label (usually 3.7 V).
2. Set the share that reaches the device (70% is a cautious example).
3. Pick your device or type its battery in mAh and volts.
4. Read the number of charges and the flight check.

## What each setting does

- **Label voltage**: the voltage the mAh is quoted at. Most banks use the 3.7 V cell voltage.
- **Share that reaches the device**: the rest is lost as heat in the boost converter and cable.
- **Device battery**: phones are typically 3.85 V cells; laptops are given in Wh.

## Worked example

A 20,000 mAh bank at 3.7 V holds 74 Wh. At 70% efficiency, 51.8 Wh reaches the device. A 4,500 mAh phone battery at 3.85 V is 17.325 Wh, so 51.8 ÷ 17.325 = 2.99 charges, about 3, not the 4.4 that comparing the mAh figures suggests. At 74 Wh it is under the usual 100 Wh limit. A 27,000 mAh bank is 99.9 Wh, right at the limit; 30,000 mAh is 111 Wh and needs airline approval.

## FAQs

**Why do I get fewer charges than the label says?** The label counts mAh at 3.7 V while the bank delivers at 5 V or more, and the conversion wastes some energy.

**Can I take a power bank on a plane?** Usually yes in carry-on, never in checked bags, up to 100 Wh; airlines differ, so check your airline and the official rules.
