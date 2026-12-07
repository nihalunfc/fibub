---
title: "How much extra flooring to buy: waste allowance, boxes and carpet roll widths explained"
seoTitle: "How much extra flooring to buy, explained"
summary: "Why you buy more flooring than the floor area, how waste allowance and whole boxes add up, and why carpet roll width can matter more than room size."
tools: [flooring-calculator, tile-calculator, paint-calculator, wallpaper-calculator]
updated: 2026-12-07
sources:
  - "Area is length x width for each rectangle; an L-shape is two rectangles added together. This is plain geometry."
  - "Waste allowances (5 to 10% for straight lay, 15% or more for diagonal or herringbone, extra for small or awkward rooms) are common retailer and manufacturer guidance, rounded by fibub; defaults are 10% for planks and 5% for carpet. Always follow your flooring maker's instructions and check the official source for your product."
  - "Underlay is sold in rolls, commonly 100 sq ft (about 9.3 m²); box coverage and roll width are printed on the packaging and are yours to type. 1 m = 3.28084 ft; 1 m² = 10.7639 sq ft."
---

Measuring a floor is the easy part. The hard part is knowing how much to buy, because flooring is never sold in exactly the area you need. Planks come in boxes, carpet comes off a roll of fixed width, and every room needs cuts. This guide explains where the extra comes from, how to measure an L-shaped room, and why two carpets with the same price per square metre can cost very different amounts for the same room. The flooring calculator turns your room sizes into boxes, carpet length, underlay and cost. If the room is getting tiles instead, use [[tile-calculator]]; and for the walls once the floor is done, [[paint-calculator]] or [[wallpaper-calculator]].

## What it is

**Floor area** is length × width for each rectangle. A room that is not a rectangle, such as an L-shape, is split into rectangles and the areas added.

**Waste allowance** is extra material for the offcuts at the ends of rows, boards with chips, and the pieces that do not fit around door frames. It is a percentage added to the area: area to buy = floor area × (1 + waste ÷ 100). Straight-laid planks commonly use about 10%; diagonal and herringbone patterns need more; carpet less.

**Boxes** are the second step up. Each box covers a fixed area printed on the pack, and you cannot buy part of one, so boxes = area to buy ÷ coverage per box, rounded **up**.

**Carpet** is cut from a roll, often 12 ft (3.66 m) or 15 ft (4.57 m) wide. A room is covered by whole strips, so what matters is how many strips each rectangle needs and how long they are. The tool tries running the strips both ways and picks the shorter total. Order length = total strip length × (1 + waste ÷ 100), and the carpet bought is that length × roll width.

## How to use it

1. Choose feet or metres and the flooring type. The waste allowance fills in (10% for planks, 5% for carpet); change it for a diagonal or awkward layout.
2. For laminate, hardwood or vinyl plank, type the coverage on one box. For carpet, type the roll width.
3. Type each room's length and width. Press "Add a part" for the second rectangle of an L-shape, or "Add a room" for another room.
4. Tick "Add underlay" if your floor needs it.
5. Type prices to see the cost, then copy the result or download the CSV as a shopping list.

## A worked example

An L-shaped living room, in metres: the main part is 5.0 × 4.0 m, and a nook off one side is 2.0 × 1.5 m.

- Area: 20 + 3 = **23 m²**.
- Vinyl plank with 10% waste: 23 × 1.10 = **25.3 m²**.
- Boxes of 2.2 m² each: 25.3 ÷ 2.2 = 11.5, so **12 boxes**, covering 26.4 m², with 1.1 m² spare.
- At 25 per m², you pay for the 26.4 m² you buy: **660**.
- Underlay: 25.3 m² is **3 rolls** of about 9.29 m² (100 sq ft).

Now carpet, 5% waste. With a **4 m roll**, the main part is one 5 m strip and the nook one 1.5 m strip (run across its 2 m width): 6.5 m, plus 5% = **6.825 m**, which is **27.3 m²** of carpet for 23 m² of floor.

With a **3.66 m roll** the main part's 4 m width needs two strips, so the best run is two 4 m strips across it (8 m), plus the 1.5 m nook: 9.5 m, plus 5% = **9.975 m**, or **36.5 m²**. The narrower roll means buying a third more carpet for the same room.

## Checked with the tools

Every figure was run through the tool's own code (`src/lib/everyday/flooring.ts`) with Node: `totalArea()` gave 23; `boxesFor(23, 10, 2.2)` gave 12; the carpet run was 6.5 m on a 4 m roll (cuts 5 and 1.5) and 9.5 m on a 3.66 m roll (cuts 8 and 1.5), giving 27.3 m² and 36.51 m² once the 5% waste was added. The underlay roll count, ⌈25.3 ÷ 9.29⌉ = 3, follows the tool's own rule.

The chart moves only the roll width, from 2 to 5 m, for the same room and 5% waste, using the same functions and the page's own "run times roll width" rule for the area bought.

