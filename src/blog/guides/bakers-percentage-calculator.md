---
title: "Baker's percentages explained: why flour is always 100% and how to count a starter"
seoTitle: "Baker's percentages explained: why flour is 100%"
summary: "Why bakers count everything against the flour, what 70% hydration means, why the percentages add up to more than 100, and how to count a sourdough starter."
tools: [bakers-percentage-calculator, recipe-scaler, cups-to-grams, pizza-dough-calculator]
updated: 2026-12-06
sources:
  - "Baker's percentage is the standard bakers' convention: every ingredient is written as a percent of the total flour weight, with flour as 100%. The arithmetic (flour = dough weight divided by the sum of percentages; starter flour = starter divided by 1 + starter hydration) is fibub's own working, checked with worked numbers below. Typical values quoted (hydration 60 to 80%, salt about 2%) are common baking practice, not an official standard."
---

Bread recipes from bakeries look odd at first: flour 100%, water 75%, salt 2%, and a total of 185%. This way of writing, baker's percentage, lets a baker turn one formula into two loaves or two hundred. This article explains the idea, what "hydration" tells you about a dough before you touch it, and how to count a sourdough starter so the dough comes out as wet as you meant. For everyday recipes that are not written in percentages, use the [[recipe-scaler]]; to turn cups into grams first, try [[cups-to-grams]]; and for pizza with its own ball sizes, open the [[pizza-dough-calculator]].

## What it is

**Baker's percentage** writes every ingredient as a share of the **total flour weight**, and the flour is always 100%. So:

ingredient grams = flour grams × ingredient percent ÷ 100

With 500 g of flour, 2% salt is 10 g and 70% water is 350 g. Because everything is measured against the flour and not against the whole dough, the percentages add up to more than 100. The total is the dough weight as a share of the flour.

To work backwards from the dough you want, divide by that total:

flour = dough weight ÷ (sum of percentages ÷ 100)

**Hydration** is the water percentage. It is the quickest way to know how a dough will behave:

- **Around 60 to 65%**: stiff, easy to shape, a close crumb, as in sandwich loaves.
- **Around 70 to 75%**: soft and a little sticky, the usual range for crusty country loaves.
- **80% and above**: slack and wet, with an open, holey crumb, as in ciabatta. Folded, not kneaded.

Wholemeal and strong flours drink more water than plain white.

**A sourdough starter is flour and water too.** A starter "at 100% hydration" is equal weights of each, so 100 g of it holds 50 g of flour and 50 g of water. In general:

starter flour = starter ÷ (1 + starter hydration ÷ 100)

If you add the starter on top of a dough that already has all its water, the real hydration changes. The calculator counts the starter as part of the total flour and water, then tells you how much fresh flour and water to add alongside it, so the hydration you typed is the hydration you get.

## How to use it

1. Open the [[bakers-percentage-calculator|bread formula calculator]] and choose to scale by total dough, number of loaves or flour weight.
2. Type the weight, or the number of loaves and the dough for each.
3. Type the hydration, salt and yeast percentages.
4. For sourdough, type the starter as a percent of total flour and the starter's own hydration.
5. Add other ingredients, one per line, such as `seeds 8`.
6. Read the table: the full amounts and, with a starter, the "Add to dough" column of what to weigh in.

## A worked example

Two sourdough loaves of 900 g each: 75% water, 2% salt, no yeast, a 25% starter at 100% hydration, and 8% mixed seeds.

- **Total:** 100 + 75 + 2 + 8 = **185%**. The starter is already inside the flour and water, so it is not added again.
- **Flour:** 1,800 g ÷ 1.85 = **973 g**. Water 75% = **730 g**, salt 2% = **19.5 g**, seeds 8% = **78 g**.
- **Starter:** 25% of 973 g = **243 g**, holding **122 g** of flour and **122 g** of water.
- **Add to dough:** 973 − 122 = **851 g** of flour and 730 − 122 = **608 g** of water, plus the 243 g of starter, the salt and the seeds.

If you had instead made a plain 75% dough from 973 g of flour and then stirred the 243 g of starter in on top, the dough would weigh 2,043 g and its real hydration would be **77.8%**: noticeably wetter than planned.

## Checked with the tools

Every number above came from the calculator's own `fromDough()`, `fromFlour()` and `totalPct()` in `src/lib/everyday/bakers-percentage-calculator.ts`, run in Node and rounded the way the page rounds (whole grams, 0.1 g under 20 g). The chart uses the same functions on a 1,000 g dough at 70% hydration and asks how wet the finished dough really is as the starter grows.

