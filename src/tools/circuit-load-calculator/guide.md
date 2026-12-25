---
name: Circuit load calculator
num: 3233
shelf: everyday
code: T1214
section: electrical
title: "Circuit load calculator: how many appliances can I run on one circuit?"
summary: "Add the appliances on one circuit, pick 120, 230 or 240 volts and the breaker size, and see the total amps, the 80% continuous-load check, the headroom left and which appliances can run together."
status: live
ads: false
order: 3233
icon: sliders
works: offline
updated: 2026-12-05
related: [wire-size-calculator, electricity-cost, led-resistor-calculator, extension-cord-gauge]
sources:
  - "NFPA 70 (National Electrical Code) 210.20(A): a branch-circuit breaker must be rated for the continuous load x 125% plus the non-continuous load; continuous means expected to run 3 hours or more (Article 100). The code text is sold by NFPA (nfpa.org, free read-only view with an account); fibub could not open it here, so the rule is stated as widely summarised. Check the official source and your local amendments."
  - "UK and IEC practice: BS 7671 (IET Wiring Regulations) requires the design current to be no more than the protective device rating, and the cable rating to be no less than the device rating, with correction factors for grouping and temperature. No 80% factor is applied at the breaker. Check the official source."
  - "Appliance wattages in the list are typical running figures chosen by fibub (a fibub estimate, not a published table; written 2026-12-05); your label always wins. Watts = volts x amps, single-phase, power factor 1."
flow:
  - { icon: sliders, label: "Circuit" }
  - { icon: calculator, label: "Add loads" }
  - { icon: check, label: "Headroom" }
---

## What it does

This calculator adds up the appliances on one circuit and tells you whether the breaker can carry them. You choose the voltage (120 V in the US and Canada, 230 V in the UK, India and the Gulf, 240 V for large US appliances), the breaker size, and the rule. It shows the total watts and amps, how full the breaker is, the headroom left, and which other appliances could still run at the same time.

The default rule is the North American one: a load that runs for 3 hours or more (a space heater, lights, an EV charger) is counted at 125%, which is the same as keeping it to 80% of the breaker. Short-use loads (a toaster, a hair dryer) count at 100%. The "100% of the breaker" option follows the UK and IEC style, where the design current is compared with the breaker rating directly. It is a planning estimate: wiring changes need a licensed electrician. To pick the wire for a circuit, use [[wire-size-calculator]]; to see what the load costs to run, try [[electricity-cost]] or [[led-resistor-calculator]] for small electronics.

## How to use it

1. Choose the voltage and the breaker size printed on the breaker handle (15 A or 20 A for most US general circuits; 16 A or 32 A on UK and Indian circuits).
2. Add appliances from the list, or type a rating in watts or amps. Change the quantity, and tick "Continuous" for anything that runs 3 hours or more.
3. Tick or untick the box beside each appliance to say what is running together. The result, the bar and the headroom update at once.
4. Use "Copy result" to paste the summary into a note or message.

## What each setting does

- **Voltage**: the same watts draw fewer amps at 230 V than at 120 V (amps = watts / volts), which is why 230 V circuits carry more power on thinner wire.
- **Breaker size**: the circuit's protection. Never fit a bigger breaker to stop it tripping: the wire inside the wall sets the limit.
- **Sizing rule**: 80% for continuous loads (NEC style) or 100% (IEC / UK style).
- **Continuous**: counts the appliance at 125% when the NEC rule is on.
- **Running together**: unticked appliances are left out of the total, and the page tells you which of them would still fit.

## Worked example

On a 15 A, 120 V circuit you run a 1,200 W microwave (short use) and 100 W of LED lights (continuous). Equivalent watts are 100 x 1.25 + 1,200 = 1,325 W, which is 11.04 A, so the circuit is 74% used and has about 4 A of headroom: roughly 475 W of short-use load or 380 W of continuous load. A 1,500 W space heater (continuous, 1,875 W-equivalent) would not fit, and with it on the circuit needs 26.7 A, far above 15 A.

## FAQs

**Why 80%?** In the US and Canada, breakers are only rated to carry their full current for short periods; loads that run for hours are held to 80% of the rating. A 15 A circuit gives 1,440 W of continuous load at 120 V.

**My LED lighting adds up fine in watts but the breaker still trips.** Because the breaker sees amps, not watts, and this page works in watts at a power factor of 1. A great many LED drivers and lamps run at a power factor near 0.5, so they draw about **twice** the current their wattage suggests: eighteen 17 W LED tubes are 304 W, which looks like 1.3 A, while their actual load is about 530 VA and 2.2 A. For a load like that, enter its **volt-amps**, or the amps on its label, under *Or enter a rating* instead of its watts — the figure on an LED lamp's box is watts, and the volt-amps are usually only in the datasheet or on a meter. One more thing the watts hide: a three-phase lighting circuit's neutral carries the third, ninth and fifteenth harmonics of all three phases added together, so it can carry more current than any one phase, and sizing it from the phase current is the usual mistake.

**Does it work for 3-phase or motors?** No. It assumes single-phase and a power factor of 1. Motors draw several times their running current for a moment at start-up.

**Is the answer a safety guarantee?** No. It ignores wire size, length, outlet ratings, other loads on the same circuit and local rules. Use a licensed electrician for any change to wiring.
