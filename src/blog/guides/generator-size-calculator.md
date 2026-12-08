---
title: "Running watts vs starting watts: how big a generator your home really needs"
seoTitle: "Running vs starting watts: sizing a generator"
summary: "Why motors need a surge, why you add only the biggest one, the 80% rule and how much fuel a portable generator burns, with a worked example."
tools: [generator-size-calculator, wire-size-calculator, electricity-cost, power-calculator]
updated: 2026-12-08
sources:
  - "Method: standard generator-sizing practice (add the running watts, add the largest single starting surge, keep the continuous load under about 80% of the rating). Appliance watts are fibub's rounded typical examples, not a standard: read your own nameplate. Fuel use (0.45 L/kWh petrol, 0.33 diesel, 0.55 liquid propane at full load, idle burn a quarter of that) is a rough fibub estimate. Not re-opened against a maker datasheet; check the official source."
---

Buying a generator by guessing is expensive either way: too small and it trips off the moment the fridge starts, too big and you pay for fuel and weight you never use. This guide explains the numbers behind a right-sized choice. Once you know the size, [[wire-size-calculator]] helps you pick the extension cable, [[electricity-cost]] shows what the same energy costs from the grid, and [[power-calculator]] converts between volts, amps and watts.

## What it is

Every appliance has two power figures.

- **Running watts** (also called rated or continuous watts) are what it draws once it is going.
- **Starting watts** (surge or peak watts) are what it draws for a second or two while a motor spins up. A fridge compressor, pump or air conditioner can pull two to three times its running figure at that moment. Lamps, TVs and heaters have no surge: starting equals running.

A generator has a continuous rating and a short peak rating. The size you need is set by two things:

1. **Peak** = total running watts + the single largest extra surge (starting minus running).
2. **Comfort** = total running watts ÷ 0.8, so the set is not working flat out for hours.

You need the larger of the two, then round up to the next size on sale. We add only the largest surge because motors rarely start in the same second, and a generator rides through a short overload one motor at a time.

## How to use it

1. List what must run at the same time. Skip things you can take turns with: a kettle and a space heater need not run together.
2. Find each appliance's running and starting watts on its nameplate or manual. Amps times volts gives watts if only amps are shown.
3. Add the running watts.
4. Find the appliance with the biggest gap between starting and running, and add that gap once.
5. Compare with running ÷ 0.8, take the bigger number and pick the next common size.
6. Multiply the generator's fuel rate by your hours to plan fuel.

## A worked example

During a storm you want a fridge, ten LED lights, a TV, a Wi-Fi router and a sump pump.

| Appliance | Running | Starting |
|---|---|---|
| Fridge | 200 W | 600 W |
| LED lights | 100 W | 100 W |
| TV | 150 W | 150 W |
| Router | 25 W | 25 W |
| Sump pump | 800 W | 2,400 W |

Running total: 1,275 W. Largest surge extra: the pump, 2,400 - 800 = 1,600 W. Peak: 1,275 + 1,600 = 2,875 W. Comfort: 1,275 ÷ 0.8 = 1,594 W. The bigger number is 2,875 W, so the next common size is a 3,000 W generator (about 3.75 kVA at 0.8 power factor). Carrying 1,275 W on a 3,000 W petrol set burns roughly 0.77 litres an hour, or about 6 litres for an 8 hour night, using the tool's default of 0.45 litres per kWh at full load and an idle burn of a quarter of full flow.

## Checked with the tools

Every number above comes from the generator size calculator's own code (`src/lib/everyday/generator-size-calculator.ts`): `totals()` gave 1,275 W running, 1,600 W extra and 2,875 W peak, `need()` returned 2,875 W and `nextSize()` gave 3,000 W; `fuelPerHour()` gave 0.768 L/h. The chart adds the five appliances one at a time. Adding every starting watt, the lazy method, would suggest 3,275 W, a set about 400 W bigger than needed.

<!-- fig:adding -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With all five appliances the running total is 1275 W, the size to buy is 2875 W and adding every starting watt would wrongly give 3275 W." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Watts needed as appliances are added</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Watts needed as appliances are added</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Appliances added (lights, router, TV, fridge, sump pump)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Watts</text><path d="M58 247L180 245.7L302 238.1L424 228L546 187.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 245.7L180 244.1L302 234.6L424 207.8L546 106.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 247L180 245.7L302 238.1L424 207.8L546 86.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Running total</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">Size to buy (peak or run/0.8)</text><line x1="412.4" x2="424.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="428.4" y="40" style="fill:var(--muted)">Adding every starting watt</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The five appliances of the worked example added one by one, from the generator size calculator's totals() and need(). The solid lines show how the size to buy jumps when the sump pump joins, because only its surge (1,600 W extra) is added once. The dashed line adds every starting watt, which over-sizes the generator by about 400 W. Appliance watts are typical examples.</figcaption></figure>
<!-- /fig:adding -->

## Where it is used

- **Home backup** for a fridge, freezer, lights and a pump through an outage.
- **Camping and caravans**, where an air conditioner is the surge that decides the size.
- **Job sites**, where a saw or compressor start is the peak.
- **Events and markets**, powering lights, a speaker and a coffee machine.

## Common mistakes

- **Using the sticker on the generator box as the answer.** The peak rating lasts seconds. Plan on the continuous rating.
- **Forgetting the surge of the biggest motor.** A set that runs the fridge fine can stall on a pump.
- **Adding all surges.** That over-sizes the set; add only the largest gap.
- **Running it in a garage or near a window.** Generators produce carbon monoxide: use them outdoors and away from doors and windows, and use a transfer switch for house wiring.
- **Trusting generic watt lists.** Appliances vary a lot; read your own label.

## Questions people ask

**Is an inverter generator better?** It gives cleaner power for electronics and runs quieter at low load, but the sizing steps are the same.

**What is kVA on the label?** Apparent power. Divide by 1.25 (power factor 0.8) to estimate kW.

**Does altitude or heat matter?** Yes, engines lose power in thin or hot air, so leave extra room if you live high up.
