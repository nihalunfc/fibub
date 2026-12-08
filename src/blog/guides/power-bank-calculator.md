---
title: "Why a 20,000 mAh power bank doesn't give 20,000 mAh: voltage, losses and watt-hours"
seoTitle: "Why power banks give fewer charges than the label"
summary: "mAh at 3.7 V, watt-hours, conversion losses and airline watt-hour limits, explained with a checked example of a 20,000 mAh power bank."
tools: [power-bank-calculator, battery-pack-calculator, battery-solar-sizing, electricity-cost]
updated: 2026-12-08
sources:
  - "Watt-hours = mAh × volts ÷ 1000, with power bank mAh quoted at the cell voltage (3.7 V). Efficiency (60 to 85% reaches the device; 70% default) is a fibub rule of thumb. Flight limits: IATA lithium battery guidance and FAA PackSafe (up to 100 Wh in carry-on, 100 to 160 Wh with airline approval, over 160 Wh not allowed): not re-opened on 2026-12-08, so check the official source and your airline."
---

Most people buy a power bank by the big number on the box, then wonder why a 20,000 mAh bank only charges a 4,500 mAh phone three times, not four and a half. The answer is voltage and loss. This guide explains both, and the watt-hour figure airlines care about. To go further with your own cell packs, see [[battery-pack-calculator]]; for charging off the sun, [[battery-solar-sizing]]; and for the cost of the energy, [[electricity-cost]].

## What it is

A milliamp-hour (mAh) counts charge, not energy. To compare two batteries you need energy in **watt-hours (Wh)**:

Wh = mAh × volts ÷ 1000

Inside a power bank are lithium cells at about 3.7 V, and its mAh figure is quoted at that voltage. A phone battery is typically 3.85 V. So the same mAh is a little more energy in the phone than in the bank cell, and the bank's own circuit must lift 3.7 V up to the 5 V (or 9 to 20 V) a USB cable carries. That conversion, plus cable resistance and the phone's own charging loss, wastes energy as heat. Roughly **60 to 85%** of the bank's energy reaches the device, depending on the bank, the cable and the charging speed.

## How to use it

1. Read the mAh and the cell voltage on the bank (3.7 V if unmarked).
2. Pick an efficiency. 70% is a cautious start; fast charging and long cables push it lower.
3. Enter your device's battery, in mAh and volts or in Wh.
4. Read the number of full charges and the bank's Wh.
5. For a flight, compare the Wh with the 100 Wh and 160 Wh limits and your airline's rules.

## A worked example

A 20,000 mAh bank at 3.7 V is 20,000 × 3.7 ÷ 1000 = 74 Wh. At 70% efficiency, 51.8 Wh reaches the device. A phone with a 4,500 mAh, 3.85 V battery is 17.325 Wh, so 51.8 ÷ 17.325 = 2.99 charges: about three. Dividing the mAh figures directly would have promised 4.44.

On a plane, 74 Wh is under the usual 100 Wh limit. A 27,000 mAh bank is 99.9 Wh, just inside it. A 30,000 mAh bank is 111 Wh, in the band where airlines require approval, and a 50,000 mAh bank (185 Wh) is above the 160 Wh ceiling.

## Checked with the tools

The numbers come from `src/lib/everyday/power-bank-calculator.ts`: `bankWh()` gave 74, 99.9, 111 and 185 Wh, `charges()` gave 51.8 Wh usable, 17.325 Wh for the phone and 2.99 charges, and `flight()` returned fine, fine, approval and over the limit for those banks. The chart varies only the efficiency from 50 to 90% for the 20,000 mAh bank and the same phone: 2.14 charges at 50%, 2.99 at 70% and 3.84 at 90%, never reaching the 4.44 of the label maths.

<!-- fig:charges -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Charges rise from 2.14 at 50% to 3.84 at 90%; at 70% it is 2.99. Dividing the mAh figures directly would claim 4.44." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Phone charges from a 20,000 mAh bank</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Phone charges from a 20,000 mAh bank</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="193.6" y2="193.6" style="stroke:var(--line)"/><text x="52" y="197.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--line)"/><text x="52" y="157.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="112.8" y2="112.8" style="stroke:var(--line)"/><text x="52" y="116.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">50%</text><line x1="180" x2="180" y1="234" y2="238" style="stroke:var(--muted)"/><text x="180" y="251" text-anchor="middle" style="fill:var(--muted)">60%</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">70%</text><line x1="424" x2="424" y1="234" y2="238" style="stroke:var(--muted)"/><text x="424" y="251" text-anchor="middle" style="fill:var(--muted)">80%</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">90%</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Share of the energy that reaches the phone (%)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Full phone charges</text><line x1="58" x2="546" y1="54.6" y2="54.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="49.6" text-anchor="end" style="fill:var(--muted)">label maths: 20,000 ÷ 4,500 = 4.44</text><line x1="302" x2="302" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="44" text-anchor="start" style="fill:var(--muted)">70% example</text><path d="M58 147.5L119 139.1L180 130.6L241 121.7L302 113.2L363 104.7L424 95.8L485 87.3L546 78.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From charges() in the power bank calculator: a 20,000 mAh bank at 3.7 V (74 Wh) charging a 4,500 mAh, 3.85 V phone (17.325 Wh). Even at 90% it falls short of the 4.44 you get by dividing the mAh figures, because the two batteries run at different voltages.</figcaption></figure>
<!-- /fig:charges -->

## Where it is used

- **Travel**: knowing how many days of phone use a bank covers.
- **Camping and festivals**, where there is no socket.
- **Laptop banks**, where Wh matters more than mAh.
- **Gifts and buying decisions**: comparing banks on Wh rather than mAh.

## Common mistakes

- **Comparing mAh across voltages.** A 10,000 mAh bank at 7.4 V holds twice the energy of one at 3.7 V.
- **Expecting 100% efficiency.** Plan for 60 to 85%.
- **Packing a bank in checked luggage.** Lithium spares belong in carry-on.
- **Reading the 100 Wh limit as mAh.** The limit is energy, so convert first.
- **Using old or hot banks.** Capacity fades with age and heat.

## Questions people ask

**Does fast charging use more energy?** Usually yes, since the conversion losses are higher.

**Why is my bank's rated capacity sometimes quoted at 5 V?** Some makers give a "rated" mAh at the output voltage, which is lower but closer to what you get. Check the small print.

**Is the airline limit the same everywhere?** Not always, so check your airline and the official rules.
