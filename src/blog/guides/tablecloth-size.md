---
title: "How much should a tablecloth hang over the edge?"
seoTitle: "How far a tablecloth should hang over the edge"
summary: "The drop rule behind every tablecloth size, how everyday, formal and floor-length drops differ, and why shop sizes leave a different drop at the sides and ends."
tools: [tablecloth-size, fabric-calculator, party-food-calculator, seating-chart-maker]
updated: 2026-12-08
sources:
  - "Cloth size = table + 2 x drop (standard arithmetic). Shop sizes (52 x 70 to 90 x 156 oblong, 52 to 90 square, 60 to 132 round, in inches) are common North American retail sizes compiled by fibub, not a standard, and were not re-opened on 2026-12-08."
  - "Drops of 8 in (20 cm) everyday and 12 in (30 cm) formal, 24 in (61 cm) of table edge per guest and a runner a third of the table wide are party-planning rules of thumb, not official figures."
---

A tablecloth that stops a hand's width below the edge looks right; one that barely covers the top, or pools on the floor, looks wrong. The difference is one number, the drop. This guide explains how the drop sets the cloth size and why a shop cloth rarely hangs the same on all four sides. The [[tablecloth-size]] tool works it out for any table; to make your own cloth, the [[fabric-calculator]] handles other sewing jobs, and for the meal itself the [[party-food-calculator]] and [[seating-chart-maker]] cover food and places.

## What it is

The drop is how far the cloth hangs down past the table edge. Because it hangs on both sides, it counts twice in each direction:

- cloth width = table width + 2 × drop
- cloth length = table length + 2 × drop
- round cloth diameter = table diameter + 2 × drop

Three drops cover most uses. An everyday drop of about 8 in (20 cm) clears laps when people sit. A formal drop of about 12 in (30 cm) looks fuller at dinners and weddings. A floor-length drop equals the table height, usually 29 to 30 in (74 to 76 cm), and suits buffets, displays and stalls where nobody sits.

Shops do not sell every size. They sell steps, such as 60 × 84, 60 × 102 and 60 × 120 in for oblong tables and 70, 90 and 108 in for round ones. So you pick the smallest step that covers the size you need, and accept a little more drop. On an oblong table the extra is often uneven: the sides and the ends each get whatever the step leaves.

## How to use it

1. Choose inches or centimetres and the shape of the table.
2. Measure the top: width and length, or the diameter for a round table.
3. Choose everyday, formal, floor-length, or type your own drop.
4. Read the cloth size you need and the nearest shop size, with the real drop it gives on the sides and ends.
5. If you are sewing, open the sewing section for fabric length, panels and napkins.

## A worked example

A round café table 48 in across, with an everyday 8 in drop, needs a 48 + 16 = 64 in cloth. The smallest common round cloth that covers it is 70 in, which hangs 11 in all round; a 60 in cloth would hang only 6 in. The table seats about 6, since its edge is π × 48 ≈ 151 in, and 151 ÷ 24 ≈ 6.

A metric dining table of 90 × 180 cm with a formal 30 cm drop needs 150 × 240 cm. The nearest common size, 60 × 102 in (152 × 259 cm), hangs about 31 cm at the sides and 40 cm at the ends. If you sew it from 150 cm wide fabric, the hems push the cut past the fabric width, so it takes two panels joined side by side.

## Checked with the tools

The numbers above were run through the tool's code, `src/lib/everyday/tablecloth-size.ts`, in Node. `need()` gave 64 in round and, for the metric table, 150 × 240 cm; `nearestStd()` picked 70 in round (11 in drop) and 60 × 102 in (31.2 cm and 39.5 cm drops); `seats()` gave 6 for the 48 in round table.

The chart follows a 30 in wide table with an 8 in drop as it grows from 48 to 120 in long. The straight line is the cloth length you need; the steps are the length of the shop cloth `nearestStd()` picks. Where the steps sit high above the line, the ends hang much further than the sides.

