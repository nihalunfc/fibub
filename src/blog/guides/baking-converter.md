---
title: "How much does an egg weigh? Egg sizes, butter sticks and leaveners in grams"
seoTitle: "How much does an egg weigh? Egg sizes and butter in grams"
summary: "Why bakers weigh eggs and butter, what US egg sizes mean in grams, how sticks of butter add up, and why yeast and baking powder swaps follow fixed ratios."
tools: [baking-converter, cups-to-grams, bakers-percentage-calculator, ingredient-swaps]
updated: 2026-12-06
sources:
  - "Butter: a US stick is 4 oz (about 113 g) = 8 tablespoons = half a cup; this is the standard US butter package. Check the official source on your pack."
  - "Eggs: USDA egg size classes set a minimum weight per dozen in the shell (USDA AMS, Egg Grading Manual and Shell Egg Standards, ams.usda.gov, checked 2026-12-05): jumbo 30 oz, extra large 27 oz, large 24 oz, medium 21 oz, small 18 oz. fibub takes the part inside the shell as 88% of that, which gives about 50 g for a large egg; real eggs vary."
  - "Yeast: by weight 3 parts fresh = 1 part active dry = 0.75 part instant, a common bakers' rule also published in flour-maker guides such as King Arthur Baking; brands differ a little. About 3.1 g of dry yeast is one teaspoon (a 7 g packet is about 2 1/4 tsp)."
  - "Baking powder: 1 tsp = 1/4 tsp baking soda + 1/2 tsp cream of tartar; 1 tsp baking soda is roughly 3 tsp baking powder. These are common kitchen ratios, rounded by fibub."
---

Recipes from different countries count the same ingredients in different ways: eggs by size, butter by the stick, yeast by the packet. This article explains what those units really mean in grams, so you can see why the baking converter gives the answers it does and adjust a recipe with confidence. It is for anyone baking from an American recipe in a metric kitchen. For flour and sugar by the cup, go on to [[cups-to-grams]]; to check the whole dough as percentages of flour, use the [[bakers-percentage-calculator]]; and for swaps beyond leaveners, see [[ingredient-swaps]].

## What it is

**Egg sizes are weight classes, not exact weights.** In the US, eggs are sold by the minimum weight of a dozen in the shell: 24 oz for large, 21 oz for medium, 27 oz for extra large. Divide by 12 to get one egg, then remove the shell. The converter takes the inside of the egg as 88% of the whole, so:

egg weight out of the shell (g) = (oz per dozen × 28.3495 ÷ 12) × 0.88

For a large egg that is 24 × 28.3495 ÷ 12 × 0.88 = **49.9 g**. Real eggs are often a little heavier than these minimums.

**A stick of butter is a quarter of a pound.** One US stick is 4 oz, which the tool takes as 113.4 g. It is also 8 tablespoons or half a cup, so every other butter unit is a fixed share of that one number.

**Yeast types differ in water, not in power.** Fresh (compressed) yeast is mostly water. Active dry yeast has had the water taken out, and instant yeast is dried finer and works a little harder per gram. Bakers use the ratio 3 : 1 : 0.75 by weight, fresh to active dry to instant.

**Baking powder is baking soda with its own acid.** Soda (sodium bicarbonate) only gives off gas when it meets an acid. Powder carries the acid with it. That is why 1 tsp of powder can be rebuilt as 1/4 tsp soda plus 1/2 tsp cream of tartar, and why soda is about three times as strong as powder.

## How to use it

1. In the **Butter** box, type an amount and choose the unit your recipe uses. Every other unit appears underneath, with the grams.
2. In the **Eggs** box, type how many eggs the recipe asks for and pick their size. You see the weight without the shell and the same weight in every other size.
3. If you have already cracked eggs, type the grams of beaten egg in **Or grams out of the shell** instead.
4. In the **Yeast** box, type the grams and choose the type you have. The other two types appear, with teaspoons for the dry ones.
5. In the last box, type teaspoons and pick which way you are swapping baking powder and baking soda.
6. Press **Copy all results** to paste the four answers into your notes.

## A worked example

An American brioche recipe asks for 3 extra-large eggs, 1 1/2 sticks of butter, 21 g of fresh yeast and 3 tsp of baking powder. You have large eggs, a 250 g block of butter, instant yeast and no baking powder.

