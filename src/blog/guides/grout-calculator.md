---
title: "Why small tiles and wide joints use more grout: grout coverage explained"
seoTitle: "Grout coverage explained: why small tiles use more"
summary: "The geometry of grout coverage, why a mosaic can need more grout than a whole floor, how caulk cartridges are counted, and what a board foot of foam is."
tools: [grout-calculator, tile-calculator, drywall-calculator, insulation-calculator]
updated: 2026-12-06
sources:
  - "Grout volume per area = joint width x joint depth x (tile length + tile width) / (tile length x tile width): standard geometry used by grout makers' coverage formulas. Caulk volume = bead length x width x depth. One board foot is 144 cubic inches of foam, i.e. 1 sq ft at 1 in thick."
  - "Mixed grout density 1.6 kg per litre, 10% waste, the 10 lb bag and the 300 mL (10 fl oz) cartridge are typical example values chosen by fibub (checked 2026-12-05, not taken from one published table); cement grout, epoxy and urethane differ, and spray foam kits state their own board feet at a given thickness. Follow the product label and check the official source."
---

Grout is the job that most often runs out halfway through, because the amount depends far more on the tile size and the joint than on the area. A splashback of tiny tiles can swallow more grout than a large floor of big ones. This article explains the simple geometry behind grout coverage, and the same idea for caulk beads and spray foam, so the numbers from the Grout and caulk calculator make sense before you buy. Count the tiles first with the [[tile-calculator]]; if the walls need boarding before tiling, the [[drywall-calculator]] covers the sheets; and the [[insulation-calculator]] helps decide where foam is worth it.

## What it is

**Grout fills the gaps between tiles.** Picture one tile of length L and width W with a joint of width j and depth d along one long edge and one short edge. Every tile "owns" that L-shaped strip, so the grout per tile is about j × d × (L + W). Dividing by the tile's area gives the grout per unit of floor:

**grout volume per area = j × d × (L + W) ÷ (L × W)**

The terms tell the whole story:

- **Joint width j and depth d** multiply the result. Double the width and you double the grout. The depth is usually the tile's thickness, so thick tiles take more.
- **(L + W) ÷ (L × W)** is the length of joint per unit of area. It grows as tiles shrink. Halve the tile size and you double the joint length per square metre, so you double the grout.

Volume becomes weight with the **density of mixed grout**, about 1.6 kg per litre for a typical cement grout. A **waste** allowance (10% is common) covers mixing, sponging and spills. The bag count is the weight divided by the bag size, rounded up.

**Caulk or sealant** fills a joint along its length, so its volume is just **length × bead width × bead depth**. One millilitre is 1,000 cubic millimetres, so a 6 × 6 mm bead uses 36 mL per metre.

**Spray foam** is sold in **board feet**: one square foot of foam one inch thick (144 cubic inches). Board feet = area in square feet × thickness in inches. Kits are rated at their own conditions, so follow the label.

## How to use it

1. Choose **US** or **Metric** units. The labels change, and sensible sample values fill in.
2. In **Tile grout**, type the area, tile length and width, joint width and depth, and your bag size. Leave the density and waste unless your grout's label says otherwise.
3. In **Caulk or sealant**, type the total joint length, the bead width and depth, and pick your cartridge size.
4. In **Spray foam**, type the area, the thickness, and the board feet written on the kit.
5. Read each answer under its box, and press **Copy result** for your shopping list.

## A worked example

A bathroom refit in metric, with 5 kg grout bags:

- **Floor:** 8 m² of 30 × 60 cm tiles with 3 mm joints, 9 mm deep. Joint per area = (300 + 600) ÷ (300 × 600) = 0.005 per mm. Times 3 × 9 mm gives 0.135 mm of grout "thickness" over the floor, so 8 m² × 0.135 mm = **1.08 litres**. At 1.6 kg/L plus 10% waste that is **1.90 kg**: one 5 kg bag.
- **Wall:** 6 m² of 10 × 10 cm tiles with 2 mm joints, 7 mm deep: **1.68 litres**, **2.96 kg**. A smaller area, but more grout than the floor.
- **Shower niche:** just 2 m² of 2.5 cm mosaic with 2 mm joints, 4 mm deep: **1.28 litres** and **2.25 kg**, more than the whole floor.
- **Bath edge:** 4.5 m of 6 × 6 mm silicone bead is **162 mL**, 178 mL with 10% waste: **1 cartridge** of 300 mL, which would run about 8.3 m of this joint. Make the bead 10 × 10 mm and it becomes 450 mL, **2 cartridges**, at about 3 m per cartridge.
- **Foam:** 12 m² at 50 mm thick is about 129 sq ft × 1.97 in = **254 board feet**: one 600 board-foot kit.

## Checked with the tools

Every figure above was run through `groutLitres()`, `groutBags()`, `caulk()` and `boardFeet()` from `src/lib/everyday/grout-calculator.ts`, the calculator's own code, by `scripts/blog-figures/grout-calculator-guide.mjs`. The chart uses the same functions to show grout per square metre for square tiles from 5 to 60 cm: with 3 mm joints 8 mm deep, 10 cm tiles need 0.85 kg/m², 30 cm tiles 0.28 kg/m² and 60 cm tiles 0.14 kg/m².

