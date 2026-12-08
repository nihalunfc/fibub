---
title: "How much water is in a pipe? Nominal size vs inside diameter explained"
seoTitle: "How much water is in a pipe? Nominal vs inside size"
seoDescription: "Why a 3/4 inch pipe is not 0.75 inches inside, how copper, PEX and PVC differ, and how to find the water in a pipe run, with a worked example."
summary: "How to find the water a pipe holds: why nominal size is not the inside diameter, how copper, PEX, PVC and steel differ, the volume formula and what it means for hot water waits."
tools: [pipe-volume-calculator, volume-calculator, water-usage-calculator, drain-pipe-slope]
updated: 2026-12-08
sources:
  - "Volume = pi/4 x inside diameter^2 x length (standard geometry). Inside diameters are typical published values from ASTM B88 (copper), ASTM F876 (PEX) and ASME B36.10 / ASTM D1785 (schedule 40 and 80) tables, entered from memory of those tables and not re-opened on 2026-12-08: check the official source and your pipe maker's own sheet. Water 0.998 kg per litre."
---

Plumbers speak in "half inch" and "three-quarter inch" pipe, but those names are not measurements. The water in a run depends on the inside diameter, and that changes with the material and the wall thickness. This guide explains why and how to work out the volume. The [[pipe-volume-calculator]] does the lookup and sums; for tanks and other shapes use [[volume-calculator]], and to see how much water a household uses, [[water-usage-calculator]].

## What it is

A pipe is a cylinder, so its volume is the area of its inside circle times its length:

V = pi / 4 x d^2 x L

with d the inside diameter and L the length in the same unit. The squared diameter is why small differences matter: a pipe whose inside is 10% wider holds 21% more water.

Nominal sizes are names. Copper type L "3/4 inch" tube has an outside diameter of 7/8 in and walls 0.045 in thick, so the inside is 0.785 in. PEX of the same name has thicker walls, so about 0.671 in inside. PVC schedule 40 "3/4 inch" has 0.824 in inside, and the thicker schedule 80 has 0.742 in. Copper type M, with thinner walls, is a little wider inside than type L. The numbers also differ slightly between makers.

Water weighs about 1 kg per litre (0.998 at room temperature) or 8.3 lb per US gallon, so a full run is heavier than it looks, which matters for hangers and long, high runs.

## How to use it

1. Pick the material and nominal size, or type the inside diameter if you know it.
2. Type the length, and the number of identical runs if there are several.
3. Read the volume in gallons and litres, and the weight of the water.
4. To see how long a tap takes to deliver hot water, type the flow in litres per minute.
5. Compare sizes in the table to see how much you save by choosing a smaller one.

## A worked example

A 50 ft run of 3/4 in type L copper has an inside diameter of 0.785 in. Each foot holds 0.0251 US gallons, so the run holds 1.26 gallons, which is 4.76 litres and weighs 4.75 kg. At 6 litres a minute it takes 48 seconds to run the cold water out. The same 50 ft of 3/4 in PEX holds 0.92 gallons, about 27% less, so hot water reaches the tap sooner.

## Checked with the tools

The numbers come from `pipe()` and `galPerFoot()` in `src/lib/everyday/pipe-volume-calculator.ts`, the code the page uses. The chart shows the water in a 50 ft run for copper type L, PEX and PVC schedule 40 at five nominal sizes. The sizes with the same name differ clearly, and the volume grows fast with size: a 2 in run holds roughly 11 to 13 times more than a 1/2 in run.

<!-- fig:volume -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="50 ft of 3/4 in pipe holds 1.26 gal in copper L, 0.92 in PEX and 1.39 in PVC schedule 40." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Water in 50 ft of pipe by nominal size</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Water in 50 ft of pipe by nominal size</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Nominal size (inches)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">US gallons</text><path d="M58 239.7L139.3 226.5L220.7 208.8L383.3 158.7L546 89.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242.7L139.3 233.4L220.7 221.3L383.3 188.4L546 142.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 236L139.3 223.9L220.7 206.8L383.3 145.1L546 75.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Copper type L</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">PEX</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">PVC schedule 40</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From galPerFoot() in the pipe volume calculator, using its typical inside diameters, for a 50 ft run. The same nominal name gives different volumes: at 3/4 in the figures are 1.26, 0.92 and 1.39 US gallons.</figcaption></figure>
<!-- /fig:volume -->

## Where it is used

- **Hot water waits.** A long run of wide pipe holds a lot of cold water to clear first.
- **Flushing and disinfecting new plumbing.** Know how much water a run takes.
- **Heating and radiator loops.** Add the pipe's water to the system volume.
- **Pressure testing and draining.** Plan the bucket size and weight.

## Common mistakes

- **Using the nominal size as the inside diameter.** It can be off by 10 to 25%, either way.
- **Mixing materials.** Schedule 80 and PEX are narrower than copper L at the same name.
- **Forgetting fittings.** Tees, elbows and valves hold a little water too.
- **Mixing units.** Square the diameter in the same unit as the length.
- **Ignoring the weight.** Large runs can weigh several tens of kilograms.

## Questions people ask

**How many gallons is 100 ft of 1/2 in pipe?** In copper type L, 100 ft holds about 1.2 gallons.

**Does this help with flow rate?** No. It gives volume only. Check local code and ask a pro for sizing for flow and pressure.

**Why does PEX hold less?** Its walls are thicker for the same outside size.