- **Eggs:** one extra-large egg is 27 × 28.3495 ÷ 12 × 0.88 = 56.1 g, so three are **168.4 g**. A large egg is 49.9 g, so that is 168.4 ÷ 49.9 = **3.4 large eggs**. Crack 4 large eggs, beat them and weigh out 168 g.
- **Butter:** 1.5 × 113.4 g = **170.1 g**, which is also 12 tablespoons, 0.75 cup or 6 oz. Cut 170 g from the block.
- **Yeast:** 21 g fresh ÷ 3 = 7 g active dry, and 7 × 0.75 = **5.25 g instant**, about 1 2/3 tsp. (The tool shows it rounded to 5.3 g.)
- **Baking powder:** 3 tsp of powder becomes **3/4 tsp baking soda + 1 1/2 tsp cream of tartar**, mixed just before use.

## Checked with the tools

Every figure above was run in Node through the converter's own code, `src/lib/everyday/baking.ts`: `eggG()` gave 56.13 g for extra large and 49.90 g for large, so three extra-large eggs came to 168.4 g, or 3.4 large; `BUTTER_UNITS` turned 1.5 sticks into 170.1 g, 12 tablespoons, 0.75 cups and 6 oz; `yeastConv()` gave 7 g active dry and 5.25 g instant, and `fmtFrac()` showed 2 1/4 and 1 2/3 tsp; `powderToSoda(3)` gave 0.75 and 1.5 tsp. The chart below comes from the same `eggG()` function, by the script `scripts/blog-figures/baking-converter-guide.mjs`.

<!-- fig:eggs -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Out of the shell, a small egg is 37.4 g, medium 43.7 g, large 49.9 g, extra large 56.1 g and jumbo 62.4 g." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>One egg by US size class, in grams</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">One egg by US size class, in grams</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="191.6" y2="191.6" style="stroke:var(--line)"/><text x="52" y="195.6" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="151.1" y2="151.1" style="stroke:var(--line)"/><text x="52" y="155.1" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="110.7" y2="110.7" style="stroke:var(--line)"/><text x="52" y="114.7" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">70</text><line x1="106.8" x2="106.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="106.8" y="249" text-anchor="middle" style="fill:var(--muted)">Small</text><line x1="204.4" x2="204.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="204.4" y="249" text-anchor="middle" style="fill:var(--muted)">Medium</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">Large</text><line x1="399.6" x2="399.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="399.6" y="249" text-anchor="middle" style="fill:var(--muted)">Extra large</text><line x1="497.2" x2="497.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="497.2" y="249" text-anchor="middle" style="fill:var(--muted)">Jumbo</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">USDA size class</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Grams per egg</text><circle cx="106.8" cy="181.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="152.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="124" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="95.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="66.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="202.1" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="176.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="151.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="126.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="101" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">In the shell (minimum)</text><circle cx="247.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="258.4" y="40" style="fill:var(--muted)">Out of the shell (88%)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One egg in each US size class: the USDA minimum weight in the shell (a dozen divided by 12) and the 88% the converter counts as egg. Worked out with eggG() from the tool.</figcaption></figure>
<!-- /fig:eggs -->

Each step down in size takes about 6 g off the egg, so swapping sizes one for one drifts further the more eggs a recipe uses.

## Where it is used

- **Bread and enriched doughs.** Brioche, challah-style loaves and sweet buns use a lot of egg and butter, so a 10% error in either changes the dough's softness.
- **Scaling a recipe.** Halving a recipe that calls for 3 eggs is easy in grams and awkward in whole eggs.
- **Food science classes.** The egg sum is a neat lesson in unit conversion, and the soda swap shows an acid-base reaction in the kitchen.

## Common mistakes

- **Swapping egg sizes one for one.** Three medium eggs are about 131 g, not 150 g. Weigh beaten egg when a recipe has more than two.
- **Using fresh yeast weights for dry yeast.** Dry yeast is three times as strong by weight, so too much makes the dough rise fast and taste yeasty.
- **Replacing powder with soda in a recipe with no acid.** Soda needs buttermilk, yoghurt, lemon or another acid, or it tastes soapy and rises poorly.

## Questions people ask

**Why does the tool take 88% of the egg?** The shell and the thin skin under it are roughly an eighth of an egg's weight, so the converter keeps 88% as the part you cook with. Your own eggs may differ by a gram or two, which is why the grams box is there.

**Why do my 7 g yeast packets say 2 1/4 tsp?** Dry yeast weighs about 3.1 g a teaspoon, and 7 ÷ 3.1 is about 2.26.
