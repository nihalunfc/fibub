---
title: "How to price homemade food: cost per serving, markup and margin"
seoTitle: "How to price baked goods and homemade food"
summary: "Work out what a batch really costs, from the part of each pack you use, then turn that into a fair price with markup, margin and sensible rounding."
tools: [recipe-cost-calculator, recipe-scaler, margin-calculator, unit-price]
updated: 2026-12-08
sources:
  - "Plain arithmetic: pack price / pack size x amount used. Unit sizes: 1 oz = 28.349523125 g, 1 lb = 453.59237 g, 1 US fl oz = 29.5735295625 mL, cup = 240 mL (US legal cup), tsp 5 mL, tbsp 15 mL. The bake-sale markup range is a rule of thumb, not an official figure; check local food-sale rules with the official source."
---

Whether you sell brownies at a school fair, run a small market stall or just want to know what Sunday lunch costs per plate, the hard part of pricing food is the first step: knowing what the batch really cost. This guide shows how to cost a recipe from the packs you bought, how many pieces to cut, and how markup, margin and rounding turn that into a price. To do the sums for your own recipe, use the [[recipe-cost-calculator|recipe cost calculator]]. If you are making a bigger or smaller batch, the [[recipe-scaler]] changes every amount first, the [[unit-price]] tool finds the cheapest pack to buy, and the [[margin-calculator]] works backwards from a profit you want.

## What it is

Costing a recipe means charging each ingredient only for the part you use. The rule is the same for every line:

cost of an ingredient = pack price ÷ pack size × amount used

Both sizes must be in the same unit. A 1.5 kg bag at 2.50 used for 100 g costs 2.50 ÷ 1,500 g × 100 g = 0.17. Weights convert to weights and volumes to volumes, but a cup of flour cannot become grams without weighing it, because a cup of flour and a cup of sugar weigh different amounts.

Add every line to get the ingredient cost, then add the costs that do not show up in the recipe: cases, boxes, labels, the oven's energy. That is the batch cost. Divide by the number of pieces or servings to get the cost per serving.

The price comes from a markup, a percentage added on top of cost:

price = cost per serving × (1 + markup ÷ 100)

Markup and margin are easy to mix up. Markup is measured against the cost; margin is measured against the price. A 100% markup doubles the cost, and half of the price is then profit: a 50% margin. A 150% markup gives a 60% margin, because the cost is 1 part in 2.5 (40%). The share of the price that is food cost (here 40%) is what many cafes watch.

Last, round the price up to a step that makes change easy, such as 0.05 or 0.50.

## How to use it

1. Find the receipts or shelf prices and the pack sizes for each ingredient.
2. Weigh or measure what the recipe uses, in units of the same kind as the pack.
3. Type each ingredient, then the number of pieces the batch makes.
4. Add packaging and energy as one figure for the batch.
5. Choose a markup that covers your time and any stall fee, and a rounding step.
6. Read the cost per serving and the price. Download the CSV if you want to keep a costing sheet.

## A worked example

A tray of brownies cut into 12 pieces:

- Dark chocolate: 2.40 for 200 g, all 200 g used: 2.40.
- Butter: 3.20 for 250 g, 175 g used: 3.20 ÷ 250 × 175 = 2.24.
- Sugar: 1.80 for 1 kg, 250 g used: 0.45.
- Eggs: 3.60 a dozen, 3 used: 0.90.
- Flour: 2.50 for 1.5 kg, 100 g used: 0.17.

Ingredients come to 6.16. With 0.80 for paper cases and the oven, the batch is 6.96, so each piece costs 6.96 ÷ 12 = 0.58. At a 150% markup that is 0.58 × 2.5 = 1.449, rounded up to 1.45. Food cost is then 40% of the price. A 100% markup gives 1.16, rounded to 1.20; 200% gives 1.74, rounded to 1.75.

## Checked with the tools

Every figure above came from `recipeCost()` in `src/lib/everyday/recipe-cost-calculator.ts`, the same code the calculator page runs, called in Node by the chart script with the five ingredients listed. It returned line costs of 2.40, 2.24, 0.45, 0.90 and 0.1667, a batch of 6.9567, 0.5797 per piece, a price of 1.45 and food cost of 40.0%. The tool's own tests check a cookie batch the same way.

The chart keeps the same tray and cuts it into 4 to 24 pieces.

<!-- fig:pieces -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Cost per piece falls from 1.74 at 4 pieces to 0.58 at 12 and 0.29 at 24; the price at 150% markup falls from 4.35 to 1.45 and 0.75." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Brownie tray cut into more pieces: cost and price per piece</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Brownie tray cut into more pieces: cost and price per piece</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0.00</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">1.00</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">2.00</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">3.00</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">4.00</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5.00</text><line x1="82.4" x2="82.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="82.4" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="204.4" x2="204.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="204.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="326.4" x2="326.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="326.4" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Pieces from one tray</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Per piece</text><path d="M58 78.9L82.4 78.9L82.4 143.2L106.8 143.2L131.2 143.2L131.2 174.3L155.6 174.3L180 174.3L180 194.3L204.4 194.3L228.8 194.3L228.8 207.6L253.2 207.6L277.6 207.6L277.6 216.5L302 216.5L326.4 216.5L326.4 223.2L350.8 223.2L375.2 223.2L375.2 227.6L399.6 227.6L424 227.6L424 232L448.4 232L472.8 232L472.8 236.5L497.2 236.5L521.6 236.5L521.6 238.7L546 238.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 194.8L106.8 220.5L155.6 233.4L204.4 241.1L253.2 246.3L302 249.9L350.8 252.7L399.6 254.8L448.4 256.6L497.2 258L546 259.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Price at 150% markup (rounded up to 0.05)</text><line x1="379.2" x2="391.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="395.2" y="40" style="fill:var(--muted)">Cost per piece</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Cost and price per piece from recipeCost() in src/lib/everyday/recipe-cost-calculator.ts for the brownie batch in this guide (ingredients plus 0.80 packaging), cut into 4 to 24 pieces.</figcaption></figure>
<!-- /fig:pieces -->

Cutting smaller pieces lowers the cost of each one quickly at first, then slowly. The price line steps because it is rounded up to the next 0.05. Piece size is a pricing decision too.

## Where it is used

- **Bake sales and school fairs**: a fixed price per piece that covers ingredients, with a little left over for the cause.
- **Market stalls and home food businesses**: a costing sheet per product, updated when prices rise.
- **Cafes and canteens** use the same food-cost percentage to check a menu.
- **Households**: knowing that a homemade pizza costs a third of a takeaway helps plan the week's meals.

## Common mistakes

- **Charging the whole pack.** Only the part you use belongs in the recipe; the rest is in the cupboard for next time.
- **Leaving out the small things.** Cases, boxes, labels and energy can add 10% or more. Put them in.
- **Confusing markup and margin.** A 50% markup is not a 50% margin; it is a 33% margin. Decide which one you mean.
- **Forgetting waste and unsold items.** If you usually sell 10 of 12, price as if the batch makes 10.
- **Not updating prices.** Butter and chocolate change price often. Re-check the costing every few months.

## Questions people ask

**Should my time be in the price?** For a business, yes: either add an hourly cost to the batch or use a higher markup. For a charity sale, many people leave it out.

**Why round up and not to the nearest?** Rounding down can push the price below cost on cheap items. Rounding up keeps you safely above.

**Do I need a licence to sell food?** That depends on where you live and what you sell. Check the official source for your city or country, including allergen labelling rules.
