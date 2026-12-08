---
name: UPS runtime
num: 4342
shelf: everyday
code: T2042
section: electrical
title: "UPS runtime calculator: how long will a battery backup last?"
seoTitle: "UPS runtime calculator: battery backup time and VA size"
seoDescription: "Find how long a UPS or battery backup runs your load from battery Ah and volts or Wh, plus the VA size you need. No sign-up, nothing uploaded."
summary: "Work out how long a UPS or battery backup will run a load from the battery's volts and amp-hours (or watt-hours), the load in watts, the inverter efficiency and usable depth. Also shows the VA rating the load needs and the battery size for a wanted runtime."
status: live
ads: false
order: 4342
icon: sliders
works: offline
updated: 2026-12-08
related: [battery-pack-calculator, generator-size-calculator, amps-to-watts, home-battery-sizing]
sources:
  - "Runtime = battery Wh x usable depth x inverter efficiency x battery health / load W. Standard arithmetic; Wh = volts x amp-hours."
  - "VA = watts / power factor, with 20% spare so the UPS is not run flat out: a common rule of thumb, not re-opened or checked against a standard on 2026-12-08. Typical depths (50% lead-acid, 80% lithium) and the 85% inverter efficiency are example defaults, not manufacturer figures: use your battery's datasheet and the UPS's own runtime chart. Check the official source."
flow:
  - { icon: sliders, label: "Battery" }
  - { icon: calculator, label: "Load" }
  - { icon: clock, label: "Runtime" }
  - { icon: check, label: "VA size" }
---

## What it does

Type the battery (volts and amp-hours, or watt-hours), the load you want to keep running, and the tool shows how long the backup lasts. It allows for the part of the battery you let the UPS use, the energy lost in the inverter, and the age of the battery. It also shows the VA rating a UPS needs for that load, and, if you give a runtime you want, the battery size that would get you there.

It works for a boxed UPS with an external battery added, a DIY battery backup for a router and a PC, or a small lithium power station. Nothing you type leaves your browser. For building a battery from cells, try [[battery-pack-calculator]]; for a larger backup source for the whole house, [[generator-size-calculator]] and [[home-battery-sizing]].

## How to use it

1. Choose how your battery is described. For volts and amp-hours, enter the volts and Ah of one battery and how many you have; for watt-hours, type the Wh directly.
2. Pick the battery type. It sets the usable depth (you can change it).
3. Type the load in watts. A plug-in watt meter or the labels on your gear give the number; add up everything the UPS carries. If you only know amps, convert with [[amps-to-watts]].
4. Read the runtime, and the VA a UPS for that load needs, with the next common size marked.
5. Optionally open "Losses and wanted runtime" to set the efficiency and battery health, or to type the hours you want and see the battery size needed.

## What each setting does

- **Battery volts, Ah, number**: energy in watt-hours is volts x Ah x number of batteries. It adds up whether the batteries are in series or in parallel.
- **Usable battery depth**: the share of the battery you let the UPS drain. Lead-acid lasts longer if you stay near 50%; lithium types often allow 80% or more.
- **Inverter efficiency**: the share of battery energy that arrives at your gear as mains power. 85% is an example; cheaper inverters lose more, especially at light loads.
- **Battery health**: an old battery holds less. Use 80% for one that is near the end of its life.
- **Power factor**: watts divided by VA. Many modern UPSs are 0.9 or higher; older ones are 0.6.

## Worked example

Two 12 V, 9 Ah sealed lead-acid batteries hold 12 x 9 x 2 = 216 Wh. At 50% depth and 85% inverter efficiency, 91.8 Wh reaches the load. A router, a mini PC and a monitor drawing 150 W then run for 91.8 / 150 = 0.612 hours, about 37 minutes. A UPS for 150 W at power factor 0.9 with 20% spare needs about 208 VA, so a 350 VA unit is the next common size.

## FAQs

**Why is my real runtime shorter than the result?** Batteries lose capacity at heavy loads, when cold and with age, and loads change. Treat the answer as a guide and check the UPS's runtime chart.

**What is the difference between VA and watts?** VA is volts times amps; watts are what the gear actually uses. Watts equal VA times the power factor. A UPS has both limits: stay under each.

**Can I run a fridge or a pump?** Motors draw a big surge when they start. Ask the maker, and use a bigger rating than the running watts suggest.

**Is this safe advice for wiring a battery?** No. It only does the sums. Check local code and ask a pro for any fixed wiring.
