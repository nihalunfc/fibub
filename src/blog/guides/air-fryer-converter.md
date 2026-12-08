---
title: "Why food cooks faster in an air fryer, and how to adapt recipes"
seoTitle: "Why Air Fryers Cook Faster Than Ovens"
summary: "An air fryer is a small oven with a fast fan. See why it needs less heat and time than an oven, how to adapt recipes, and what to check before serving."
tools: [air-fryer-converter, oven-temperature, recipe-scaler, kitchen-timers]
updated: 2026-12-08
sources:
  - "The air fryer rule (about 25 °F or 20 °C lower and about 20% less time) is a widely quoted rule of thumb, in fibub's own words; not re-opened on 2026-12-08. Check the official source: your air fryer's manual and the recipe."
  - "165 °F (74 °C) as the safe inside temperature for chicken: the usual US food safety guidance, not re-opened on 2026-12-08; check the official source (USDA, Food Standards Agency)."
  - "Food-by-food time cuts are fibub's own rounded rules of thumb."
---

Most recipes are still written for a normal oven, but a basket air fryer is a much smaller box with a fan blowing hot air at the food. That is why the same dish needs a lower dial and a shorter cook. This guide explains the reason, so you can adapt a recipe with some judgement instead of by rote. When you only need the temperature in another scale, the [[oven-temperature]] tool does it; the [[air-fryer-converter]] applies the usual rule to a recipe, the [[recipe-scaler]] changes how many servings it makes, and [[kitchen-timers]] counts down while it cooks.

## What it is

An oven heats the air around food slowly and the surface of the food loses moisture bit by bit. An air fryer has three differences.

- **Small space.** The heating element is only a few centimetres from the food, so the heat arrives quickly.
- **Fast air.** A fan moves the hot air across the food, which strips away the thin cold layer next to its surface and speeds up both cooking and browning. A fan-assisted oven does this in a milder way.
- **Open basket.** Food sits in a single layer with air passing underneath, which is why chips and wings crisp without a lot of oil.

The result is that a recipe written for a conventional oven usually works at about 25 °F (20 °C) lower and in about 20% less time. Foods that crisp and brown, such as vegetables and frozen snacks, tend to need a bigger cut in time, while small bakes need less. A recipe already written for a fan oven has some of this built in, so the heat drop is smaller.

## How to use it

1. Read the oven temperature and time from the recipe.
2. Enter them in the converter, choose the food and tick fan oven if the recipe says so.
3. Preheat the air fryer for a few minutes if its manual says to.
4. Cook in a single layer, shaking or turning at the check time.
5. Test with a knife, a skewer or a thermometer before serving.

## A worked example

A tray of roast potatoes says 200 °C for 30 minutes.

- The general rule: 200 − 20 = 180 °C, and 30 × 0.8 = 24 minutes, with a first look at 18 minutes.
- For roast vegetables the cut is bigger, 30 × 0.7 = 21 minutes.
- Frozen chips at 220 °C for 20 minutes become 200 °C for 15 minutes.
- A 40 minute vegetable roast at 180 °C becomes 160 °C for 28 minutes.
- A recipe for a fan oven at 200 °C for 30 minutes becomes 190 °C for 24 minutes, because only 10 °C comes off.

## Checked with the tools

The numbers above were run through the converter's own code (`src/lib/everyday/air-fryer-converter.ts`) in Node and match: 180 °C and 24 minutes for the general rule, 200 °C and 15 minutes for the frozen chips, 160 °C and 28 minutes for the 40 minute roast, and 190 °C for the fan-oven recipe. The chart plots the same function for oven times from 5 to 60 minutes.

<!-- fig:time -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 30 minute oven recipe becomes 24 minutes with the general rule and 21 minutes for roast vegetables; 60 minutes becomes 48 and 42." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Air fryer minutes for an oven time</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Air fryer minutes for an oven time</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Oven time (minutes)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Air fryer time (minutes)</text><path d="M98.7 235.2L139.3 218.3L180 201.5L220.7 184.7L261.3 167.8L302 151L383.3 117.3L464.7 83.7L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:true"/><path d="M98.7 238.5L139.3 225.1L180 211.6L220.7 198.1L261.3 184.7L302 171.2L383.3 144.3L464.7 117.3L546 90.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M98.7 238.5L139.3 228.4L180 215L220.7 204.9L261.3 191.4L302 181.3L383.3 157.7L464.7 134.2L546 110.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:true"/><text x="74" y="40" style="fill:var(--muted)">Same as oven</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">General rule</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">Roast vegetables</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Air fryer time against oven time for the general rule (20% less) and roast vegetables (30% less), from the converter's own code. The dashed line is "same as the oven".</figcaption></figure>
<!-- /fig:time -->

Both lines are straight, because the time is a fixed share of the oven time. The saving grows with longer recipes: a 60 minute recipe saves 12 minutes under the general rule but 18 for vegetables. These are rules of thumb, not measurements of any particular air fryer.

## Where it is used

- **Weeknight cooking**, to reheat or cook small portions without heating a full oven.
- **Frozen foods**, where the package times are for ovens.
- **Student and small kitchens** that have an air fryer but no oven.
- **Meal prep**, for vegetables and chicken pieces in batches.

## Common mistakes

- **Overfilling the basket.** Food touching food steams instead of crisping. Cook in batches.
- **Not checking early.** Models differ. Look at the check time and adjust.
- **Skipping the thermometer.** Chicken must reach 165 °F (74 °C) inside, whatever the outside looks like.
- **Using loose, light food.** Small herbs or paper can blow around in the fan. Weigh them down.
- **Going above the maximum.** If the answer is over what your air fryer reaches, use its highest setting and add a few minutes.

## Questions people ask

**Do I preheat?** Many makers say a few minutes helps crisping; some models do not need it. Follow your manual.

**Can I convert baking?** Small bakes work if the pan fits the basket. Check early and cover with foil when the top browns first.

**Why does my food come out dry?** The time is too long for your model. Start with a bigger cut and add time.
