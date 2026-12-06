---
title: "How much yeast for a cold rise? Pizza dough hydration and yeast explained"
seoTitle: "How much yeast for a cold rise? Dough hydration explained"
summary: "Why pizza recipes are written as percentages of flour, what hydration means, why a long cold rise needs little yeast, and how dry and fresh yeast compare."
tools: [pizza-dough-calculator, bakers-percentage-calculator, oven-temperature, recipe-scaler]
updated: 2026-12-06
sources:
  - "Style presets (ball weights of 250, 280 and 450 g; hydration 62, 62 and 70%; salt 2.8, 2 and 2%; oil 0, 2 and 3%) are typical home-baking formulas written by fibub, not official specifications. Neapolitan pizza has its own protected specification: check it if you need to follow it."
  - "Yeast by rise time and temperature is fibub's own rule of thumb, not a standard: instant dry yeast % = 2.4 divided by (hours x 2 to the power of (temperature in C minus 20) / 10), kept between 0.02% and 2%. It gives about 0.3% for 24 hours at 4 C and 0.1% for 24 hours at 20 C. Active dry yeast is shown as 1.25 times and fresh yeast as 3 times the instant dry amount, the usual conversion ratios."
---

Flour, water, salt and yeast can make a crisp thin base or a soft, airy one; the difference is in the ratios and in time. This article explains the ideas behind the pizza dough calculator: why bakers write recipes as percentages, what "hydration" means, and why a dough that rises for two days in the fridge needs a pinch of yeast while a same-day dough needs much more. For the percentage method in any bread, see the [[bakers-percentage-calculator]]; to convert a recipe's oven setting, use [[oven-temperature]]; and to scale a sauce or topping recipe to match, try the [[recipe-scaler]].

## What it is

**Baker's percentages.** Every ingredient is written as a percent of the **flour**, which is always 100%. A dough of 100% flour, 65% water and 2.8% salt means 65 g of water and 2.8 g of salt for every 100 g of flour. The benefit is that the recipe does not change with the batch size: the same percentages make one pizza or forty.

To go from a target dough weight to grams, add up all the percentages and divide:

flour = total dough weight ÷ (sum of percentages ÷ 100)

then each ingredient = flour × its percentage ÷ 100.

**Hydration** is the water percentage. Around 60% gives a firm dough that is easy to stretch; 65 to 70% is softer and makes bigger bubbles; pan pizzas go higher still. Strong, high-protein flour soaks up more water than plain flour, so the same hydration feels different with different flours.

**Yeast and time.** Yeast is alive. It eats sugars in the flour and gives off the gas that raises the dough, and its speed depends strongly on temperature. A common rule of thumb is that it works about twice as fast for every 10 °C warmer. So what matters is roughly **yeast × time × speed**. The calculator turns that into its own rule of thumb (not a standard):

instant dry yeast % = 2.4 ÷ (hours × 2^((T − 20) ÷ 10))

where T is the dough temperature in °C. Double the time and you halve the yeast; drop 10 °C and you double it. A fridge (about 4 °C) slows yeast to roughly a third of its room-temperature speed, which is why a cold, slow rise uses so little and has time to build flavour.

**Yeast types.** Instant dry yeast is the reference. Active dry yeast is less concentrated, so the calculator shows 1.25 times as much; fresh (cake) yeast is mostly water, so it shows 3 times as much.

## How to use it

1. Choose a **Style**: New York, Neapolitan or Pan. Each fills in a ball weight, hydration, salt, oil, sugar and a 24-hour fridge rise.
2. Type the **Number of dough balls** and the **Weight of each ball (g)**.
3. Adjust **Hydration**, **Salt %**, **Oil %** and **Sugar %** to your own recipe.
4. Set **Rise time (hours)**, **Temperature while it rises** and the unit, and your **Yeast type**.
5. Read the table of grams and percentages, and the working line under it. **Copy recipe** puts it on your clipboard.

## A worked example

