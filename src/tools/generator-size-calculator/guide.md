---
name: Generator size
num: 4080
shelf: everyday
code: T1780
section: electrical
title: "Generator size calculator: what size generator do I need?"
summary: "Pick your appliances, edit their running and starting watts, and see the total, the surge peak, the generator size to buy and a rough fuel use per hour."
seoTitle: "Generator size calculator: how many watts to buy"
seoDescription: "Pick appliances, see running and starting watts, peak surge, the generator size to buy and fuel per hour. Free, runs in your browser."
status: live
ads: false
order: 4080
icon: sliders
works: offline
updated: 2026-12-08
related: [wire-size-calculator, electricity-cost, battery-pack-calculator, power-calculator, propane-tank-calculator, ups-runtime-calculator]
sources:
  - "Method: standard generator-sizing practice (add the running watts, add the largest single starting surge, keep the continuous load under about 80% of the rating). Appliance watts are fibub's rounded typical examples, not a standard: read your own nameplate. Fuel use (0.45 L/kWh petrol, 0.33 diesel, 0.55 liquid propane at full load, with an idle burn of a quarter of that) is a rough fibub estimate, editable. Not re-opened against a maker datasheet; check the official source."
flow:
  - { icon: check, label: "Pick" }
  - { icon: sliders, label: "Edit watts" }
  - { icon: calculator, label: "Total" }
  - { icon: check, label: "Size" }
---
## What it does

This generator size calculator adds up what you want to run during a power cut or on a job site and tells you what size of generator to look for. You tick appliances from a list, set how many of each, and type over any wattage that differs from your own nameplate.

It shows the running total, the extra surge when the biggest motor starts, the peak, and the next common generator size that covers both. It also gives a rough fuel use per hour. Nothing you type leaves your browser. To check the cables that connect the generator, use [[wire-size-calculator]]; to see what the electricity is worth, try [[electricity-cost]] or [[power-calculator]].

## How to use it

1. Tick each appliance you want to run at the same time and set how many.
2. Check the running and starting watts against the label on your own appliance, and type over the example numbers.
3. Read the recommended size and the next common size up.
4. Pick the fuel and hours to see litres per hour and in total.
5. Press "Copy result" to keep the answer.

## What each setting does

- **Running watts**: what the appliance draws steadily. Added for everything you tick.
- **Starting watts**: the short surge when a motor starts. Only the single largest extra surge is added on top of the running total, because motors rarely all start in the same second.
- **Litres per kWh**: fuel burned per unit of electricity at full load. Editable.
- **Hours**: how long you plan to run it.

## Worked example

A fridge (200 W running, 600 W starting), ten LED lights (100 W), a TV (150 W), a router (25 W) and a sump pump (800 W running, 2,400 W starting). Running total: 200 + 100 + 150 + 25 + 800 = 1,275 W. The largest surge extra is the pump: 2,400 - 800 = 1,600 W. Peak: 1,275 + 1,600 = 2,875 W. The running load divided by 0.8 is 1,594 W, which is lower, so you need at least 2,875 W and the next common size is 3,000 W. At 1,275 W on a 3,000 W petrol set the page estimates about 0.77 litres an hour.

## FAQs

**Why not just add the starting watts of everything?** Because motors start one after another, not together. Adding every surge would give a much larger and more expensive generator than you need.

**What is the 80% rule?** A generator is happiest when the steady load stays under about 80% of its rating, so the page checks that too.

**Can I run it indoors?** No. Generators make carbon monoxide: use them outdoors, well away from windows and doors, and connect house wiring only through a proper transfer switch. Ask an electrician.
