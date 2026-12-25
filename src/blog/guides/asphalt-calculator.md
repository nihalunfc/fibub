---
title: "How much does a driveway of asphalt weigh? Density, thickness and compaction"
seoTitle: "How much asphalt a driveway needs: weight and compaction"
summary: "Why asphalt is bought by the ton, how density and thickness set the weight, and why you order about 10% more than the compacted maths says."
tools: [asphalt-calculator, gravel-calculator, concrete-calculator, paver-calculator]
updated: 2026-12-08
sources:
  - "Weight = area x thickness x density. Compacted hot-mix asphalt is commonly taken as about 145 lb/ft3 (about 2.3 t/m3, 2,323 kg/m3); this is a typical figure NOT re-opened on 2026-12-08: your supplier's mix design sets the real density, so check the official source."
  - "The 10% extra for compaction and waste, and about 1.25x loose thickness for hot mix, are common rules of thumb chosen by fibub and editable. Prices are editable examples, not quotes."
  - "1 US ton = 2,000 lb = 0.9072 tonne; 1 ft = 0.3048 m; 1 in = 2.54 cm; standard definitions."
---

Asphalt is sold by weight, not by the cubic yard, which surprises people who are used to buying gravel or concrete by volume. This guide explains where the tonnage for a driveway comes from, why thickness matters so much, and how a compaction allowance works. It helps homeowners comparing quotes and anyone checking a contractor's number. For the stone base under it, see [[gravel-calculator]]; for a rigid alternative, [[concrete-calculator]], and for loose surfaces and paths, [[paver-calculator]].

## What it is

Hot-mix asphalt is stone and sand bound with bitumen. Once rolled and compacted it weighs about **145 pounds per cubic foot**, or roughly 2.3 tonnes per cubic metre. The mix design and local suppliers change that figure a little, so treat it as a typical value and ask your supplier.

The weight is simple: **area × thickness × density**. Thickness is the compacted depth after rolling. Hot mix is laid thicker than the finished depth, about 1.25 times, and squeezed down by the roller. Because real jobs have uneven bases, edges and waste, most people order around 10% more than the exact figure.

One US ton is 2,000 pounds; a tonne is 1,000 kg, about 1.1 US tons. Quotes may use either, so check which.

## How to use it

1. Measure the length and width of the drive, splitting odd shapes into rectangles.
2. Type the compacted thickness: often 2 to 3 inches for a home driveway.
3. Leave the 10% extra, or change it, and type the supplier's price per ton.
4. Open More options to change density or truck size.
5. Read the tons, tonnes, cost and number of truck loads.

## A worked example

A driveway 60 ft long and 24 ft wide is 1,440 sq ft. At 3 inches compacted the volume is 1,440 × 3 ÷ 12 = 360 cubic feet. At 145 lb/ft³ that weighs 52,200 lb, or 26.1 US tons. Adding 10% gives 28.7 tons, which is 26.0 tonnes. You would lay about 3.75 inches loose so it rolls down to 3. At 2 inches the same drive needs only 17.4 tons before extras, so a thin mat saves a lot, but a thicker mat lasts longer under vehicles.

## Checked with the tools

The numbers above come from `tons()` and `looseThickness()` in `src/lib/everyday/asphalt-calculator.ts`: 360 cubic feet, 26.1 tons, 2.61 tons extra, 28.71 total, 26.05 tonnes and 3.75 inches loose.

The chart shows how tonnage for this driveway grows with thickness, with and without the 10% allowance.

<!-- fig:thickness -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Tons rise in a straight line with thickness. At 3 inches the drive needs 26.1 tons exactly, or 28.7 tons with 10% extra." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Asphalt for a 1,440 sq ft driveway</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Asphalt for a 1,440 sq ft driveway</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">3.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Compacted thickness (in)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Asphalt (US tons)</text><path d="M58 223.7L139.3 199.6L220.7 175.4L302 151.3L383.3 127.1L464.7 103L546 78.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 218.9L139.3 192.3L220.7 165.8L302 139.2L383.3 112.7L464.7 86.1L546 59.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Exact weight</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">With 10% extra</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>US tons for a 1,440 sq ft driveway at 145 lb/ft3 from tons() in src/lib/everyday/asphalt-calculator.ts. The dashed line is the exact weight; the solid line adds the 10% allowance.</figcaption></figure>
<!-- /fig:thickness -->

## Where it is used

- **Driveways and car parks**: pricing a resurface or a new mat.
- **Patching and trenches**: small jobs where a truck load is too much.
- **Paths and courts**: thinner layers, same maths.
- **Comparing quotes**: checking a contractor's tonnage against area and thickness.

## Thickness, base and lifespan

Thickness is a trade-off between cost and strength. A residential driveway that only sees cars is often laid in 2 to 3 inches over a well-compacted stone base, while a lot used by delivery trucks may need two layers, a binder course and a surface course, each with its own tonnage. Because the weight rises in a straight line with thickness, going from 2 to 3 inches adds exactly half again to the order. The base below does most of the structural work: a thin mat on a soft base cracks however carefully the asphalt is measured. Cold weather matters too, since hot mix has to be rolled before it cools, which is why contractors like full truck loads delivered one after another. If your drive is an odd shape, split it into rectangles and triangles, add their areas, and type the total as one length and width with the same area. Always ask the supplier for the mix density and a weigh ticket for each load.

## Common mistakes

- **Mixing up tons and tonnes.** The difference is about 10%.
- **Measuring thickness loose.** Use the finished compacted depth.
- **Ignoring the base.** Asphalt needs a compacted stone base; it is not included here.
- **Forgetting curves and aprons.** Add them as extra rectangles.
- **Ordering the exact figure.** Short loads cost more than a little spare.

## Questions people ask

**Can I use a lower density?** Only if your supplier says so: it changes the weight directly.

**Why does the truck count matter?** A part-load can still be charged as a full trip.

**Is the price real?** No, it is an editable example: use your quote.
