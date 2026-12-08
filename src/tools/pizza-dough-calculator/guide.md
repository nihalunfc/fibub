---
name: Pizza dough calculator
num: 3246
shelf: everyday
code: T1227
section: baking
title: "Pizza dough calculator: flour, water, salt and yeast for any number of pizzas"
summary: "Work out pizza dough in grams for any number and size of dough balls, with Neapolitan, New York and pan presets, hydration, salt, oil, sugar, and yeast matched to your rise time and temperature."
status: live
ads: false
order: 3246
icon: calculator
works: offline
updated: 2026-12-05
related: [bakers-percentage-calculator, oven-temperature, recipe-scaler, cups-to-grams, baking-converter, sourdough-schedule]
sources:
  - "Style presets (ball weights of 250, 280 and 450 g; hydration 62, 62 and 70%; salt 2.8, 2 and 2%; oil 0, 2 and 3%) are typical home-baking formulas written by fibub, not official specifications. Neapolitan pizza has its own protected specification: check it if you need to follow it."
  - "Yeast by rise time and temperature is fibub's own rule of thumb, not a standard: instant dry yeast % = 2.4 divided by (hours x 2 to the power of (temperature in C minus 20) / 10), kept between 0.02% and 2%. It gives about 0.3% for 24 hours at 4 C and 0.1% for 24 hours at 20 C. Active dry yeast is shown as 1.25 times and fresh yeast as 3 times the instant dry amount, the usual conversion ratios."
flow:
  - { icon: sliders, label: "Style" }
  - { icon: scale, label: "Balls" }
  - { icon: calculator, label: "Yeast" }
  - { icon: copy, label: "Recipe" }
---

## What it does

Choose how many dough balls you want and how heavy each is, pick a style, and the calculator gives the flour, water, salt, oil, sugar and yeast in grams. You also say how long and how warm the dough will rise, and it works out how much yeast that needs: a long cold rise in the fridge needs very little yeast, a quick rise at room temperature needs more.

All the arithmetic is shown. The yeast amount is a rule of thumb, not a standard. Nothing leaves your browser. For the percentages behind any bread see [[bakers-percentage-calculator]]; for the oven try [[oven-temperature]], and [[recipe-scaler]] scales any other recipe.

## How to use it

1. Pick a style. The preset fills in ball weight, hydration, salt, oil, sugar and a 24 hour fridge rise.
2. Type the number of balls and change the weight if you like.
3. Set the rise time and temperature, and the kind of yeast you have.
4. Read the table and copy the recipe.

## What each setting does

- **Hydration** is water as a percent of flour. Higher is stickier, airier dough; 62% is easy to handle, 70% suits pan pizza.
- **Salt** controls flavour and slows the yeast; **oil** and **sugar** soften and brown the crust.
- **Rise time and temperature**: yeast works about twice as fast for every 10 °C warmer, so the page scales the amount to match.
- **Yeast type**: instant dry, active dry (1.25 times as much) or fresh (3 times).

## Worked example

Four New York balls of 280 g is 1,120 g of dough. The percentages are 100 flour + 62 water + 2 salt + 2 oil + 1 sugar + 0.3 yeast = 167.3%, so flour is 1,120 ÷ 1.673 = 669 g, water 415 g, salt 13.4 g, oil 13.4 g, sugar 6.7 g and instant yeast 2 g. Rising 24 hours in a 4 °C fridge; at 20 °C the same dough needs only 0.1% yeast.

## FAQs

**Can I use sourdough instead?** Not here; the sourdough option in [[bakers-percentage-calculator]] folds a starter into the formula.

**Why so little yeast?** A long rise builds flavour. Too much yeast over-proofs the dough and tastes bready.

**Should I weigh in ounces?** Type grams; one ounce is 28.35 g.

**Does flour type matter?** Yes. Strong, high-protein flour takes more water. Adjust the hydration by a few points to the feel of your flour.
