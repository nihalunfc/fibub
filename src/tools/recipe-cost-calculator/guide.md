---
name: Recipe cost
num: 4543
shelf: everyday
code: T2243
section: recipes
title: "Recipe cost calculator: cost per serving and selling price"
summary: "Enter what each pack costs, its size and how much the recipe uses to get the batch cost, cost per serving and a selling price at your markup. For bake sales, market stalls and home cooking."
status: live
ads: true
order: 4543
icon: coin
works: offline
updated: 2026-12-08
related: [recipe-scaler, margin-calculator, unit-price, grocery-budget-calculator, craft-pricing-calculator]
seoTitle: "Recipe cost calculator: cost per serving and price"
seoDescription: "Work out what a recipe costs from pack prices and amounts used: batch cost, cost per serving and a selling price at your markup, for bake sales and food stalls."
sources:
  - "Plain arithmetic: pack price / pack size x amount used. Unit sizes: 1 oz = 28.349523125 g and 1 lb = 453.59237 g (international avoirdupois pound), 1 US fl oz = 29.5735295625 mL, cup = 240 mL (US legal cup used on food labels), tsp 5 mL, tbsp 15 mL. Markup range for bake sales is a rule of thumb by fibub, not an official figure."
flow:
  - { icon: table, label: "Ingredients" }
  - { icon: calculator, label: "Batch cost" }
  - { icon: percent, label: "Markup" }
  - { icon: coin, label: "Price" }
---

## What it does

Most recipes use only part of each pack: 250 g from a 1.5 kg bag of flour, two eggs from a dozen. This calculator works out what the part you use really costs, adds up the batch, divides by the servings or pieces it makes, and suggests a selling price with your markup. It shows the cost of each ingredient, the batch total and the working, so you can see which ingredient drives the price.

It is made for bake sales, school fairs, market stalls, small food businesses that are just starting, and anyone who wants to know what a home-cooked meal costs per plate. When you change the batch size, the [[recipe-scaler]] scales the amounts; to compare markup with profit margin, use the [[margin-calculator]]; and to find the cheapest pack size, the [[unit-price]] tool compares packs.

## How to use it

1. For each ingredient, type the pack price, the pack size and its unit, then the amount the recipe uses and its unit.
2. Type how many servings or pieces the batch makes.
3. Add other costs per batch: cupcake cases, boxes, labels, oven gas or electricity.
4. Set your markup and how to round the price.
5. Read the cost per serving and the price. Copy it, download a CSV for a spreadsheet, or print it.

## What each setting does

- **Pack price, pack size, pack unit**: what you paid and how much was in the pack.
- **Amount used, used unit**: how much this recipe takes. Units can differ (kg and g, L and cup) but must be the same kind: weight with weight, volume with volume, count with count. Flour by the cup? Weigh a cup once and use grams.
- **Servings or pieces**: how many portions you will sell or serve.
- **Other costs per batch**: packaging and energy, added to the batch cost.
- **Markup on cost**: the percentage added to the cost. 100% doubles it.
- **Round the price up to**: the price goes up to the next step, such as 0.05 or 0.50, so change is easy.
- **Keep this recipe**: off by default. Tick it to save the recipe in this browser only.

## Worked example

Chocolate chip cookies, 24 pieces. Flour: 2.50 for 1.5 kg, 250 g used, costs 0.42. Butter: 3.20 for 250 g, 125 g used, 1.60. Sugar: 1.80 for 1 kg, 200 g used, 0.36. Eggs: 3.60 a dozen, 2 used, 0.60. Chocolate chips: 2.75 for 200 g, 150 g used, 2.06. Ingredients add to 5.04; with 1.20 for bags and the oven the batch is 6.24. Per cookie: 6.24 ÷ 24 = 0.26. At 150% markup: 0.26 × 2.5 = 0.65, which is already a multiple of 0.05. Selling all 24 brings 15.60, so food cost is 40% of the price.

## FAQs

**What markup should I use?** Enough to cover your time, stall fee and unsold items. Many home bakers price at two to three times the ingredient cost (100% to 200% markup). It is your choice; for a charity sale you may go lower.

**Markup or margin?** Markup is added to cost; margin is the share of the price that is profit. A 150% markup is a 60% margin. The page shows both.

**Do I need to include salt and spices?** Small amounts cost little, but adding them makes the total honest. Use the "Other costs" box for a rough figure.

**Is my recipe stored?** Only if you tick the keep box, and only in this browser. Clear saved recipe removes it. Nothing is sent anywhere. Check local food-sale rules (labelling and allergens) with the official source where you sell.
