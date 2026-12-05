---
name: Electricity bill
num: 3133
shelf: money
code: T1114
section: budgeting
title: "Electricity bill calculator India: units to bill with slab tariffs"
summary: "Turn units used into an electricity bill with telescopic slab rates, fixed charges and duty. Official tariffs for Kerala and Odisha are built in, and every slab is editable so you can use any other state."
seoTitle: "Electricity bill calculator India: slab tariff"
status: live
ads: true
order: 3133
icon: calculator
works: offline
updated: 2026-12-05
related: [electricity-cost, power-bill, solar-pv-yield, home-battery-sizing]
sources:
  - "Kerala: KSEB Ltd. tariff revision circular dated 22.03.2025 (KSERC order of 5 December 2024), domestic LT-1A single phase, rates from 1 April 2025 for 2025-26 and 2026-27; duty 10% of energy charges. Checked 2026-12-05."
  - "Odisha: OERC common tariff order and notification of 24 March 2026 (Case Nos. 124 to 139 of 2025), domestic others, in force from 1 April 2026: 290, 470, 570 and 610 paise a unit. Fixed charge and duty not confirmed from the notification, so they start at 0. Checked 2026-12-05."
  - "Other states change tariffs every year and some bills add fuel surcharge, meter rent and taxes; copy the slabs from your own bill or your board's current tariff order. Check the official source."
flow:
  - { icon: pencil, label: "Units" }
  - { icon: table, label: "Slabs" }
  - { icon: calculator, label: "Bill" }
  - { icon: copy, label: "Copy" }
---

## What it does

Indian electricity bills are not a simple units times price. Domestic tariffs are split into slabs: the first units cost less, the next ones more. On top come a fixed charge and electricity duty. This calculator takes your monthly units and applies the slabs, fixed charge and duty, and shows each step so you can see where the money goes.

It starts with the official domestic tariffs for Kerala and Odisha, shown with the order date. For any other state choose "Any other state" and type the slabs from your bill or your board's tariff order. The slab table is always editable. For the running cost of a single appliance use [[electricity-cost]]; to compare a bill with your own solar plant try [[solar-pv-yield]], and for the rest of your monthly bills see [[power-bill]].

## How to use it

1. Choose the state or "Any other state".
2. Type the units (kWh) used in the month.
3. Read the total and the table of slabs, fixed charge and duty. Edit any slab, the fixed charge or the duty to match your own bill.
4. Copy the result or download a CSV.

## What each setting does

- **Up to units**: where each slab ends. The last slab has no limit.
- **₹ per unit**: the energy rate for that slab.
- **Fixed ₹**: a fixed charge that depends on which slab your total falls in (Kerala does this). Use "extra fixed charge" for one flat amount.
- **Electricity duty**: a percentage of the energy charge.
- **Own-units limit**: Kerala charges each slab for its own units up to 250 units a month. Above that, all units cost the rate of the band reached.

## Worked example

Kerala, 120 units a month: 50 × ₹3.35 + 50 × ₹4.25 + 20 × ₹5.35 = ₹487.00 energy, plus ₹105 fixed charge for the 101 to 150 band, plus 10% duty of ₹48.70, giving ₹640.70. At 300 units the whole month is at ₹6.75: ₹2,025 + ₹220 fixed + ₹202.50 duty = ₹2,447.50.

## FAQs

**Why does my bill differ?** Bills can include fuel surcharge, meter rent, arrears, subsidies and tax that are not in this estimate.

**Is the Kerala bill monthly?** KSEB bills every two months; enter half the units and double the result.

**Can I use another state?** Yes: pick "Any other state" and type your slabs. The example numbers there are not a real tariff.
