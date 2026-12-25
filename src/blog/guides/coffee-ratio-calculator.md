---
title: "What a coffee ratio like 1:16 means, and how it changes the strength of your cup"
seoTitle: "What does a 1:16 coffee ratio mean? Strength explained"
summary: "How brew ratios work, why weighing beats scoops, what the SCA Golden Cup of 55 g per litre means, and why espresso and cold brew ratios look so different."
tools: [coffee-ratio-calculator, recipe-scaler, kitchen-timers, baking-converter]
updated: 2026-12-06
sources:
  - "Specialty Coffee Association (SCA) Golden Cup standard: 55 g of coffee per litre of water (about 1:18), with a 10% range. Source: sca.coffee (brewing standards and Coffee Brewing Handbook). Not re-checked on the SCA site on 2026-12-05 because the site could not be reached from the build environment: check the official source. Method ratios, times and temperatures are common brewing-guide starting points, not rules."
---

Coffee recipes are often written as a ratio, such as 1:16, and it can be hard to tell at a glance whether that is strong or weak, or how to scale it for one mug or a full pot. This article explains what the numbers mean, how they relate to the strength you taste, and why the ratios for espresso and cold brew look so different from a filter recipe. The Coffee ratio calculator does the sums; this is the thinking behind them. To time the bloom and steep, use the [[kitchen-timers]]; to scale a whole breakfast for guests, try the [[recipe-scaler]]; and to turn cups and ounces into grams and millilitres, the [[baking-converter]].

## What it is

A brew ratio **1:R** means **R grams of water for every 1 gram of ground coffee**. Because 1 millilitre of water weighs about 1 gram, you can read it as millilitres too. So:

- water = coffee × R
- coffee = water ÷ R

**A bigger R is weaker.** 1:18 uses less coffee per cup than 1:15. It helps to turn the ratio into **grams of coffee per litre of water**, which is simply **1000 ÷ R**. At 1:16 that is 62.5 g per litre; at 1:18 it is 55.6 g.

The **SCA Golden Cup** standard from the Specialty Coffee Association is **55 g of coffee per litre**, about 1:18.2, with a range of 10% either side: roughly 1:16.5 to 1:20. It is a reference point from cupping research, not a rule. Many people like their filter coffee a little stronger, around 1:15 or 1:16.

**Strength and taste are two different things.** The ratio mostly sets how strong the cup is (how much coffee is dissolved in it). How much flavour is pulled out of the grounds, called **extraction**, depends on the grind size, water temperature and time. A cup can be strong but sour (under-extracted) or weak but bitter (over-extracted). Fix strength with the ratio; fix sour or bitter with grind and time.

**Weighing beats scoops** because a scoop of a light, large-bean roast weighs less than a scoop of a dark, dense one. The calculator gives a rough tablespoon count (about 5 g per level tablespoon) for days without a scale.

Two methods use the ratio differently:

- **Espresso** ratios (often 1:2) compare coffee in to **liquid out** of the machine, because you cannot easily measure the water that goes through the puck. 18 g in, 36 g out.
- **Cold brew** at 1:8 makes a **concentrate** that is meant to be diluted before drinking.

## How to use it

1. Pick a **Brew method**. Its usual starting ratio fills the **Ratio** box, and the hint shows the method's usual range.
2. Change the ratio if you like a stronger or lighter cup.
3. Under **I know the**, choose whether you are starting from grams of coffee, millilitres of water or a number of cups.
4. Type the amount, and your **Cup size** in ml if you chose cups.
5. Read the coffee and water amounts, the tablespoon estimate, the strength line and the brew time.
6. Press **Copy result** to keep the recipe.

## A worked example

**A litre of French press for four.** At 1:15, coffee = 1000 ÷ 15 = **66.7 g**, about 13 level tablespoons. That is 66.7 g per litre, stronger than the Golden Cup.

**One big mug of pour-over.** A 350 ml mug at 1:17 needs 350 ÷ 17 = **20.6 g** of coffee, about 4 tablespoons. That is 58.8 g per litre, within 10% of the Golden Cup.

**You only have 22 g of beans left.** At 1:17, water = 22 × 17 = **374 ml**: slightly more than one 350 ml mug.

**Cold brew.** 100 g of coarse coffee at 1:8 takes **800 ml** of water, a concentrate at 125 g per litre. Diluted 1:1 with water, the drink works out at 100 g in 1.6 litres, or 62.5 g per litre, close to a 1:16 filter cup. (The grounds soak up some water, so you will get a little less than 800 ml of concentrate.)

## Checked with the tools

Each amount above was run through `calc()` from `src/lib/everyday/coffee-ratio-calculator.ts`, the calculator's own code, by `scripts/blog-figures/coffee-ratio-calculator-guide.mjs`: 66.7 g and 13.3 tablespoons for the French press, 20.6 g and 58.8 g per litre for the mug, 374 ml for 22 g, and 800 ml and 125 g per litre for the cold brew, with the same strength wording the page shows. The chart plots grams per litre against the ratio, with each method's starting point and the SCA band.