<!-- fig:steps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The cloth needed grows in a straight line, table length plus 16 in. The shop cloth picked jumps in steps: 70, 84, 102, 120 and 144 in, so each end hangs 0 to 11 in further than the 8 in asked for." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cloth length for a 30 in wide table, 8 in drop</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cloth length for a 30 in wide table, 8 in drop</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">140</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">160</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="274.9" x2="274.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="274.9" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="410.4" x2="410.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="410.4" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Table length (in)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cloth length (in)</text><path d="M58 263.1L71.6 258.7L85.1 254.2L98.7 249.8L112.2 245.4L125.8 240.9L139.3 236.5L152.9 232L166.4 227.6L180 223.2L193.6 218.7L207.1 214.3L220.7 209.8L234.2 205.4L247.8 201L261.3 196.5L274.9 192.1L288.4 187.6L302 183.2L315.6 178.8L329.1 174.3L342.7 169.9L356.2 165.4L369.8 161L383.3 156.6L396.9 152.1L410.4 147.7L424 143.2L437.6 138.8L451.1 134.4L464.7 129.9L478.2 125.5L491.8 121L505.3 116.6L518.9 112.2L532.4 107.7L546 103.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 249.8L58 249.8L71.6 249.8L71.6 249.8L85.1 249.8L85.1 249.8L98.7 249.8L98.7 218.7L112.2 218.7L112.2 218.7L125.8 218.7L125.8 218.7L139.3 218.7L139.3 218.7L152.9 218.7L152.9 218.7L166.4 218.7L166.4 218.7L180 218.7L180 218.7L193.6 218.7L193.6 178.8L207.1 178.8L207.1 178.8L220.7 178.8L220.7 178.8L234.2 178.8L234.2 178.8L247.8 178.8L247.8 178.8L261.3 178.8L261.3 178.8L274.9 178.8L274.9 178.8L288.4 178.8L288.4 178.8L302 178.8L302 178.8L315.6 178.8L315.6 138.8L329.1 138.8L329.1 138.8L342.7 138.8L342.7 138.8L356.2 138.8L356.2 138.8L369.8 138.8L369.8 138.8L383.3 138.8L383.3 138.8L396.9 138.8L396.9 138.8L410.4 138.8L410.4 138.8L424 138.8L424 138.8L437.6 138.8L437.6 85.5L451.1 85.5L451.1 85.5L464.7 85.5L464.7 85.5L478.2 85.5L478.2 85.5L491.8 85.5L491.8 85.5L505.3 85.5L505.3 85.5L518.9 85.5L518.9 85.5L532.4 85.5L532.4 85.5L546 85.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Needed</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="143.2" y="40" style="fill:var(--muted)">Shop size</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>need() and nearestStd() from src/lib/everyday/tablecloth-size.ts for a 30 in wide table, 48 to 120 in long, with an 8 in drop. The shop sizes are common retail sizes, not a standard.</figcaption></figure>
<!-- /fig:steps -->

## Where it is used

- **Parties and weddings**: hire companies quote by cloth size, so knowing the size and the drop saves a wrong order.
- **Market stalls and trade shows**: floor-length cloths hide stock under the table.
- **Restaurants and cafés**: a consistent drop on every table looks tidy.
- **Sewing**: the cut size, panel count and napkin layout make a shopping list for the fabric shop.

## Common mistakes

- **Measuring the cloth you own, not the table.** Measure the top itself, edge to edge.
- **Forgetting the drop counts twice.** An 8 in drop adds 16 in to each direction.
- **Floor-length that pools.** Too big a cloth drags on the floor and gets stepped on; use the table height as the drop.
- **Seams across the top.** When panels are joined, put a full panel in the middle and the seams near the edges.

## Questions people ask

**What drop do restaurants use?** Many use 8 to 12 in, enough to look finished without touching knees.

**Can I put a rectangular cloth on an oval table?** Yes. Oval tables use oblong cloths; the corners just hang lower.

**How wide should a runner be?** About a third of the table width, and long enough to hang past each end, often by 6 to 12 in.
