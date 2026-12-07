---
name: Brick calculator
num: 3237
shelf: everyday
code: T1218
section: building
title: "Brick calculator: how many bricks do I need for a wall?"
summary: "Count the bricks or blocks for a wall after taking off doors and windows, for US, UK, Indian and concrete block sizes, with the mortar volume and the cement and sand to buy."
status: live
ads: false
order: 3237
icon: sliders
works: offline
updated: 2026-12-06
related: [concrete-calculator, drywall-calculator, insulation-calculator, tile-calculator]
sources:
  - "Brick sizes: UK standard 215 x 102.5 x 65 mm (BS 3921 work size, widely published); Indian modular 190 x 90 x 90 mm (IS 1077 modular size, 200 x 100 x 100 mm with joints); US modular about 7-5/8 x 3-5/8 x 2-1/4 in (ASTM C216 / Brick Industry Association nominal 8 x 4 x 2-2/3 in with 3/8 in joints); concrete block 8 x 8 x 16 in nominal, 7-5/8 x 7-5/8 x 15-5/8 in actual (ASTM C90). fibub did not open the standards themselves on 2026-12-05 (they are sold), so sizes are as widely published: check your supplier's sizes."
  - "Bricks = wall area / ((length + joint) x (height + joint)), times skins, plus waste. Mortar = wall volume - brick volume. Dry cement and sand = 1.27 x wet mortar, cement 1,440 kg/m3, sand 1,600 kg/m3 and 50 kg bags are common rounded rules of thumb used by fibub, not a standard. Check the official source and local building rules."
flow:
  - { icon: ruler, label: "Wall" }
  - { icon: sliders, label: "Brick, joint" }
  - { icon: check, label: "Order list" }
---

## What it does

This calculator counts the bricks or blocks for a wall. Type the wall length and height, take off the doors and windows, choose a brick size (US modular, UK standard, Indian modular, concrete block 8x8x16, or your own) and the mortar joint, and it gives the number to order with waste. It also works out the mortar in the joints and the cement and sand to mix it.

It suits garden walls, sheds and single-storey walls; a wall that carries a roof or floor needs an engineer. Pair it with [[concrete-calculator]] for the footing, [[tile-calculator]] if the wall will be tiled and [[insulation-calculator]] for a cavity.

## How to use it

1. Choose metric or feet and type the wall length and height.
2. Enter how many doors and windows there are and their sizes.
3. Pick the brick or block, the joint (10 mm or 3/8 in is usual), single or double skin, the waste and the mortar mix.
4. Read the count and the mortar. "Copy result" saves it.

## What each setting does

- **Brick size**: fills the real length, width and height in millimetres, which you can still edit.
- **Mortar joint**: added to the brick size, because each brick carries its own joint.
- **Single or double skin**: a wall one brick thick or two bricks thick; double skin doubles the bricks, and the wall is two bricks plus one mortar joint thick, so the mortar includes that middle joint.
- **Waste**: 5% covers breakage and cuts; use 10% for lots of corners.
- **Mortar mix**: cement to sand by volume; stronger mixes (1:3) are for load-bearing or exposed work, weaker ones for internal walls.

## Worked example

A 10 m by 2.5 m wall with a 0.9 by 2.1 m door and a 1.2 by 1.2 m window has 21.67 m2 of face. A UK brick with a 10 mm joint covers 225 x 75 mm = 0.016875 m2, so 1,284 bricks fill it; with 5% waste order 1,349. The wall volume is 21.67 x 0.1025 = 2.221 m3, the bricks take 1.839 m3, so the mortar is 0.382 m3 wet, 0.485 m3 dry. At 1 : 4 that is 0.097 m3 of cement (140 kg, 3 bags of 50 kg) and 0.388 m3 of sand (621 kg).

## FAQs

**Why do US and UK numbers differ?** The brick sizes differ, so the same wall needs a different count. Pick the right size, or type your own.

**Is the mortar figure exact?** No. Mortar is wasted on the board and the dry volume depends on the sand, so buy a little extra.

**Does it cover the foundation?** No. Use a concrete tool for the footing, and ask a builder or engineer for anything that carries a load.
