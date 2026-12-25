---
name: Baker's percentage calculator
num: 3245
shelf: everyday
code: T1226
section: baking
title: "Baker's percentage calculator: scale a bread formula to grams"
summary: "Turn a baker's percentage formula (flour 100%, hydration, salt, yeast, sourdough starter) into grams for any dough weight, number of loaves or flour weight, with the starter's own flour and water folded in."
status: live
ads: false
order: 3245
icon: scale
works: offline
updated: 2026-12-05
related: [recipe-scaler, cups-to-grams, baking-converter, pizza-dough-calculator, oven-temperature, sourdough-schedule]
sources:
  - "Baker's percentage is the standard bakers' convention: every ingredient is written as a percent of the total flour weight, with flour as 100%. The arithmetic (flour = dough weight divided by the sum of percentages; starter flour = starter divided by 1 + starter hydration) is fibub's own working, checked with worked numbers below. Typical values quoted (hydration 60 to 80%, salt about 2%) are common baking practice, not an official standard."
flow:
  - { icon: scale, label: "Dough" }
  - { icon: percent, label: "Formula" }
  - { icon: calculator, label: "Grams" }
  - { icon: copy, label: "Copy" }
---

## What it does

Bakers write bread as percentages of the flour: flour is 100%, water at 70% means 70 g of water for each 100 g of flour, salt at 2% means 2 g. That makes a recipe easy to scale and compare. This calculator turns a formula into grams, whether you start from the weight of dough you want, a number of loaves or the flour you have.

It also handles sourdough: type the starter as a percent of the total flour and its own hydration, and the page takes the flour and water inside the starter off the final mix so your overall hydration stays right. Nothing leaves your browser. For ordinary recipes use [[recipe-scaler]]; for cup measures try [[cups-to-grams]] and [[baking-converter]].

## How to use it

1. Choose to scale by total dough, loaves or flour, and type the weight.
2. Type hydration, salt and yeast percentages. Add a sourdough starter percent and its hydration if you use one.
3. Add other ingredients, one per line, such as `seeds 10`.
4. Read the table. Copy it or download a CSV for your notebook.

## What each setting does

- **Hydration** is the total water as a percent of the total flour, including water in any starter.
- **Salt** about 2% is common; **yeast** about 0.5% instant dry for a same-day loaf; use 0 for a pure sourdough.
- **Starter percent** is the weight of starter as a percent of the total flour; **starter hydration** 100 means equal flour and water.
- **Add to dough** column (when a starter is used) is what you weigh in alongside the starter.

## Worked example

You want 1,000 g of dough at 70% water, 2% salt and 0.5% yeast. The percentages add to 100 + 70 + 2 + 0.5 = 172.5%, so flour is 1,000 ÷ 1.725 = 580 g, water 406 g, salt 11.6 g and yeast 2.9 g. Now add a 20% starter at 100% hydration: the starter weighs 116 g, containing 58 g flour and 58 g water, so you add 522 g flour and 348 g water to it.

## FAQs

**Why can the total be over 100%?** Because the percentages are of the flour only, not of the whole dough.

**Is the starter extra water?** Yes, which is why the table shows the amounts to add after the starter. Total hydration stays the one you typed.

**How do I use a flour mix?** Treat the flours together as 100% and split the grams afterwards, for example 80% white and 20% rye.

**Why do my results differ from a recipe?** Some recipes use flour only from the final mix and count the starter separately. Here the starter is part of the total.