<!-- fig:roll -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="For a 5 x 4 m room with a 2 x 1.5 m nook, a 4 m roll means buying 27.3 m² of carpet, a 3.66 m roll 36.5 m² and a 4.57 m roll 31.2 m²." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Carpet to buy for the same 23 m² L-shaped room</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Carpet to buy for the same 23 m² L-shaped room</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="177.6" y2="177.6" style="stroke:var(--line)"/><text x="52" y="181.6" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="141.2" y2="141.2" style="stroke:var(--line)"/><text x="52" y="145.2" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="104.8" y2="104.8" style="stroke:var(--line)"/><text x="52" y="108.8" text-anchor="end" style="fill:var(--muted)">35</text><line x1="58" x2="546" y1="68.4" y2="68.4" style="stroke:var(--line)"/><text x="52" y="72.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">45</text><line x1="58" x2="58" y1="214" y2="218" style="stroke:var(--muted)"/><text x="58" y="231" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="139.3" x2="139.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="139.3" y="231" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="220.7" x2="220.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="220.7" y="231" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="302" x2="302" y1="214" y2="218" style="stroke:var(--muted)"/><text x="302" y="231" text-anchor="middle" style="fill:var(--muted)">3.5</text><line x1="383.3" x2="383.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="383.3" y="231" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="464.7" x2="464.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="464.7" y="231" text-anchor="middle" style="fill:var(--muted)">4.5</text><line x1="546" x2="546" y1="214" y2="218" style="stroke:var(--muted)"/><text x="546" y="231" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Roll width (m)</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Carpet bought (m²)</text><line x1="58" x2="546" y1="192.2" y2="192.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="187.2" text-anchor="end" style="fill:var(--muted)">floor area 23 m²</text><line x1="328" x2="328" y1="32" y2="214" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="332" y="44" text-anchor="start" style="fill:var(--muted)">12 ft</text><line x1="383.3" x2="383.3" y1="32" y2="214" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="387.3" y="44" text-anchor="start" style="fill:var(--muted)">4 m</text><line x1="476.1" x2="476.1" y1="32" y2="214" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="480.1" y="44" text-anchor="start" style="fill:var(--muted)">15 ft</text><path d="M58 183.8L62.1 181.6L66.1 179.4L70.2 177.2L74.3 175L78.3 172.8L82.4 170.6L86.5 168.4L90.5 166.2L94.6 164L98.7 161.8L102.7 159.6L106.8 157.4L110.9 155.3L114.9 153L119 150.8L123.1 148.6L127.1 146.4L131.2 144.3L135.3 142L139.3 178L143.4 176.2L147.5 174.4L151.5 172.6L155.6 170.8L159.7 169L163.7 167.2L167.8 165.4L171.9 163.5L175.9 161.7L180 159.9L184.1 158.1L188.1 156.3L192.2 154.4L196.3 152.6L200.3 150.8L204.4 149L208.5 147.2L212.5 145.3L216.6 143.5L220.7 141.8L224.7 140L228.8 138.1L232.9 136.3L236.9 134.5L241 132.7L245.1 130.9L249.1 129L253.2 127.2L257.3 125.4L261.3 123.6L265.4 121.8L269.5 119.9L273.5 118.1L277.6 116.3L281.7 114.5L285.7 112.7L289.8 110.9L293.9 109.1L297.9 107.3L302 105.5L306.1 103.6L310.1 101.8L314.2 100L318.3 98.2L322.3 96.4L326.4 94.5L330.5 92.7L334.5 90.9L338.6 89.1L342.7 87.3L346.7 85.4L350.8 83.7L354.9 81.9L358.9 80L363 78.2L367.1 76.4L371.1 74.6L375.2 72.8L379.3 70.9L383.3 160.9L387.4 159.6L391.5 158.4L395.5 157.1L399.6 155.9L403.7 154.7L407.7 153.4L411.8 152.2L415.9 150.9L419.9 149.6L424 148.4L428.1 147.2L432.1 145.9L436.2 144.7L440.3 143.5L444.3 142.2L448.4 141L452.5 139.7L456.5 138.5L460.6 137.3L464.7 136L468.7 134.8L472.8 133.6L476.9 132.3L480.9 131.1L485 129.8L489.1 128.5L493.1 127.3L497.2 126.1L501.3 124.8L505.3 123.6L509.4 122.3L513.5 121.1L517.5 119.9L521.6 118.6L525.7 117.4L529.7 116.2L533.8 114.9L537.9 113.7L541.9 112.4L546 149.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Carpet bought (roll length from carpetLength() times roll width, plus 5% waste) for the worked-example room at every roll width from 2 to 5 m. The saw-tooth comes from strips: a slightly narrower roll can force one more strip.</figcaption></figure>
<!-- /fig:roll -->

## Where it is used

- **DIY renovation.** Getting one order right, so the boards all come from the same batch and match.
- **Contractors' quotes.** Checking that a quote's material line is in the right range for the rooms.
- **Landlords and property managers.** Pricing a floor replacement between tenants.
- **Shop staff.** Turning a customer's room sketch into a box count at the counter.
- **Comparing products.** Seeing how roll width or box size changes what you pay, not just the price per square metre.

## Common mistakes

- **Buying the exact floor area.** Without waste you run short on the last row, and a later box may not match.
- **Rounding boxes down.** Always round up; a part box is a whole box at the till.
- **Measuring the narrowest point.** Measure each side at its widest, wall to wall, and into door recesses.
- **Ignoring roll width.** For carpet, the roll width can change the order by a third, as the example shows.
- **Using the plank waste for herringbone.** Patterned layouts need a bigger allowance; follow the maker's guidance.

## Questions people ask

**Should I keep the spare box?** Yes. It is the easiest way to repair a damaged board years later with an exact match.

**Do I need flooring under kitchen units?** Usually not for floating floors. Check the maker's instructions.

**Why does the price use more than my floor area?** You pay for every box or metre of carpet you take home, including the waste and spare.
