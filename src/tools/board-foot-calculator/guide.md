---
name: Board foot calculator
num: 3231
shelf: everyday
code: T1212
section: woodwork
title: "Board foot calculator: board feet and cubic metres of lumber from thickness, width and length"
summary: "Work out board feet (and cubic metres) for a list of boards from thickness, width and length, with a nominal against actual lumber size table, price per board foot or per linear foot, and a waste allowance."
seoTitle: "Board foot calculator: board feet and lumber cost"
status: live
ads: false
order: 3231
icon: ruler
works: offline
updated: 2026-12-05
related: [cut-list, deck-calculator, shelf-load, fence-calculator, trim-calculator, nail-size-chart, feet-inches-calculator, stud-calculator]
sources:
  - "Board foot: 1 board foot = 144 cubic inches (a 1 inch by 12 inch by 1 foot board), so board feet = thickness in inches x width in inches x length in feet / 12. 1 board foot = 0.00235974 cubic metres. Standard unit of lumber measure, described by the USDA Forest Service, Forest Products Laboratory (fpl.fs.usda.gov, checked 2026-12-05)."
  - "Nominal and actual sizes: American Softwood Lumber Standard, NIST Voluntary Product Standard PS 20 (nist.gov and the American Lumber Standard Committee, checked 2026-12-05). Dressed, dry softwood: 1 in boards are 3/4 in thick; 2 in boards are 1-1/2 in; 4 in is 3-1/2 in; widths 4, 6, 8, 10 and 12 in are 3-1/2, 5-1/2, 7-1/4, 9-1/4 and 11-1/4 in. Canadian dimension lumber follows the same sizes (NLGA)."
  - "Softwood is normally priced by nominal size; hardwood is sold in quarters of an inch (4/4 = 1 in rough) and priced by board foot of rough thickness, so check what the seller measures. Waste allowance is fibub's own default. Check the official source."
flow:
  - { icon: ruler, label: "Sizes" }
  - { icon: table, label: "Pieces" }
  - { icon: calculator, label: "Board feet" }
  - { icon: check, label: "Cost" }
---

## What it does

Lumber yards and sawmills often sell wood by the board foot, a volume of 144 cubic inches. This calculator multiplies thickness, width and length for each piece, adds up the board feet for your list, adds a waste allowance, and also gives the cubic metres. Type a price per board foot, per linear foot or per piece and it totals the cost.

A table shows nominal sizes (the name, such as 2 by 4) against the actual sizes you get after planing. A switch lets you count either by nominal size (how softwood is sold) or by actual size. It works in inches and feet or in millimetres and metres. Nothing leaves your browser. Plan the cuts in [[cut-list]], and for a deck's boards and joists use [[deck-calculator]].

## How to use it

1. Choose inches and feet or millimetres and metres, and nominal or actual sizing.
2. Add each piece: pick a standard size or type your own thickness, width and length, and the quantity.
3. Optionally type a price and choose per board foot, per linear foot or per piece.
4. Set the waste percentage. Read the total board feet and cost, and the table by piece. "Copy result" or "Download CSV" keeps it.

## What each setting does

- **Nominal / actual**: nominal counts a 2 by 4 as 2 in by 4 in (how it is priced); actual counts 1.5 in by 3.5 in (the wood you hold).
- **Price per**: board foot, linear foot (length only) or each piece.
- **Waste %**: extra to buy for offcuts and defects; 10% is a common allowance.

## Worked example

Ten 2 by 4 boards 8 feet long: 2 x 4 x 8 / 12 = 5.33 board feet each, 53.3 in all. Four 1 by 6 boards 10 feet long: 1 x 6 x 10 / 12 = 5 board feet each, 20 in all. Total 73.3 board feet, or 0.173 cubic metres; with 10% waste you buy 80.7 board feet. At 1.20 per board foot for the 2 by 4s (64.00) and 2.00 per linear foot for the 1 by 6s (80.00), the total with waste is 158.40. Counting by actual size, the same list is only 48.75 board feet.

## FAQs

**Why does nominal differ from actual?** Lumber is named for the rough size and planed smaller. The sizes follow PS 20.

**Which should I use to price?** The one your seller uses; softwood usually nominal.

**What is 4/4 lumber?** Hardwood rough thickness in quarters; 4/4 is 1 inch.

**Does it count the sawdust (kerf)?** No; add it in the waste.
