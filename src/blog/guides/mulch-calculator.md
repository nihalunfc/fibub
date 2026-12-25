---
title: "How deep should mulch be, and how far does a cubic yard go?"
seoTitle: "How deep should mulch be? Depth and coverage explained"
summary: "Why depth matters more than anything else when you order mulch, compost or topsoil, how far a cubic yard or cubic metre spreads, and how bags compare with bulk."
tools: [mulch-calculator, gravel-calculator, garden-planner, lawn-seed-calculator]
updated: 2026-12-06
sources:
  - "Volume = area x depth, with areas of rectangles (L x W), circles (pi x r squared) and triangles (base x height / 2): standard geometry, fibub's own working. Conversions: 1 yd3 = 0.764555 m3 = 27 ft3; 1 ft3 = 28.3168 L; 1 in = 2.54 cm; 1 US ton = 2,000 lb."
  - "Bulk densities used for weight (bark mulch about 0.30 t/m3, compost 0.60, topsoil 1.20, gravel 1.50, sand 1.60) are rounded typical supplier figures (roughly 500, 1,000, 2,000, 2,500 and 2,700 lb per cubic yard), in line with ranges in USDA NRCS soil bulk-density guidance (nrcs.usda.gov) and compost bulk-density figures from the US Composting Council. They vary with moisture; ask your supplier. Checked 2026-12-05."
  - "Usual depths (mulch about 5 to 8 cm / 2 to 3 in, compost dressing 2 to 5 cm, gravel paths 5 cm and more) follow common university extension advice for home gardens; plants and local conditions differ. Check the official source of your local extension service."
---

Ordering mulch is a volume problem: the area of your beds times how thick the layer will be. Most people measure the beds carefully and then guess the depth, yet depth changes the answer just as much. This article explains the sums behind the Mulch calculator, how far a cubic yard or a bag really spreads, and why the same beds can need 5 bags or 14. For stone paths and driveways, the [[gravel-calculator]] has more materials; to lay out what grows in the beds, use the [[garden-planner]]; and for the lawn next to them, the [[lawn-seed-calculator]].

## What it is

**Volume = area × depth.** Both must be in the same units, which is where most errors start: beds are measured in feet or metres, depth in inches or centimetres.

The area of each bed depends on its shape:

- **Rectangle**: length × width.
- **Circle**: π × r², where r is half the diameter. A round bed 2 m across has r = 1 m and an area of 3.14 m².
- **Triangle**: base × height ÷ 2, where the height is measured square to the base.

Add the beds, multiply by the depth, then add a margin for **settling**: fresh mulch and compost sink as they bed down and as you rake them level. The calculator's default is 5%.

**How far a cubic yard goes.** A cubic yard is 27 cubic feet. Spread 1 inch (1/12 ft) deep it covers 27 × 12 = 324 square feet; at 2 inches 162 sq ft; at 3 inches 108 sq ft. In metric, a cubic metre at 5 cm covers 20 m² and at 7.5 cm about 13.3 m².

**Bags.** A 2 cubic foot bag holds about 56.6 litres, so a cubic yard is 13.5 such bags. Bags are rounded up, because you cannot buy part of one.

**Weight** comes from density: tonnes per cubic metre. Dry bark mulch is light (about 0.30 t/m³); topsoil is four times as heavy (about 1.20). Wet material weighs more, so treat any weight as rough.

## How to use it

1. Choose **Units** (metric or imperial) and the **Material**; Custom density lets you type your supplier's figure.
2. For each bed, pick Rectangle, Circle or Triangle and type its sizes. **Add a bed** for more.
3. Type the **Depth** and the **Extra for settling** percentage.
4. Pick the **Bag size** you can buy.
5. Open **Prices** and type the price per bag and the bulk price per cubic metre if you want a cost comparison.
6. Read the volume, bags and weight, and the working line. **Copy result** or **Download CSV** to keep them.

## A worked example

A gardener in Ohio top-dresses two beds with compost: a border 12 ft by 3 ft and a corner triangle with a 6 ft base and 4 ft height. They want 3 inches, plus 10% for settling, in 2 cu ft bags at $7.50 each.

