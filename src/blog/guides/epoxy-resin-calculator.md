---
title: "Why epoxy resin runs out: volume, waste and the A to B mix ratio explained"
seoTitle: "Epoxy resin volume, waste and mix ratio explained"
summary: "How resin volume comes from length, width and depth, why you need extra, and how a volume ratio differs from a weight ratio, with a checked example."
tools: [epoxy-resin-calculator, unit-converter, candle-making-calculator, fabric-calculator]
updated: 2026-12-08
sources:
  - "Volume = length x width x depth (a cylinder for round pieces) in standard geometry; 1 ml = 1 cm3; 1 US fl oz = 29.5735 ml; 1 oz = 28.3495 g. No outside rates."
  - "Mix ratios, densities, the deepest allowed pour and cure times are the resin maker's and differ by product. The densities (1.1 and 1.0 g per ml) and the 6 mm pour depth used here are examples only, not re-checked against any one maker. Check the official source (the data sheet)."
---

Most people who pour epoxy run short at least once. The resin is mixed in two parts, it starts to cure as soon as it is stirred, and you cannot add "a little more" ten minutes later without leaving a line. This guide explains the arithmetic behind a good estimate: how big the pour is, how much extra to allow, and how to split the total into part A and part B. If you also work with other units, the [[unit-converter]] helps, the [[candle-making-calculator]] uses the same idea for wax, and the [[fabric-calculator]] does the matching job for cloth.

## What it is

Every resin job is a volume problem. A flat pour is a box: **volume = length x width x depth**. A round coaster is a cylinder: **volume = pi x (diameter / 2)^2 x depth**. A mould already has a stated volume, which you can type in directly. One cubic centimetre is exactly one millilitre, so a piece 10 cm x 10 cm x 1 cm needs 100 ml.

Two practical things sit on top of the geometry.

**Waste.** Resin clings to the cup, the stir stick and the corners of a mould. A cushion of about 10% is a common starting point, and you can raise it for sticky or tricky shapes.

**The ratio.** The label gives a mix ratio such as 1:1 or 2:1. Check whether it is by **volume** or by **weight**. By volume you pour two measured amounts. By weight you weigh two amounts on a scale. They are only the same if both parts weigh the same per millilitre. If part A weighs 1.1 g per ml and part B 1.0 g per ml, a 1:1 volume mix is 1.1 : 1 by weight. Mixing a weight ratio by volume, or the other way round, gives a wrong ratio, and a wrong ratio is the usual reason for tacky, soft or cloudy resin.

## How to use it

1. Choose the shape on the epoxy tool: rectangle, round, river table channel or a mould volume.
2. Type the sizes in the unit you measured, and the depth you want.
3. Set how many pieces you are pouring and the extra for waste.
4. Type the ratio from the label and say whether it is by volume or weight.
5. Open the options to enter the densities and the deepest pour your resin allows, then read how much of A and B to measure.

## A worked example

A table top is 120 cm long, 60 cm wide and 0.5 cm deep: 120 x 60 x 0.5 = 3,600 cm3 = 3,600 ml. With 10% extra, mix 3,960 ml. At 1:1 by volume that is 1,980 ml of A and 1,980 ml of B. Using example densities of 1.1 and 1.0 g per ml, those weigh 2,178 g and 1,980 g, so you would need a scale that reads up to a few kilograms.

Now four round coasters, each 10 cm across and 0.6 cm deep. One holds 3.1416 x 5^2 x 0.6 = 47.1 ml, four hold 188.5 ml, and with 10% extra the total is 207.3 ml. At 2:1 by volume that is 138.2 ml of A and 69.1 ml of B.

## Checked with the tools

The chart below was drawn by a script that calls the same functions as the tool (`pieceMl` and `mix` in `src/lib/everyday/epoxy-resin-calculator.ts`). It shows how the resin to mix, with 10% extra, grows with depth for two table tops. The lines are straight because volume is proportional to depth: doubling the depth doubles the resin. The tool's tests recompute the two worked examples above and check that a 100:50 weight ratio comes out as twice as much A as B by weight.

<!-- fig:depth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Resin needed rises in a straight line with depth: for the 120 x 60 cm top it is 3.96 litres at 5 mm and 15.84 litres at 20 mm; for the 60 x 60 cm top 1.98 and 7.92 litres." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Resin to mix (with 10 % extra) by depth</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Resin to mix (with 10 % extra) by depth</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="192.6" y2="192.6" style="stroke:var(--line)"/><text x="52" y="196.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="133.2" y2="133.2" style="stroke:var(--line)"/><text x="52" y="137.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="73.8" y2="73.8" style="stroke:var(--line)"/><text x="52" y="77.8" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Depth of resin (mm)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Resin to mix (litres)</text><path d="M58 252L82.4 242.6L106.8 233.2L131.2 223.8L155.6 214.4L180 204.9L204.4 195.5L228.8 186.1L253.2 176.7L277.6 167.3L302 157.9L326.4 148.5L350.8 139.1L375.2 129.7L399.6 120.2L424 110.8L448.4 101.4L472.8 92L497.2 82.6L521.6 73.2L546 63.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L82.4 247.3L106.8 242.6L131.2 237.9L155.6 233.2L180 228.5L204.4 223.8L228.8 219.1L253.2 214.4L277.6 209.7L302 204.9L326.4 200.2L350.8 195.5L375.2 190.8L399.6 186.1L424 181.4L448.4 176.7L472.8 172L497.2 167.3L521.6 162.6L546 157.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">120 x 60 cm top</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="208" y="40" style="fill:var(--muted)">60 x 60 cm top</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Litres of mixed resin (10 % extra included) for two rectangular tops as the pour gets deeper, from mix() and pieceMl() in the epoxy tool. Both lines are straight: twice as deep needs twice the resin.</figcaption></figure>
<!-- /fig:depth -->

## Where it is used

- **Table tops and river tables:** the channel length times its average width times the depth, with a deeper pour done in layers if the maker limits one pour.
- **Jewellery and coasters:** small volumes where a few millilitres of error shows, so weighing is more accurate than cups.
- **Mould casting:** a mould's volume can be found by filling it with water and measuring the water.
- **Sealing and flood coats:** a thin coat is a large area times a small depth, so even 1 mm adds up.

## Common mistakes

- **Mixing by the wrong kind of ratio.** Read the label: volume or weight. Use the weight mode when it says weight.
- **Forgetting waste.** Add the extra, or mix a second small batch ready to go.
- **Pouring too deep in one go.** Deep pours of thin-pour resin can overheat. Use the maker's deepest allowed pour and split the job.
- **Measuring in the wrong unit.** Mixing up millimetres and centimetres makes a tenfold error, which is why the tool asks for the unit.
- **Ignoring temperature.** Cold resin is thick and cures slowly. Check the data sheet for its range.

## Questions people ask

**Why do my resin estimates differ from a stranger's?** Their depth, waste and ratio may differ. Check each input rather than the answer.

**Can I find a mould's volume from water?** Yes, fill it with water, pour the water into a measuring jug and use that volume. Remember that 1 ml of water is 1 cm3.

**Is a heavier resin more expensive per pour?** It can be, because you buy by weight or volume, so check which your supplier uses and compare with the same unit.