<!-- fig:starter -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Folded in, the dough stays at 70%. Added on top, a 40% liquid starter lifts it to 75.0% and a stiff one drops it to 65.8%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Real hydration of a 70% dough as the starter grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Real hydration of a 70% dough as the starter grows</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">65</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Starter (% of total flour)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Water as % of all flour</text><path d="M58 151L70.2 151L82.4 151L94.6 151L106.8 151L119 151L131.2 151L143.4 151L155.6 151L167.8 151L180 151L192.2 151L204.4 151L216.6 151L228.8 151L241 151L253.2 151L265.4 151L277.6 151L289.8 151L302 151L314.2 151L326.4 151L338.6 151L350.8 151L363 151L375.2 151L387.4 151L399.6 151L411.8 151L424 151L436.2 151L448.4 151L460.6 151L472.8 151L485 151L497.2 151L509.4 151L521.6 151L533.8 151L546 151" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 151L70.2 149.5L82.4 148L94.6 146.6L106.8 145L119 143.6L131.2 142.2L143.4 140.8L155.6 139.4L167.8 138L180 136.6L192.2 135.2L204.4 133.8L216.6 132.5L228.8 131.2L241 129.9L253.2 128.6L265.4 127.3L277.6 126L289.8 124.7L302 123.4L314.2 122.2L326.4 121L338.6 119.8L350.8 118.6L363 117.4L375.2 116.2L387.4 114.9L399.6 113.8L411.8 112.6L424 111.5L436.2 110.3L448.4 109.2L460.6 108.1L472.8 107L485 105.9L497.2 104.7L509.4 103.7L521.6 102.6L533.8 101.5L546 100.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 151L70.2 152.3L82.4 153.6L94.6 154.9L106.8 156.3L119 157.6L131.2 158.8L143.4 160L155.6 161.2L167.8 162.4L180 163.6L192.2 164.8L204.4 165.9L216.6 167.2L228.8 168.3L241 169.4L253.2 170.5L265.4 171.6L277.6 172.6L289.8 173.7L302 174.7L314.2 175.8L326.4 176.9L338.6 177.9L350.8 178.9L363 179.9L375.2 180.8L387.4 181.8L399.6 182.8L411.8 183.7L424 184.6L436.2 185.6L448.4 186.6L460.6 187.5L472.8 188.4L485 189.2L497.2 190.1L509.4 191L521.6 191.8L533.8 192.7L546 193.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Starter folded in (the tool)</text><line x1="285.6" x2="297.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="301.6" y="40" style="fill:var(--muted)">100% starter added on top</text><line x1="491.6" x2="503.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="507.6" y="40" style="fill:var(--muted)">50% starter added on top</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Water as a percent of all the flour in a 70% dough, when the starter's own flour and water are taken off the mix (solid) and when the starter is simply added to an unchanged dough (dashed, for a 100% and a 50% hydration starter). Worked out with the tool's own fromDough() and fromFlour().</figcaption></figure>
<!-- /fig:starter -->

When the starter is folded in, the line stays flat at 70%. Added on top, a liquid starter makes the dough wetter and a stiff 50% starter makes it drier, by up to 5 points at a 40% starter (75% and about 66%). While checking this we found that a starter larger than the formula's water allows (for example 160% of 100%-hydration starter at 70% hydration) made the page show a negative amount of water to add; it now says the formula cannot work and why.

## Where it is used

- **Bakeries** scale one formula from a test batch to a full day's production by changing only the flour weight.
- **Home bakers** compare recipes from different books at a glance by their hydration and salt.
- **Pizza shops** set dough ball weights and work back to the flour.

## Common mistakes

- **Taking percentages of the total dough.** Salt at 2% of the flour is not 2% of the dough. Always work from the flour.
- **Forgetting the starter's water.** A big liquid starter can add several points of hydration if it is not counted.
- **Counting only the main flour.** In a mix of 80% white and 20% rye, the two together are the 100%.
- **Mixing yeast types.** Percentages written for fresh yeast are about two and a half to three times those for instant dry yeast.

## Questions people ask

**Why do some recipes give the starter as a percent of the final-mix flour?** It is an older habit. Both work, but the numbers differ, so check which one a recipe uses before copying it.

**Does hydration include milk?** Strictly it means water, but many bakers count the water in milk (about 87%) too.
