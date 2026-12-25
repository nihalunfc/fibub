---
title: "How a paver patio is built: base depth, bedding sand, joints and cutting waste"
seoTitle: "Paver patio base, sand, joints and waste explained"
summary: "Why pavers sit on compacted gravel and a thin bed of sand, how joint width and laying pattern change the count, and how much extra to order for cuts."
tools: [paver-calculator, gravel-calculator, concrete-calculator, fence-calculator]
updated: 2026-12-06
sources:
  - "Paver count = area / ((paver length + joint) x (paver width + joint)), plus waste, rounded up. Area formulas (rectangle, circle, Heron's formula for a triangle) are standard geometry."
  - "Waste of 5% for straight patterns up to 15% for diagonal or curved layouts, a 4 in (100 mm) gravel base, 1 in (25 mm) bedding sand and 20% extra gravel for compaction are typical rounded planning figures chosen by fibub, in line with common installer guidance; they were not confirmed against a specific page of the Interlocking Concrete Pavement Institute (icpi.org) on 2026-12-05. Check the official source and your paver maker's instructions."
  - "Densities of 1.5 tonnes per m3 (gravel) and 1.6 (sand) are rough; suppliers sell by weight or volume and know theirs. Frost, drainage and driveway loads need deeper bases: ask a local installer."
---

A paver patio looks like a layer of bricks, but most of the work is hidden underneath. Getting the layers and the quantities right is the difference between a patio that stays flat for decades and one that sinks in its first winter. This article explains the layers, the joints and why you always buy more pavers than the area suggests, for homeowners planning a patio, path or small terrace. For bulk stone by the truckload, the [[gravel-calculator]] works out volumes for any shape; if you would rather pour a slab, see the [[concrete-calculator]]; and to finish the garden edge, the [[fence-calculator]] counts posts and panels.

## What it is

A typical foot-traffic patio has four parts, from the bottom up:

1. **Compacted subgrade:** the soil, dug out and firmed so it does not settle.
2. **Gravel base:** crushed stone with mixed sizes, often about 100 mm (4 in) for a patio, compacted in layers. It spreads the load and lets water drain. Loose gravel shrinks when compacted, so around 20% extra is ordered.
3. **Bedding sand:** a thin, even layer, about 25 mm (1 in), screeded flat. The pavers are pressed into it.
4. **Pavers and joints:** the blocks, with narrow joints filled with sand to lock them together, held in by edging.

**Counting pavers.** Each paver effectively takes up its own size plus one joint in each direction:

pavers = area ÷ ((L + j) × (W + j))

where L and W are the paver's length and width and j is the joint width. Wider joints mean slightly fewer pavers.

**Waste.** At the edges, pavers are cut, and some cut pieces are too small to use. Straight patterns waste least, about 5%. Herringbone and basket weave need more cuts, about 10%. Diagonal layouts and curves waste the most, about 15%.

**Base and sand** are volumes: area × depth. Suppliers often sell by weight, so the volume is multiplied by a rough density (about 1.5 t/m³ for gravel and 1.6 for sand). Your supplier knows the real figure for their stone.

## How to use it

1. Open the [[paver-calculator|paver and base planner]] and choose metric or feet and inches.
2. Pick the shape (rectangle, circle, triangle or L-shape) and type its sizes.
3. Enter the paver's length and width and the joint width, then choose the laying pattern. The waste percentage fills in; change it if your installer suggests another.
4. Check the gravel depth, sand depth and compaction allowance.
5. Read the paver count, base and sand in volume and weight, and edging length. Add prices if you want a cost.

## A worked example

A 4 m × 3 m patio (made up for this article) uses 200 × 100 mm pavers with 3 mm joints, laid in herringbone.

- Area: 4 × 3 = **12 m²**.
- Each paver with its joint covers 0.203 × 0.103 = **0.020909 m²** (209.1 cm²).
- Exact fill: 12 ÷ 0.020909 = **573.9** pavers.
- With 10% for herringbone cuts: 573.9 × 1.10 = 631.3, rounded up to **632 pavers**.
- Gravel base, 100 mm with 20% compaction allowance: 12 × 0.1 × 1.2 = **1.44 m³**, about **2.16 tonnes**.
- Bedding sand, 25 mm: 12 × 0.025 = **0.30 m³**, about **0.48 tonnes**.
- Edging: the perimeter, 2 × (4 + 3) = **14 m**.