Six pizzas for a party, each from a 260 g ball: **1,560 g of dough**. The recipe is 65% water and 2.8% salt, no oil or sugar, rising **48 hours in a 4 °C fridge**.

- Yeast: 2.4 ÷ (48 × 2^(−1.6)) = 2.4 ÷ 15.8 ≈ **0.15%** instant dry.
- Percentages: 100 + 65 + 2.8 + 0.15 = 167.95%.
- Flour = 1,560 ÷ 1.6795 = **929 g**; water = 929 × 0.65 = **604 g**; salt = **26 g**; instant yeast = **1.4 g**.

Plans change and the dough must be ready tonight: **8 hours at 22 °C**. Now the yeast is 2.4 ÷ (8 × 2^0.2) ≈ **0.26%**, so **2.4 g** of instant yeast with 928 g of flour and 603 g of water, about 1.7 times the yeast for a sixth of the time. With fresh yeast it is three times that, **7.3 g**.

## Checked with the tools

The grams and percentages came from the calculator's own code (`src/lib/everyday/pizza-dough-calculator.ts`) in Node: `recipe()` gave 929 g flour, 604 g water, 26 g salt and 1.4 g yeast at 0.15% for the cold rise, and 928 g, 603 g and 2.4 g at 0.26% for the warm one, 7.3 g as fresh yeast. The chart plots `idyPercent()`, the same rule the page uses, for rise times from 6 to 72 hours.

