---
title: "Why long extension cords need thicker wire: voltage drop explained"
seoTitle: "Why long extension cords need thicker wire"
summary: "How wire gauge, length and current combine into voltage drop and heat, and why 16 AWG is fine at 25 ft but marginal at 100 ft."
tools: [extension-cord-gauge, wire-size-calculator, circuit-load-calculator, amps-to-watts]
updated: 2026-12-08
sources:
  - "Wire resistance: standard AWG copper table, ohms per 1,000 ft at about 20 C. Voltage drop = 2 × length × resistance × amps. Cord ratings per gauge (18 AWG 7 A, 16 AWG 10 A, 14 AWG 15 A, 12 AWG 20 A, 10 AWG 25 A, 8 AWG 35 A) follow the NEC flexible-cord table from memory and were not re-opened: use the rating printed on the cord. Chart compared with the University of Texas EHS Extension Cords page, checked 2026-12-08. Check the official source and your local electrical code."
---

An extension cord looks like a simple wire, but a long thin one can make a saw sluggish, a heater warm the cord more than the room, or a motor overheat. The cause is electrical resistance. This guide explains the idea, so the answer from [[extension-cord-gauge]] makes sense. For wiring inside a building use [[wire-size-calculator]], for the other loads on the same circuit use [[circuit-load-calculator]], and to turn watts into amps use [[amps-to-watts]].

## What it is

Every wire resists current a little. Thicker wire resists less. In the American gauge (AWG), a smaller number is thicker: 12 AWG is thicker than 14, which is thicker than 16. The current goes out along one wire and returns along the other, so the length that counts is twice the cord's length.

Resistance does two things. It makes the cord warm, because the lost power becomes heat, and it drops the voltage at the far end: voltage drop is 2 × length × resistance per foot × amps. A common limit is 5%. On a 120 V cord that is 6 V. Two other limits also apply: the cord's rating in amps, which depends on how well the wire can shed heat, and the plug and outlet, which on a normal 120 V socket are made for 15 A.

## How to use it

1. Find the amps on the tool's label, or divide watts by volts.
2. Measure the cord length you actually need. Shorter is better.
3. Choose the voltage and a drop limit.
4. Pick the thinnest gauge that is within its amp rating and the drop limit.
5. For loads of 3 hours or more, such as heaters, keep to 80% of the rating.

## A worked example

A 10 A tool on a 50 ft 120 V cord: 16 AWG is 4.016 ohms per 1,000 ft, so drop is 2 × 50 × 4.016 ÷ 1,000 × 10 = 4.0 V, or 3.3%, and 16 AWG is rated for 10 A, so it passes. At 100 ft the same cord drops 6.7%, so 14 AWG (4.2%) is the thinnest that passes a 5% limit. A 1,800 W heater is 15 A at 120 V; on 25 ft of 14 AWG the drop is 1.6%, but for hours of use only 80% of 15 A (12 A) is allowed, so 12 AWG is the right choice.

## Checked with the tools

These numbers come from `cordGauge()` in `src/lib/everyday/extension-cord-gauge.ts`, the same function the tool uses. The chart plots drop at 10 A on 120 V for 16, 14 and 12 AWG cords up to 150 ft. Some printed charts allow a drop of about 7%, which is why they say 16 AWG is fine at 100 ft for 10 A.

<!-- fig:drop -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 100 ft and 10 A the drop is 6.69% on 16 AWG, 4.21% on 14 AWG and 2.65% on 12 AWG." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Voltage drop at 10 A on 120 V</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Voltage drop at 10 A on 120 V</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="188.9" y2="188.9" style="stroke:var(--line)"/><text x="52" y="192.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="62.6" y2="62.6" style="stroke:var(--line)"/><text x="52" y="66.6" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">125</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Cord length (ft)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Voltage drop (%)</text><path d="M90.5 243.5L139.3 230.9L220.7 209.7L302 188.6L383.3 167.5L546 125.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M90.5 246.7L139.3 238.7L220.7 225.5L302 212.1L383.3 198.8L546 172.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M90.5 248.7L139.3 243.7L220.7 235.3L302 227L383.3 218.5L546 201.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">16 AWG</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">14 AWG</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="212.4" y="40" style="fill:var(--muted)">12 AWG</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Voltage drop from cordGauge() in the extension cord gauge tool. At 100 ft the 16 AWG cord loses 6.69%, past the common 5% limit, while 14 AWG loses 4.21% and 12 AWG 2.65%.</figcaption></figure>
<!-- /fig:drop -->

## Where it is used

- **Power tools** such as saws, mowers and compressors.
- **Heaters and air conditioners**, which run for hours.
- **Holiday lights and pumps**, where the load is small but the run is long.
- **Generators and temporary power** on a job site.

## Common mistakes

- **Choosing by length only.** A 25 ft cord is fine for a lamp and poor for a compressor.
- **Coiled cords under load.** A coil traps heat; unroll it fully.
- **Daisy chaining cords.** Joining two cords adds resistance and a weak joint.
- **Indoor cords outside.** Use outdoor-rated cords outside, and keep plugs out of water.
- **Ignoring the label.** The rating on the cord wins over any chart.

This guide is not from an electrician. Follow the cord's rating and your local electrical code.