- Area: 12 × 3 = 36 sq ft, plus 6 × 4 ÷ 2 = 12 sq ft, so **48 sq ft** (4.46 m²).
- Volume: 48 × 3/12 = 12 cu ft, plus 10% = **13.2 cubic feet**. That is **0.489 cubic yards** or 0.374 m³ (374 litres).
- Bags: 374 ÷ 56.6 = 6.6, rounded up to **7 bags**, costing 7 × $7.50 = **$52.50**.
- Weight at 0.60 t/m³: **0.22 tonnes**, about 0.25 US tons or 490 lb.

If they used bark mulch 2 inches deep instead, the same beds need only **5 bags** (0.326 cubic yards), weighing about 0.08 tonnes.

## Checked with the tools

The Mulch calculator's maths lives inside its page (`src/tools/mulch-calculator/Tool.astro`), so `scripts/blog-figures/mulch-calculator-guide.mjs` copies the formula line for line, and every number above came from that copy. The chart repeats the example for depths from 1 to 6 inches: each extra inch adds 4.4 cubic feet, about 2 more bags.

Checking the page also found a fault, now fixed: the **Download CSV** button shared a class name with the Depth label, so pressing it did nothing. It now saves the CSV, and the tool's tests press it.

<!-- fig:depth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="For 48 sq ft of beds with 10% extra: 3 bags at 1 inch, 7 at 3 inches, 14 at 6 inches." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Depth drives the order</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Depth drives the order</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--line)"/><text x="52" y="208" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="150.3" y2="150.3" style="stroke:var(--line)"/><text x="52" y="154.3" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="96.5" y2="96.5" style="stroke:var(--line)"/><text x="52" y="100.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="42.8" y2="42.8" style="stroke:var(--line)"/><text x="52" y="46.8" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="204" y2="208" style="stroke:var(--muted)"/><text x="58" y="221" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="204" y2="208" style="stroke:var(--muted)"/><text x="155.6" y="221" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="204" y2="208" style="stroke:var(--muted)"/><text x="253.2" y="221" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="350.8" x2="350.8" y1="204" y2="208" style="stroke:var(--muted)"/><text x="350.8" y="221" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="448.4" x2="448.4" y1="204" y2="208" style="stroke:var(--muted)"/><text x="448.4" y="221" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="204" y2="208" style="stroke:var(--muted)"/><text x="546" y="221" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">Depth (inches)</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">2 cu ft bags (rounded up)</text><line x1="155.6" x2="155.6" y1="32" y2="204" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="159.6" y="44" text-anchor="start" style="fill:var(--muted)">usual mulch 2 to 3 in</text><circle cx="58" cy="171.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="161" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="150.3" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="139.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="128.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="118" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="107.3" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="96.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="85.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="64.3" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="53.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Bags of 2 cubic feet for the example beds (48 sq ft, 10% extra) at depths from 1 to 6 inches, worked out with the calculator's own formula. Every extra inch adds about 4.4 cubic feet.</figcaption></figure>
<!-- /fig:depth -->

## Where it is used

- **Home gardens.** Mulching beds, top-dressing with compost and filling raised beds with topsoil.
- **Landscaping quotes.** Contractors turn a site plan into cubic yards for the supplier and bags for the client.
- **Schools and community gardens.** Volunteers can order once, in the right amount, for many small beds.
- **Play areas.** Bark under swings is a volume sum too; follow the depth your local safety rules ask for.

## Common mistakes

- **Mixing units.** 3 inches is 0.25 ft, not 0.3. The calculator converts for you; on paper, convert depth first.
- **Using the diameter as the radius.** A circle 2 m across has an area of 3.14 m², not 12.57 m².
- **Piling mulch too deep.** More than about 3 inches (8 cm), or mulch heaped against stems and trunks, can harm plants. Follow your local extension service's advice.
- **Ignoring what is already there.** If last year's mulch is still 1 inch deep, order for the difference.
- **Comparing bag and bulk prices by eye.** Bulk usually wins above about a cubic yard, but delivery fees can change that. Type both prices.

## Questions people ask

**How many bags are in a cubic yard?** 13.5 bags of 2 cubic feet, or about 19 bags of 40 litres.

**Should compost go as deep as mulch?** Usually not. A compost dressing of about 2 to 5 cm is common, while mulch is often 5 to 8 cm.

**Does the material change the volume I need?** No, only the weight. Depth and area set the volume.
