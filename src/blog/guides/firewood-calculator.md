---
title: "Cord, face cord and stere: what firewood measures really mean"
summary: "What a cord, face cord, rick and stere are, how to check a stack and a price, why oak gives more heat than pine, and how many cords a winter takes."
tools: [firewood-calculator, heating-btu-calculator, fuel-cost, unit-converter]
updated: 2026-12-08
sources:
  - "A cord is 128 cubic feet of stacked wood (4 x 4 x 8 ft), about 3.62 m3; a face cord is 4 x 8 ft and one log deep, usually 16 in. Legal definitions vary by place: check the official source."
  - "Million BTU per cord of air-dried wood (about 20% moisture) are rounded from published university extension tables (Penn State, Maine, Oregon State). Not re-opened on 2026-12-08, and tables differ by up to 10%."
  - "1 million BTU = 293.07 kWh. Yearly heat from degree days: heat loss per degree x 24 h x heating degree days (engineering estimate)."
---

Firewood is sold in units that sound alike and differ by a factor of three, so buyers often pay more than they think. This article explains the units and what heat you really get. The [[firewood-calculator]] turns a stack into cords and a quote into a price per full cord; to find your home's heat need first use [[heating-btu-calculator]], to compare costs with other fuels use [[fuel-cost]], and [[unit-converter]] handles any other units.

## What it is

A **full cord** is a neat stack 4 ft high, 4 ft deep and 8 ft long: 128 cubic feet, about 3.62 cubic metres. It contains roughly 80 cubic feet of actual wood; the rest is air between the logs. A **face cord** (also a rick or a stove cord) is 4 ft high and 8 ft long but only as deep as one log, usually 16 in, so it is 42.7 cubic feet or one third of a cord. A **stere** is one stacked cubic metre, 0.276 of a cord.

How much heat you get depends on the wood. Dense hardwoods hold more energy per cord than softwoods: about 29 million BTU for white oak against about 14 for white pine. After the stove, the room gets the cord's heat times the stove's efficiency: about 10 to 20% for an open fireplace and 60 to 80% for a modern stove. The tool divides the heat you need by that delivered heat to get cords per winter.

## How to use it

1. Type the stack length, height and log length. Read the cords and face cords.
2. Type the price and say whether it is for a cord, a face cord or a cubic metre.
3. Choose the wood and stove efficiency and read the cost per million BTU.
4. Type the heat you need from wood, or estimate it from your home's heat loss and degree days.

## A worked example

A stack 8 ft long, 4 ft high and 16 in deep is 8 x 4 x 1.333 = 42.7 cubic feet: a third of a cord, one face cord. If the seller asks 100 for it, a full cord costs 300. Red oak at 24.6 million BTU in a 65% stove delivers 16 million BTU, so 300 buys heat at 18.76 per million BTU. A winter that needs 60 million BTU takes 60 / 16 = 3.75 cords, about 1,126. The same winter in white pine would take 6.5 cords.

## Checked with the tools

The numbers were run through `src/lib/everyday/firewood-calculator.ts`: `stackFt3()` gave 42.67, `cords()` 0.333, `faceCords()` 1, `pricePerCord()` 300 and `cordsPerWinter(60, 24.6, 0.65)` 3.75. The chart asks `cordsPerWinter()` for the 60 million BTU winter for each of the eleven woods in the tool.