<!-- fig:per-litre -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="Grams of coffee per litre fall as the ratio number rises. Starting points: Pour-over 1:16 = 63 g/L, French press 1:15 = 67 g/L, AeroPress 1:14 = 71 g/L, Cold brew 1:8 = 125 g/L, Moka pot 1:10 = 100 g/L." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Coffee per litre of water at each ratio</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Coffee per litre of water at each ratio</text><rect x="343.5" y="32" width="99.6" height="192" style="fill:var(--accent-soft)"/><text x="393.2" y="46" text-anchor="middle" style="fill:var(--muted)">±10 %</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="167.5" y2="167.5" style="stroke:var(--line)"/><text x="52" y="171.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="111.1" y2="111.1" style="stroke:var(--line)"/><text x="52" y="115.1" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="54.6" y2="54.6" style="stroke:var(--line)"/><text x="52" y="58.6" text-anchor="end" style="fill:var(--muted)">150</text><line x1="166.4" x2="166.4" y1="224" y2="228" style="stroke:var(--muted)"/><text x="166.4" y="241" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="224" y2="228" style="stroke:var(--muted)"/><text x="302" y="241" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="437.6" x2="437.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="437.6" y="241" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Ratio, 1 : (ml of water per g of coffee)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Coffee (g per litre)</text><line x1="58" x2="546" y1="161.9" y2="161.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="156.9" text-anchor="end" style="fill:var(--muted)">SCA Golden Cup, 55 g/L</text><path d="M58 35.8L64.8 43.3L71.6 50.2L78.3 56.7L85.1 62.7L91.9 68.2L98.7 73.4L105.4 78.3L112.2 82.8L119 87.1L125.8 91.1L132.6 94.9L139.3 98.5L146.1 101.9L152.9 105.1L159.7 108.2L166.4 111.1L173.2 113.8L180 116.4L186.8 118.9L193.6 121.3L200.3 123.6L207.1 125.8L213.9 127.9L220.7 129.9L227.4 131.8L234.2 133.6L241 135.4L247.8 137.1L254.6 138.8L261.3 140.3L268.1 141.9L274.9 143.3L281.7 144.7L288.4 146.1L295.2 147.4L302 148.7L308.8 149.9L315.6 151.1L322.3 152.3L329.1 153.4L335.9 154.5L342.7 155.5L349.4 156.6L356.2 157.6L363 158.5L369.8 159.5L376.6 160.4L383.3 161.2L390.1 162.1L396.9 163L403.7 163.8L410.4 164.6L417.2 165.3L424 166.1L430.8 166.8L437.6 167.5L444.3 168.2L451.1 168.9L457.9 169.6L464.7 170.2L471.4 170.8L478.2 171.5L485 172.1L491.8 172.7L498.6 173.2L505.3 173.8L512.1 174.4L518.9 174.9L525.7 175.4L532.4 175.9L539.2 176.4L546 176.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="329.1" cy="153.4" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="148.7" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="274.9" cy="143.4" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="112.2" cy="82.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="166.4" cy="111.1" r="4.5" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Coffee per litre of water for ratios from 1:6 to 1:24, worked out with calc() from the Coffee ratio calculator. Dots are its starting ratios for cold brew (1:8), moka pot (1:10), AeroPress (1:14), French press (1:15) and pour-over (1:16); the shaded band is the SCA Golden Cup range. Espresso is left out because its ratio counts liquid out, not water in.</figcaption></figure>
<!-- /fig:per-litre -->

## Where it is used

- **Home brewing.** One set of numbers works for a single mug or a pot, in any method.
- **Cafés and offices.** Writing recipes as ratios lets anyone scale a batch brewer up or down and get the same strength.
- **Buying coffee.** Grams per cup tell you how many cups a 250 g or 1 kg bag really makes.

## Common mistakes

- **Treating 1:16 and 16:1 the same.** Recipes put coffee first: 1 part coffee to 16 parts water.
- **Fixing sourness with more coffee.** Sour usually means under-extracted. Grind finer or brew longer first.
- **Using the espresso ratio for drip coffee.** 1:2 would be a sludge in a filter. Espresso ratios are about yield.
- **Drinking cold brew concentrate straight.** At 1:8 it is about twice as strong as filter coffee; dilute it.
- **Counting mugs as 240 ml.** Many mugs hold 300 to 400 ml. Measure yours once and type it in.

## Questions people ask

**Is 1:16 strong?** It is a little stronger than the SCA Golden Cup (62.5 against 55 g per litre) and a very common filter recipe.

**Should the ratio change for a dark roast?** Many people use slightly less dark roast or a coarser grind because it extracts faster and tastes stronger. Start at the method's ratio and adjust to taste.