<!-- fig:per-m2 -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Joints 8 mm deep, grout 1.6 kg per litre plus 10 % waste. With 3 mm joints: 0.845 kg per m² for 10 cm tiles, 0.282 for 30 cm and 0.141 for 60 cm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Grout for one square metre, by tile size and joint width</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Grout for one square metre, by tile size and joint width</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178" y2="178" style="stroke:var(--line)"/><text x="52" y="182" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="114" y2="114" style="stroke:var(--line)"/><text x="52" y="118" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">3</text><line x1="102.4" x2="102.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="102.4" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="191.1" x2="191.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="191.1" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="279.8" x2="279.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="279.8" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="368.5" x2="368.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="368.5" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="457.3" x2="457.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="457.3" y="259" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Square tile side (cm)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mixed grout (kg per m²)</text><path d="M58 169.9L66.9 181.9L75.7 190.5L84.6 196.9L93.5 201.9L102.4 206L111.2 209.2L120.1 212L129 214.3L137.9 216.3L146.7 218L155.6 219.5L164.5 220.8L173.3 222L182.2 223.1L191.1 224L200 224.8L208.8 225.6L217.7 226.3L226.6 227L235.5 227.6L244.3 228.1L253.2 228.6L262.1 229.1L270.9 229.6L279.8 230L288.7 230.4L297.6 230.7L306.4 231.1L315.3 231.4L324.2 231.7L333.1 232L341.9 232.3L350.8 232.5L359.7 232.8L368.5 233L377.4 233.2L386.3 233.4L395.2 233.6L404 233.8L412.9 234L421.8 234.2L430.7 234.3L439.5 234.5L448.4 234.6L457.3 234.8L466.1 235L475 235.1L483.9 235.2L492.8 235.3L501.6 235.5L510.5 235.5L519.4 235.7L528.3 235.8L537.1 235.9L546 236" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 133.8L66.9 151.9L75.7 164.8L84.6 174.4L93.5 181.9L102.4 187.9L111.2 192.8L120.1 196.9L129 200.4L137.9 203.4L146.7 206L155.6 208.2L164.5 210.2L173.3 212L182.2 213.5L191.1 215L200 216.3L208.8 217.4L217.7 218.5L226.6 219.5L235.5 220.4L244.3 221.2L253.2 222L262.1 222.7L270.9 223.4L279.8 224L288.7 224.5L297.6 225.1L306.4 225.6L315.3 226.1L324.2 226.6L333.1 227L341.9 227.4L350.8 227.8L359.7 228.1L368.5 228.5L377.4 228.8L386.3 229.1L395.2 229.5L404 229.7L412.9 230L421.8 230.2L430.7 230.5L439.5 230.7L448.4 231L457.3 231.2L466.1 231.4L475 231.6L483.9 231.8L492.8 232L501.6 232.1L510.5 232.3L519.4 232.5L528.3 232.7L537.1 232.8L546 233" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 61.8L66.9 91.8L75.7 113.3L84.6 129.4L93.5 141.9L102.4 151.9L111.2 160.1L120.1 166.9L129 172.7L137.9 177.6L146.7 181.9L155.6 185.7L164.5 189L173.3 192L182.2 194.6L191.1 196.9L200 199.1L208.8 201L217.7 202.8L226.6 204.4L235.5 206L244.3 207.3L253.2 208.7L262.1 209.8L270.9 210.9L279.8 212L288.7 212.9L297.6 213.8L306.4 214.7L315.3 215.5L324.2 216.3L333.1 217L341.9 217.6L350.8 218.3L359.7 218.9L368.5 219.5L377.4 220L386.3 220.6L395.2 221.1L404 221.5L412.9 222L421.8 222.4L430.7 222.8L439.5 223.2L448.4 223.6L457.3 224L466.1 224.3L475 224.7L483.9 225L492.8 225.3L501.6 225.6L510.5 225.9L519.4 226.2L528.3 226.4L537.1 226.7L546 227" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">2 mm joints</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="179.2" y="40" style="fill:var(--muted)">3 mm joints</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="284.4" y="40" style="fill:var(--muted)">5 mm joints</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Mixed grout per square metre for square tiles with joints 8 mm deep, worked out with groutLitres() and groutBags() from the Grout and caulk calculator (1.6 kg per litre and 10 % waste, the page's defaults). Small tiles and wide joints use far more.</figcaption></figure>
<!-- /fig:per-m2 -->

## Where it is used

- **Tiling floors, walls and splashbacks.** Buy the right number of bags in one colour batch, so the shade matches.
- **Choosing tiles.** The chart above shows the running cost of grout and cleaning: big tiles with narrow joints need far less.
- **Sealing baths, sinks and windows.** Count cartridges before starting so the bead is not interrupted.

## Common mistakes

- **Ignoring joint depth.** Grout fills the full depth of the joint, not just the surface. Use the tile thickness.
- **Using the same estimate for mosaics.** Mosaics need several times more grout per square metre; work them out separately.
- **Buying the exact amount.** Different batches can differ in colour. Buy a little extra of one batch.
- **Making caulk beads too wide.** A bead twice as wide and twice as deep uses four times as much, and very wide joints may need a backer rod. Check the product label.

## Questions people ask

**Why does my grout bag say it covers more than this?** Makers quote coverage for one tile size and joint. Check which size they assume; smaller tiles or wider joints cover much less.

**Is epoxy grout calculated the same way?** The volume is the same, but its density and kit sizes differ. Type the density from the label.

**How deep should a caulk bead be?** Many sealant makers suggest a depth of about half the width for wide joints; follow the product label.
