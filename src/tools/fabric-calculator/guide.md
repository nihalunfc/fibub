---
name: Fabric calculator
num: 3782
shelf: everyday
code: T1622
section: sewing-crafts
title: "Fabric calculator: how much fabric do I need for my project?"
summary: "Work out how much fabric to buy from the size of each piece, the fabric width, pattern repeat and shrinkage. Shows metres and yards, with a picture of how the pieces sit across the width."
status: live
ads: false
order: 3782
icon: ruler
works: offline
updated: 2026-12-08
related: [unit-converter, measure-and-mark, tile-calculator, quilt-calculator, knitting-gauge, curtain-size-calculator, rug-size-calculator, cross-stitch-calculator, tablecloth-size]
sources:
  - "fibub's own arithmetic. Pieces are laid in rows across the fabric width, tallest first (simple shelf packing, not an optimal cutting plan). With a pattern repeat every row starts on a repeat. Shrinkage: usable width = width × (1 - s) and length to buy = length ÷ (1 - s)."
  - "1 yard = 91.44 cm = 36 in (international yard, 1959). Shops usually cut to 1/8 yd or 0.1 m, so the answer is rounded up to those. Check your pattern's own fabric chart."
flow:
  - { icon: ruler, label: "Pieces" }
  - { icon: sliders, label: "Fabric" }
  - { icon: calculator, label: "Length" }
  - { icon: check, label: "Buy" }
---

## What it does

This calculator tells you how much fabric to buy for a project made of rectangles: curtains, cushion covers, bags, tablecloths, a skirt panel. You type each piece's size and how many you need, then the width of the fabric on the roll. It lays the pieces out in rows across the width and adds up the length.

It also allows for what trips people up in the shop: a pattern repeat that has to line up, fabric that shrinks in the wash, seam allowances and a little spare. The answer comes in metres and yards, rounded up the way a shop cuts it. When you are ready to measure or convert sizes, see [[unit-converter]] and [[measure-and-mark]]; for patchwork bedding, use [[quilt-calculator]].

## How to use it

1. Pick centimetres or inches.
2. For each piece type the side that lies across the fabric, the side that runs along it, and how many you need. Use "Add another piece" for different sizes.
3. Type the fabric width from the label (selvage to selvage).
4. Add seam allowance, pattern repeat, shrinkage and spare if they apply.
5. Read the amount to buy, the rows picture and the working line. "Copy result" puts the answer on your clipboard.

## What each setting does

- **Across and along**: which way a piece lies on the fabric. Stripes, nap and directional prints must keep their direction, so the tool does not turn pieces unless you allow it.
- **Seam allowance**: added on all four edges of every piece, so 1.5 cm makes each piece 3 cm bigger both ways.
- **Pattern repeat**: the distance before a print repeats. Every row of pieces starts on a repeat so motifs line up, and the total is rounded up to a whole repeat.
- **Shrinkage**: if you will wash the fabric first, it gets narrower and shorter. The tool shrinks the usable width and buys extra length to make up for it.
- **Spare**: a percentage for mistakes or a bad cut.
- **Pieces may be turned**: for plain fabric with no direction. It tries a few turned layouts and keeps the shortest.

## Worked example

Four cushion panels, each 50 cm across and 60 cm along, on fabric 112 cm wide. Two panels fit side by side (100 cm), so you need two rows of 60 cm: 120 cm, which is 1.2 m or 1.31 yd. Shops cut to 1/8 yd, so buy 1 3/8 yd. With a 32 cm repeat, each row grows to 64 cm and you need 128 cm. With 5% shrinkage, the length becomes 120 ÷ 0.95 = 126.3 cm.

## FAQs

**Is this the smallest possible amount?** Not always. It packs rows tallest first, which is simple and safe. A skilled cutter may fit awkward shapes more tightly, so use the result as a sensible shopping figure.

**Does it handle curved pieces?** Use the widest and longest measurements of each piece as a rectangle. That wastes a little fabric but never comes up short.

**Should I use the shrinkage box?** Only if you will wash the fabric before cutting. Cotton and linen often shrink a few percent; the label or a test square tells you more than a guess.

**Why does the width matter so much?** A piece wider than half the fabric only fits one per row, so a small change in width can change the length you buy a lot.

**Is anything stored or sent?** No. Everything is worked out on your device.
