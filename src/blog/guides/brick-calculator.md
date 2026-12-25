---
title: "Bricks per square metre and mortar per wall: the sums builders use"
seoTitle: "Bricks per square metre and mortar explained"
summary: "Why a square metre takes about 59 UK, 73 US or 50 Indian bricks, how the joint changes it, how much of a wall is mortar, and how that becomes cement and sand."
tools: [brick-calculator, concrete-calculator, insulation-calculator, tile-calculator]
updated: 2026-12-06
sources:
  - "Brick sizes: UK standard 215 x 102.5 x 65 mm (BS 3921 work size, widely published); Indian modular 190 x 90 x 90 mm (IS 1077 modular size, 200 x 100 x 100 mm with joints); US modular about 7-5/8 x 3-5/8 x 2-1/4 in (ASTM C216 / Brick Industry Association nominal 8 x 4 x 2-2/3 in with 3/8 in joints); concrete block 8 x 8 x 16 in nominal, 7-5/8 x 7-5/8 x 15-5/8 in actual (ASTM C90). fibub did not open the standards themselves on 2026-12-05 (they are sold), so sizes are as widely published: check your supplier's sizes."
  - "Bricks = wall area / ((length + joint) x (height + joint)), times skins, plus waste. Mortar = wall volume - brick volume. Dry cement and sand = 1.27 x wet mortar, cement 1,440 kg/m3, sand 1,600 kg/m3 and 50 kg bags are common rounded rules of thumb used by fibub, not a standard. Check the official source and local building rules."
---

Ask three builders how many bricks go in a square metre and you may hear 50, 60 and 75, and all can be right. This article explains the sums behind a brick order: the face each brick covers, why the joint counts, how much of a wall is mortar, and how that becomes bags of cement and sand. It is for anyone planning a garden or boundary wall, and for building students. Pour the footing first with the [[concrete-calculator]]; for a cavity wall, size the fill with the [[insulation-calculator]]; and if the finished wall will be tiled, count the tiles with the [[tile-calculator]]. A wall that carries a roof or floor needs a structural engineer, and local building rules always come first.

## What it is

**Each brick claims its own patch of wall.** Seen from the front, a brick plus one joint along its end and one along its bottom forms a rectangle:

> face per brick = (brick length + joint) × (brick height + joint)

Dividing the wall area by that face gives the number of bricks in one skin. A UK brick (215 × 65 mm) with a 10 mm joint takes 225 × 75 mm = 0.016875 m², so a square metre holds 1 ÷ 0.016875 = 59.3 bricks. An Indian modular brick (190 × 90 mm) takes exactly 200 × 100 mm, so 50 per square metre. A US modular brick holds about 73.

**Skins.** A wall one brick thick is a single skin (a half-brick wall in UK terms). A double skin is two rows side by side, tied together by the bond pattern, with a mortar joint between them. It takes twice the bricks and is two bricks plus one joint thick: 90 + 10 + 90 = 190 mm for Indian modular bricks.

**Mortar fills the rest.** Wall volume (area × thickness) minus the bricks' own volume is the wet mortar in the joints.

**From wet mortar to bags.** Dry materials shrink when water is added, so builders take about 1.27 times the wet volume. That dry volume is split by the mix (1 part cement to 6 of sand is 1/7 cement), then turned into kilograms at about 1,440 kg/m³ for cement and 1,600 kg/m³ for sand. These are rounded rules of thumb, not a standard.

**Waste.** 5% covers breakage on a plain wall; 10% suits one with many corners.

## How to use it

1. Choose **Units**, metric or US feet, and type the wall's length and height.
2. Type how many **Doors** and **Windows** there are and their sizes, so their area is taken off.
3. Pick the **Brick or block**. Its **Length**, **Width** and **Height** fill in, and you can change them to match your supplier.
4. Set the **Mortar joint (mm)** and the **Wall thickness**: single or double skin.
5. Set **Waste (%)** and the **Mortar mix (cement : sand)**.
6. Read the brick count, the mortar and the cement and sand, and open the working line to see each step. **Copy result** keeps it for the shop.

## A worked example

A boundary wall in India is **8 m long and 1.5 m high**, with a **1.2 m wide gate gap** through its full height. It is built in Indian modular bricks, two skins thick, with 10 mm joints, a 1 : 6 mix and 5% waste.

- **Area:** 8 × 1.5 − 1.2 × 1.5 = 12 − 1.8 = **10.2 m²**.
- **Face per brick:** 0.200 × 0.100 = 0.02 m², so 10.2 ÷ 0.02 = 510 bricks per skin, **1,020** for two skins.
- **With 5% waste:** 1,020 × 1.05 = **1,071 bricks** to order.
- **Wall volume:** 10.2 × 0.190 = **1.938 m³**. **Bricks:** 1,020 × 0.19 × 0.09 × 0.09 = 1.570 m³. **Wet mortar:** 1.938 − 1.570 = **0.368 m³**.
- **Dry materials:** 0.368 × 1.27 = 0.468 m³. Cement is 1/7 of that, 0.0668 m³ × 1,440 = **96 kg, 2 bags of 50 kg**. Sand is 6/7, 0.401 m³ × 1,600 = **641 kg**.

## Checked with the tools