<!-- fig:firewood-calculator -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 640 290" role="img" aria-label="Full cords needed to deliver 60 million BTU through a 65 percent efficient stove, for eleven woods from white pine (about 6.5) to white oak (about 3.2)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cords for a 60 million BTU winter</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cords for a 60 million BTU winter</text><line x1="58" x2="626" y1="244" y2="244" style="stroke:var(--line)"/><text x="52" y="248" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="626" y1="213.7" y2="213.7" style="stroke:var(--line)"/><text x="52" y="217.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="626" y1="183.4" y2="183.4" style="stroke:var(--line)"/><text x="52" y="187.4" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="626" y1="153.1" y2="153.1" style="stroke:var(--line)"/><text x="52" y="157.1" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="626" y1="122.9" y2="122.9" style="stroke:var(--line)"/><text x="52" y="126.9" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="626" y1="92.6" y2="92.6" style="stroke:var(--line)"/><text x="52" y="96.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="626" y1="62.3" y2="62.3" style="stroke:var(--line)"/><text x="52" y="66.3" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="626" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">7</text><line x1="83.8" x2="83.8" y1="244" y2="248" style="stroke:var(--muted)"/><text x="83.8" y="261" text-anchor="middle" style="fill:var(--muted)">W pine</text><line x1="135.5" x2="135.5" y1="244" y2="248" style="stroke:var(--muted)"/><text x="135.5" y="261" text-anchor="middle" style="fill:var(--muted)">D fir</text><line x1="187.1" x2="187.1" y1="244" y2="248" style="stroke:var(--muted)"/><text x="187.1" y="261" text-anchor="middle" style="fill:var(--muted)">Cherry</text><line x1="238.7" x2="238.7" y1="244" y2="248" style="stroke:var(--muted)"/><text x="238.7" y="261" text-anchor="middle" style="fill:var(--muted)">Y birch</text><line x1="290.4" x2="290.4" y1="244" y2="248" style="stroke:var(--muted)"/><text x="290.4" y="261" text-anchor="middle" style="fill:var(--muted)">Ash</text><line x1="342" x2="342" y1="244" y2="248" style="stroke:var(--muted)"/><text x="342" y="261" text-anchor="middle" style="fill:var(--muted)">R maple</text><line x1="393.6" x2="393.6" y1="244" y2="248" style="stroke:var(--muted)"/><text x="393.6" y="261" text-anchor="middle" style="fill:var(--muted)">R oak</text><line x1="445.3" x2="445.3" y1="244" y2="248" style="stroke:var(--muted)"/><text x="445.3" y="261" text-anchor="middle" style="fill:var(--muted)">S maple</text><line x1="496.9" x2="496.9" y1="244" y2="248" style="stroke:var(--muted)"/><text x="496.9" y="261" text-anchor="middle" style="fill:var(--muted)">Beech</text><line x1="548.5" x2="548.5" y1="244" y2="248" style="stroke:var(--muted)"/><text x="548.5" y="261" text-anchor="middle" style="fill:var(--muted)">Hickory</text><line x1="600.2" x2="600.2" y1="244" y2="248" style="stroke:var(--muted)"/><text x="600.2" y="261" text-anchor="middle" style="fill:var(--muted)">W oak</text><line x1="58" x2="626" y1="244" y2="244" style="stroke:var(--muted)"/><text x="342" y="282" text-anchor="middle" style="fill:var(--ink)">Wood (lightest to densest)</text><text transform="translate(14 138) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Full cords</text><circle cx="83.8" cy="48.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="135.5" cy="100.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="187.1" cy="107" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="238.7" cy="109.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="290.4" cy="125.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="342" cy="127.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="393.6" cy="130.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="445.3" cy="134.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="496.9" cy="142.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="548.5" cy="143.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="600.2" cy="147.9" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="626" y="282" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Cords for 60 million BTU delivered through a 65% stove, from each wood's heat value in the tool. Dense hardwoods need about half the cords that white pine does. Heat values are rounded and differ by up to 10% between tables.</figcaption></figure>
<!-- /fig:firewood-calculator -->

Moisture explains most of the surprises. Fresh-cut wood can be 40 to 50% water, and the stove spends part of the heat boiling it away, so the table's figures are for wood air-dried to about 20%. Split logs, stack them off the ground with the ends open to the wind and leave them for a year or more; a cheap moisture meter reads the inside of a freshly split face. Buying seasoned wood often costs more per cord but less per unit of heat.

## Where it is used

- **Buying wood.** Comparing quotes from different sellers on the same footing.
- **Cabins and rural homes.** Planning the woodshed for a season.
- **Comparing fuels.** Putting wood, gas, oil and electricity on a price-per-heat basis.
- **Camping and stoves.** Estimating wood for long trips.

## Common mistakes

- **Comparing a face cord with a cord.** The face cord is often a third of the price for a third of the wood.
- **Buying green wood.** It wastes heat drying and clogs the chimney; season it for a year or more.
- **Loose piles.** A cord must be stacked neatly; a truck dumped load holds less than the same space of stack.
- **Ignoring stove efficiency.** An open fireplace may deliver a fifth of what a stove does.

## Questions people ask

**How long does a cord last?** A cord is often 1 to 3 months of full-time heating; your heat need decides.

**Is a "truckload" a cord?** Usually not. Ask for the stacked volume and measure it.

**Are the species figures exact?** No. Wood moisture and density vary; the numbers are good for comparing woods, not for guarantees.