Laid in a straight running bond (5% waste) the same patio needs 603 pavers. As an L-shape, 5 m × 4 m with a 2 m × 1.5 m corner left out, the area is 17 m² and herringbone needs 895 pavers; the edging is still 18 m, the same as the full rectangle.

## Checked with the tools

Every figure in the example was run through the calculator's own functions (`areaPerim` and `pavers` in `src/lib/everyday/paver-calculator.ts`) in Node. The chart repeats the count for the example patio with joints from 0 to 10 mm.

<!-- fig:joints -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With no joint the patio needs 600 pavers before waste; with 10 mm joints it needs about 519. Waste for cuts adds 5 to 15 percent on top." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pavers to buy for a 4 m × 3 m patio (200 × 100 mm pavers)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pavers to buy for a 4 m × 3 m patio (200 × 100 mm pavers)</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="206.1" y2="206.1" style="stroke:var(--line)"/><text x="52" y="210.1" text-anchor="end" style="fill:var(--muted)">550</text><line x1="58" x2="546" y1="160.2" y2="160.2" style="stroke:var(--line)"/><text x="52" y="164.2" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="114.3" y2="114.3" style="stroke:var(--line)"/><text x="52" y="118.3" text-anchor="end" style="fill:var(--muted)">650</text><line x1="58" x2="546" y1="68.4" y2="68.4" style="stroke:var(--line)"/><text x="52" y="72.4" text-anchor="end" style="fill:var(--muted)">700</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Joint width (mm)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pavers to buy</text><path d="M58 77.5L106.8 86.7L155.6 95.9L204.4 104.2L253.2 113.4L302 121.6L350.8 130.8L399.6 138.1L448.4 146.4L497.2 154.7L546 162" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 105.1L106.8 113.4L155.6 122.5L204.4 130.8L253.2 139.1L302 147.3L350.8 155.6L399.6 163.9L448.4 171.2L497.2 178.5L546 185.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 132.6L106.8 140.9L155.6 149.2L204.4 157.4L253.2 165.7L302 173L350.8 180.4L399.6 188.6L448.4 196L497.2 202.4L546 209.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 160.2L106.8 168.4L155.6 176.3L204.4 184.1L253.2 191.8L302 199.2L350.8 206.5L399.6 213.6L448.4 220.6L497.2 227.4L546 234.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">15% waste</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">10% waste</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="255.6" y="40" style="fill:var(--muted)">5% waste</text><line x1="323.2" x2="335.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 4"/><text x="339.2" y="40" style="fill:var(--muted)">No waste (exact fill)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Pavers to buy for the example patio as the joint between them widens, worked out with the calculator's own formula: area ÷ ((length + joint) × (width + joint)), plus waste, rounded up. Wider joints and straighter patterns both mean fewer pavers.</figcaption></figure>
<!-- /fig:joints -->

Joint width matters more than people expect with small pavers: going from no joint to 10 mm saves about 80 pavers on 12 m². The pattern's waste allowance moves the count by a similar amount.

## Where it is used

- **Garden patios and paths:** the most common home project.
- **Driveways:** the same layers, but a much deeper base and thicker pavers for vehicle loads.
- **Pool surrounds and terraces:** where drainage through the joints is useful.
- **Landscapers' quotes:** quick quantity takeoffs before visiting a supplier.

## Common mistakes

- **Skimping on the base.** Most sinking patios have too little compacted gravel. Frost and clay soil need more; ask a local installer.
- **Using sand as the base.** Sand is only a thin levelling bed. Thick sand moves and the pavers rock.
- **No edge restraint.** Without edging, the outer rows creep outwards and joints open.
- **Ordering the exact count.** Cuts, breakages and a few spares for later repairs all need extra. Buy from one batch so colours match.
- **Forgetting the slope.** A patio next to a house should fall gently away from the wall so rain drains off.

## Questions people ask

**Can I lay pavers straight on soil?** Not for a lasting result. Soil moves with water and frost; the gravel base is what keeps the surface flat.

**What goes in the joints?** Usually fine jointing sand, sometimes polymeric sand that hardens to keep weeds and ants out. Follow the paver maker's advice.

**Why do bags and tonnes disagree?** Bags are sold by volume and bulk stone by weight, and the density of stone varies. Ask the supplier how they measure.
