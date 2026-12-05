---
title: "How much extra flooring to buy: waste allowance, boxes and carpet roll widths explained"
seoTitle: "How much extra flooring to buy, explained"
summary: "Why you buy more flooring than the floor area, how waste allowance and whole boxes add up, and why carpet roll width can matter more than room size."
tools: [flooring-calculator, tile-calculator, paint-calculator, wallpaper-calculator]
updated: 2026-12-05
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