<!-- fig:yeast -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 24 hours the rule gives 0.30% at 4 °C, 0.10% at 20 °C and 0.07% at 25 °C." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Instant yeast for the rise, by time and temperature</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Instant yeast for the rise, by time and temperature</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="174.3" y2="174.3" style="stroke:var(--line)"/><text x="52" y="178.3" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="96.6" y2="96.6" style="stroke:var(--line)"/><text x="52" y="100.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="102.4" x2="102.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="102.4" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="191.1" x2="191.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="191.1" y="269" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="279.8" x2="279.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="279.8" y="269" text-anchor="middle" style="fill:var(--muted)">36</text><line x1="368.5" x2="368.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="368.5" y="269" text-anchor="middle" style="fill:var(--muted)">48</text><line x1="457.3" x2="457.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="457.3" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">72</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Rise time (hours)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Instant dry yeast (% of flour)</text><path d="M58 63.5L65.4 90.6L72.8 110.8L80.2 126.4L87.6 138.9L95 149.3L102.4 157.8L109.8 165L117.2 171.2L124.5 176.6L131.9 181.3L139.3 185.5L146.7 189.2L154.1 192.5L161.5 195.4L168.9 198.2L176.3 200.6L183.7 202.9L191.1 204.9L198.5 206.8L205.9 208.5L213.3 210.2L220.7 211.6L228.1 213L235.5 214.2L242.8 215.5L250.2 216.7L257.6 217.8L265 218.7L272.4 219.7L279.8 220.6L287.2 221.4L294.6 222.3L302 222.9L309.4 223.7L316.8 224.5L324.2 225.1L331.6 225.7L339 226.4L346.4 226.8L353.8 227.4L361.2 227.9L368.5 228.4L375.9 229L383.3 229.3L390.7 229.8L398.1 230.2L405.5 230.7L412.9 231L420.3 231.5L427.7 231.8L435.1 232.1L442.5 232.6L449.9 232.9L457.3 233.2L464.7 233.5L472.1 233.8L479.5 234.1L486.8 234.3L494.2 234.6L501.6 234.9L509 235.1L516.4 235.4L523.8 235.7L531.2 235.8L538.6 236.2L546 236.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 189.8L65.4 198.7L72.8 205.4L80.2 210.5L87.6 214.7L95 218.1L102.4 220.9L109.8 223.3L117.2 225.4L124.5 227.1L131.9 228.7L139.3 230.1L146.7 231.3L154.1 232.4L161.5 233.4L168.9 234.3L176.3 235.1L183.7 235.8L191.1 236.5L198.5 237.1L205.9 237.7L213.3 238.2L220.7 238.6L228.1 239.1L235.5 239.6L242.8 240L250.2 240.3L257.6 240.7L265 241L272.4 241.3L279.8 241.6L287.2 241.9L294.6 242.2L302 242.4L309.4 242.7L316.8 242.8L324.2 243.1L331.6 243.3L339 243.5L346.4 243.8L353.8 243.9L361.2 244.1L368.5 244.2L375.9 244.4L383.3 244.5L390.7 244.7L398.1 244.9L405.5 245L412.9 245.2L420.3 245.2L427.7 245.3L435.1 245.5L442.5 245.6L449.9 245.6L457.3 245.8L464.7 245.9L472.1 245.9L479.5 246.1L486.8 246.3L494.2 246.3L501.6 246.4L509 246.4L516.4 246.6L523.8 246.6L531.2 246.7L538.6 246.7L546 246.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 208L65.4 214.4L72.8 219.1L80.2 222.6L87.6 225.6L95 228.1L102.4 230.1L109.8 231.6L117.2 233.2L124.5 234.4L131.9 235.5L139.3 236.5L146.7 237.4L154.1 238.2L161.5 238.8L168.9 239.4L176.3 240L183.7 240.5L191.1 241L198.5 241.4L205.9 241.9L213.3 242.2L220.7 242.5L228.1 242.8L235.5 243.1L242.8 243.5L250.2 243.8L257.6 244.1L265 244.2L272.4 244.5L279.8 244.7L287.2 244.9L294.6 245L302 245.2L309.4 245.5L316.8 245.6L324.2 245.8L331.6 245.9L339 245.9L346.4 246.1L353.8 246.3L361.2 246.4L368.5 246.6L375.9 246.6L383.3 246.7L390.7 246.9L398.1 246.9L405.5 247L412.9 247.2L420.3 247.2L427.7 247.3L435.1 247.3L442.5 247.5L449.9 247.5L457.3 247.6L464.7 247.6L472.1 247.8L479.5 247.8L486.8 247.8L494.2 248L501.6 248L509 248.1L516.4 248.1L523.8 248.1L531.2 248.3L538.6 248.3L546 248.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">4 °C (fridge)</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">20 °C</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="255.6" y="40" style="fill:var(--muted)">25 °C</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Instant dry yeast as a percent of flour from the calculator's idyPercent() rule, fibub's own rule of thumb (not a standard), for rises of 6 to 72 hours at three temperatures.</figcaption></figure>
<!-- /fig:yeast -->

Each curve halves when the time doubles, and the fridge curve sits about three times above the 20 °C one. Below about 0.05% the amounts get too small to weigh on a kitchen scale, which is why long warm rises are hard to get right at home.

## Where it is used

- **Home pizza nights.** Plan the dough a day or two ahead and know exactly what to weigh.
- **Pizzerias and food trucks.** Kitchens write their dough in percentages so a batch can be scaled to the day's orders.
- **Bread baking in general.** The same percentages and yeast rule apply to focaccia, rolls and flatbreads.

## Common mistakes

- **Measuring yeast by the spoon.** At 1 to 2 g, a spoon is too rough. Use a scale that reads 0.1 g, or weigh a larger amount and divide it.
- **Ignoring dough temperature.** Warm water or a hot kitchen can make the dough much warmer than the room, and the rise much faster.
- **Swapping yeast types one for one.** Fresh yeast is about three times the weight of instant; active dry about 1.25 times.
- **Using cold dough straight from the fridge.** Give it about an hour at room temperature before stretching.

## Questions people ask

**What happens if I use too much yeast?** The dough rises too fast, may collapse, and tastes of yeast. Halve it, or shorten the rise.

**Can I freeze the dough balls?** Yes. Many bakers shape and freeze them once the rise is done, then thaw them in the fridge overnight and bring to room temperature before baking.