A script (`scripts/blog-figures/brick-calculator-guide.mjs`) ran the example through the calculator's own `brickWall()` in `src/lib/everyday/brick-calculator.ts`. Checking it showed that the double-skin wall volume left out the mortar joint between the two skins (it used 180 mm instead of 190 mm), which made the mortar about 28% too low. That is now fixed: the calculator gives 1,071 bricks, 1.938 m³ of wall, 0.368 m³ of wet mortar, 96 kg of cement in 2 bags and 641 kg of sand, as above. Single-skin results did not change.

<!-- fig:perm2 -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="With 10 millimetre joints a square metre takes about 73 US modular bricks, 59 UK bricks and 50 Indian modular bricks; thicker joints mean a few fewer bricks." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Bricks in one square metre of wall</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Bricks in one square metre of wall</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--line)"/><text x="52" y="199.6" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="159.2" y2="159.2" style="stroke:var(--line)"/><text x="52" y="163.2" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--line)"/><text x="52" y="90.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="166.4" x2="166.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="166.4" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="274.9" x2="274.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="274.9" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="383.3" x2="383.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="383.3" y="249" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="491.8" x2="491.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="491.8" y="249" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Mortar joint (mm)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Bricks per m² (one skin)</text><line x1="274.9" x2="274.9" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="278.9" y="62" text-anchor="start" style="fill:var(--muted)">10 mm</text><path d="M58 88.6L112.2 94.8L166.4 100.2L220.7 106.1L274.9 111.2L329.1 116.6L383.3 121.3L437.6 126.4L491.8 131.2L546 135.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 145.7L112.2 149.7L166.4 154.1L220.7 158.1L274.9 161.7L329.1 165.8L383.3 169.4L437.6 173L491.8 176.3L546 179.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 184.3L112.2 187.2L166.4 190.1L220.7 192.7L274.9 195.6L329.1 198.1L383.3 201.1L437.6 203.6L491.8 206.2L546 208.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">US modular</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">UK standard</text><line x1="261.2" x2="273.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="277.2" y="40" style="fill:var(--muted)">Indian modular</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One square metre of single-skin wall run through the calculator's brickWall() for each joint size, using its US, UK and Indian brick sizes. No waste added.</figcaption></figure>
<!-- /fig:perm2 -->

<!-- fig:mortar -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="With 10 millimetre joints mortar is about 19 percent of a US modular wall, 17 percent of a UK brick wall and 14.5 percent of an Indian modular wall." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much of the wall is mortar</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much of the wall is mortar</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="164.7" y2="164.7" style="stroke:var(--line)"/><text x="52" y="168.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="107.3" y2="107.3" style="stroke:var(--line)"/><text x="52" y="111.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="222" y2="226" style="stroke:var(--muted)"/><text x="58" y="239" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="166.4" x2="166.4" y1="222" y2="226" style="stroke:var(--muted)"/><text x="166.4" y="239" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="274.9" x2="274.9" y1="222" y2="226" style="stroke:var(--muted)"/><text x="274.9" y="239" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="383.3" x2="383.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="383.3" y="239" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="491.8" x2="491.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="491.8" y="239" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Mortar joint (mm)</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mortar (% of wall volume)</text><path d="M58 152.1L112.2 141.7L166.4 131.4L220.7 121.7L274.9 112.5L329.1 103.3L383.3 94.7L437.6 86.1L491.8 78.1L546 70.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 159.5L112.2 149.8L166.4 140.6L220.7 132L274.9 123.4L329.1 115.4L383.3 107.3L437.6 99.3L491.8 91.3L546 84.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 169.8L112.2 161.8L166.4 153.8L220.7 146.3L274.9 138.9L329.1 131.4L383.3 124.5L437.6 117.7L491.8 110.8L546 103.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">US modular</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">UK standard</text><line x1="261.2" x2="273.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="277.2" y="40" style="fill:var(--muted)">Indian modular</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Wet mortar as a share of the wall volume from the same calculation: wall volume minus the bricks' own volume.</figcaption></figure>
<!-- /fig:mortar -->

A thicker joint means fewer bricks but more mortar. Going from 10 mm to 15 mm cuts a UK wall's bricks by about 8% and raises its mortar from 17% to about 24% of the wall.

## Where it is used

- **Garden and boundary walls**, where people buy the bricks and mortar themselves.
- **Quotes and tenders.** Builders price walls per square metre, so bricks per m² is the first sum.
- **Concrete block work.** The same sum with the 8 × 8 × 16 in block and a 10 mm joint gives about 12 blocks per m².

## Common mistakes

- **Using the nominal size twice.** US and Indian "nominal" sizes already include the joint. Type the real brick size and the joint separately.
- **Forgetting openings, or forgetting the lintel.** Take doors and windows off the area, but remember a lintel or arch is needed over each one.
- **Trusting the mortar to the kilogram.** Mortar is dropped, left on the board and pressed into hollows. Buy 10 to 20% extra.
- **One skin where two are needed.** A single-skin wall above about waist height needs piers or a thicker wall to stay up. Ask a builder.

## Questions people ask

**How many bricks in a double-skin wall?** Twice the single-skin figure: with UK bricks and 10 mm joints about 119 bricks per m², with Indian modular bricks 100.

**Can I use this for blocks?** Yes. Choose the concrete block, or type your block's size; the sums are the same.
