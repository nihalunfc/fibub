---
title: "How much does a foot of snow weigh? Fresh, packed, wet and ice"
seoTitle: "How much does a foot of snow weigh on a roof"
summary: "Why the same depth of snow can weigh five times as much, how to read a design snow load, and what rain, drifts and ice add."
tools: [roof-snow-load, roof-calculator, deck-calculator, concrete-calculator]
updated: 2026-12-08
sources:
  - "Weight = depth × density, added over the layers: standard physics. 1 lb per sq ft = 0.04788 kPa = 4.88 kg per m²."
  - "Typical snow densities (fresh about 80 kg per m³, settled 200, wet 400, ice 917) are rough ranges from snow science, NOT re-opened on 2026-12-08: check the official source and your local building code. Design snow loads come from your building plans, local code or an engineer, not from this guide."
---

Fresh powder is mostly air, but a week later the same snow can be many times heavier. When people ask how much snow on a roof is too much, the honest first answer is that depth alone does not say. This guide explains the weight of different snow, what a design snow load is, and why your roof's plans or an engineer, not a calculator, decide what is acceptable. To put numbers on your own roof use the [[roof-snow-load]] tool; the [[roof-calculator]] gives the roof's size, and the [[deck-calculator]] and [[concrete-calculator]] help with other load-bearing jobs.

## What it is

Snow is ice crystals with air between them. Its **density** is the weight of one cubic foot (or metre). Fresh dry powder is about 5 lb per cu ft (80 kg per m³). After a few days it settles and packs to about 12.5 lb per cu ft (200 kg per m³). Wet, heavy snow is about 25 lb per cu ft (400 kg per m³). Solid ice is about 57 lb per cu ft (917 kg per m³).

A roof's load is quoted per square foot (or square metre) of the roof seen from above, called the plan area. So:

load = depth × density.

A 12 in (1 ft) layer therefore weighs 5, 12.5, 25 or 57 lb per sq ft depending on type. For several layers, add them. One kPa equals about 20.9 lb per sq ft.

A **design snow load** is the value a roof was designed for. It is set by the local building code from regional records and the roof's shape and exposure, with safety margins included. You find it on your building plans or ask the building department or an engineer. This article does not tell you whether a roof will hold: that decision belongs to the plans and an engineer.

## How to use it

1. Measure the snow depth on the roof, down to the roofing, in a few spots and use a typical value.
2. Note each layer you can see: old settled snow, new snow, an icy crust.
3. Type each layer's type and depth. If you have weighed a sample, type your own density.
4. Type the roof's length and width from above.
5. Type the design load from your plans, if you have it, to see the share of it used.
6. Compare with the design load from your building plans or an engineer, and call one if the figure is close or you see signs of stress.

## A worked example

A roof has 12 in of settled snow (200 kg per m³) under a 3 in ice crust (917 kg per m³). The settled layer weighs 0.3048 m × 200 = 61 kg per m²; the ice layer 0.0762 m × 917 = 70 kg per m². Together 131 kg per m², which is 26.8 lb per sq ft or 1.28 kPa. On a 40 ft by 30 ft roof (1,200 sq ft in plan) that is about 32,100 lb, or 16 US tons.

If the plans give a design load of 30 lb per sq ft, the estimate is about 89% of it, which is close enough that you would want an engineer's opinion before any more snow falls.

## Checked with the tools

These numbers were run through `loadKgM2()` and `kgM2ToPsf()` in `src/lib/everyday/roof-snow-load.ts`, the same code as the tool. The chart shows how fast the four snow types add weight.

<!-- fig:types -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The same 12 in of snow weighs 5 lb per sq ft if fresh, 12.5 settled, 25 wet and 57.2 as ice." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Weight of snow on a roof by depth and type</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Weight of snow on a roof by depth and type</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Depth of snow on the roof (in)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pounds per sq ft of roof</text><path d="M58 272L139.3 269L220.7 265.7L302 262.8L383.3 259.8L464.7 256.5L546 253.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 272L139.3 264.2L220.7 256.5L302 249.1L383.3 241.3L464.7 233.5L546 225.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L139.3 256.5L220.7 241.3L302 225.8L383.3 210.6L464.7 195L546 179.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L139.3 236.9L220.7 201.3L302 166.2L383.3 130.7L464.7 95.5L546 60.4" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Fresh</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">Settled or packed</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="284.4" y="40" style="fill:var(--muted)">Wet and heavy</text><line x1="388" x2="400" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="404" y="40" style="fill:var(--muted)">Ice</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Pounds per square foot from loadKgM2() and kgM2ToPsf() in src/lib/everyday/roof-snow-load.ts, using typical densities of 80, 200, 400 and 917 kg per m³. Real snow varies a lot, so treat each line as a typical value, not a measurement of your roof.</figcaption></figure>
<!-- /fig:types -->

Twelve inches of fresh snow weighs 5 lb per sq ft, settled 12.5, wet 25 and ice 57. The lines show why a thin ice layer matters as much as a foot of powder: three inches of ice (14.3 lb per sq ft) weighs nearly three times as much as the foot of fresh snow above it.

## Where it is used

- **Homeowners** after a storm, deciding whether to call a professional.
- **Landlords and property managers** with flat roofs, garages and sheds.
- **Farms and workshops** with large low-pitched roofs.
- **Anyone shovelling**, to plan which layers to clear first (see the common mistakes).

## Common mistakes

- **Measuring on the lawn.** Wind moves snow; measure on the roof.
- **Forgetting rain.** Rain soaks into snow and adds weight fast, with no extra depth.
- **Ignoring drifts and slides.** Snow piles against walls, dormers and higher roofs, so one patch can carry several times the average.
- **Climbing up to shovel without a plan.** Working on a snowy roof is dangerous: hire a professional.
- **Treating a calculator as a verdict.** Compare with the design load from your building plans or an engineer.

## Questions people ask

**Is 30 lb per sq ft a lot?** That depends on your plans. The number is a design load for your area and roof, set by your code.

**Why do engineers use a different number from my measurement?** Design loads come from long records and include margins for drifts and rare events; yours is a snapshot.

**How can I weigh a sample?** Cut a block from the roof, weigh it, and divide by its volume to get your own density.
