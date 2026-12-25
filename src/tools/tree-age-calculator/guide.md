---
name: Tree age calculator
num: 4278
shelf: everyday
code: T1978
section: yard
title: "Tree age calculator: how old is my tree from its trunk size?"
summary: "Estimate a tree's age from its trunk circumference at 1.4 m (4.5 ft) and a species growth factor. Shows the working and a rough range, with no cutting."
status: live
ads: false
order: 4278
icon: ruler
works: offline
updated: 2026-12-08
related: [garden-planner, mulch-calculator, compost-calculator]
sources:
  - "Method: age = trunk diameter in inches at breast height x species growth factor; diameter = circumference / pi. The method and the factor list are widely published by US forestry and arboretum sources (for example the Morton Arboretum and state extension services); the numbers here were entered from memory and not re-opened on 2026-12-08, so check the official source before relying on one."
  - "The +/-20% range is fibub's own rule of thumb, not a published figure. Breast height is 1.4 m (about 4.5 ft); some countries use 1.3 m."
  - "Factors are for trees growing in the open or in yards. They are editable."
flow:
  - { icon: ruler, label: "Measure" }
  - { icon: pointer, label: "Pick tree" }
  - { icon: calculator, label: "Work out" }
  - { icon: check, label: "Age range" }
---

## What it does

This calculator estimates how old a tree is without cutting it. You wrap a tape around the trunk at breast height (1.4 m, about 4.5 ft, above the ground), choose the species, and it works out the trunk width from the circumference and multiplies by that species' typical growth factor, the years it takes to add one inch of width. The answer comes with a range, because two trees of the same species can grow at very different speeds. To plan what to do around an older tree, see the [[garden-planner]], [[mulch-calculator]] and [[compost-calculator]].

## How to use it

1. Measure around the trunk at 1.4 m above the ground on the uphill side. Skip ivy and bark flares, and measure below any fork.
2. Type the circumference and choose centimetres or inches.
3. Pick the species. The growth factor fills in; choose "Other" or type over it to use your own.
4. Read the age, the range and the working. **Copy result** keeps the sentence for your notes.

## What each setting does

- **Trunk circumference**: the distance around the trunk. Dividing by π (3.1416) gives the width.
- **Species**: sets a typical factor. Slow, dense trees such as hickory have high factors; fast, soft trees such as cottonwood have low ones.
- **Growth factor**: years per inch of trunk width. Edit it if a local forester or a core sample tells you the true figure.

## Worked example

A red oak measures 188 cm around at breast height. Its width is 188 ÷ π = 59.8 cm, which is 23.6 inches. With a red oak factor of 4, age = 23.6 × 4 = **about 94 years**, with a likely range of 75 to 113 years. If it is a shagbark hickory (factor 7.5) with the same trunk, the answer is about 177 years, which shows how much the species matters.

## FAQs

**How accurate is it?** It is a rough guide. Trunk size depends on soil, light, water and crowding, so expect an error of 20% or more. Counting rings in a core sample from an arborist is the reliable way.

**Does it work for conifers and tropical trees?** The built-in factors are for common broadleaf trees. For other trees, type a factor from a local source. Many tropical trees do not form yearly rings at all.

**What if the trunk is hollow or leaning?** Very old trees often rot inside and ones with multiple stems are hard to measure. Measure each stem or ask an arborist.
