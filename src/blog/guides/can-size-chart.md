---
title: "What does a #10 can hold? Reading can numbers and cup sizes"
seoTitle: "What does a #10 can hold? Can numbers explained"
summary: "Why cans have numbers like #303 and #10, what each holds in cups and ml, and how to swap one size for another in a recipe."
tools: [can-size-chart, baking-converter, recipe-scaler, unit-converter]
updated: 2026-12-08
sources:
  - "Can sizes and usual cups and net weights follow the common US can-size chart used by food makers and cooking sites. Not re-opened on 2026-12-08: check the official source or the label on your can."
  - "Cups are US cups (236.588 ml); metric tins are matched by grams as if the food weighs about the same as water. Brand sizes differ by a few percent."
---

An old family recipe asks for "one #2 can of tomatoes", a catering pack says "#10", and the tin in your cupboard says 400 g. This guide explains where those numbers come from and how to swap one for another. When you want the sums done for you, the [[can-size-chart]] lists every size; to change butter or flour from cups to grams use [[baking-converter]], and to make the whole recipe bigger use [[recipe-scaler]].

## What it is

The "#" number is not a volume. It is a trade name for a can's dimensions, set long ago by American can makers. The number stands for a can's width and height in sixteenths of an inch. A "303" can is 3 3/16 inches across and 4 3/16 inches tall (written 303 x 406). That is why the number looks odd: it is a size code, and each code happens to hold a known amount of food.

The common ones, in US cups of food: the 8 oz can holds 1 cup, the #1 picnic about 1 1/4, the #300 about 1 3/4, the #303 about 2, the #2 about 2 1/2, the #2.5 about 3 1/2, the #3 cylinder about 5 3/4, the #5 about 7 and the #10 about 12 cups. Metric tins are named by the weight of food: a 400 g tin holds about 400 ml, and an 800 g tin about 800 ml, because most canned tomatoes, soups and beans weigh close to water for the same volume.

A pound of weight on the label is not the same as a measure of volume. A can of beans and a can of juice of the same size hold the same volume but weigh differently, which is why net weights are listed as ranges (a #303 is 15 to 17 oz).

## How to use it

1. Find the number on your can's label. If it only shows grams or ounces, pick the metric tin or the nearest weight.
2. In the tool choose the size and how many cans, and read cups, ml and fluid ounces.
3. To swap sizes, use "how many small cans equal a big one": it divides the big volume by the small one.
4. To cover a recipe amount, type it in cups, ml or fluid ounces: the page rounds the number of cans up and tells you what is left over.
5. Use Copy result to paste the numbers into your shopping list or recipe.

## A worked example

A soup recipe asks for 4 cups of canned tomatoes and you have 400 g tins. Four cups is 946 ml, so you need three 400 g tins (1,200 ml, which leaves 254 ml spare) or two 800 g tins. If you only have a #2.5 can (828 ml, about 3 1/2 cups), you are 118 ml short, about half a cup, so add a splash of water or stock. Going the other way, a #10 is about 2,839 ml, which equals 6.86 of the #300 cans or 7.1 of the 400 g tins. Buying one #10 for a big batch costs less per cup in many shops than seven small tins, but check the price per kilogram on the shelf label.

## Checked with the tools

Every volume above was worked out with the tool's own code (`src/lib/everyday/can-size-chart.ts`): `volume()` for the cups and ml, `equal()` for 6.86 and 7.1, and `cansFor()` for the cans needed and the leftover. The chart asks `cansFor()` how many cans cover recipe amounts from 1 to 9 cups for three sizes. Cans are always rounded up, so each line steps; the bigger can needs fewer cans but the leftover can be large.

<!-- fig:cans -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For 4 cups you need 3 of the #303 cans, 2 of the #2.5 or 3 of the 400 g tins." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cans to buy for a recipe amount</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cans to buy for a recipe amount</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6</text><line x1="119" x2="119" y1="252" y2="256" style="stroke:var(--muted)"/><text x="119" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="241" x2="241" y1="252" y2="256" style="stroke:var(--muted)"/><text x="241" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="363" x2="363" y1="252" y2="256" style="stroke:var(--muted)"/><text x="363" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="485" x2="485" y1="252" y2="256" style="stroke:var(--muted)"/><text x="485" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Amount the recipe needs (US cups)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cans to buy</text><path d="M58 218.3L73.3 218.3L88.5 218.3L103.8 218.3L119 184.7L134.3 184.7L149.5 184.7L164.8 184.7L180 184.7L195.3 184.7L210.5 184.7L225.8 184.7L241 151L256.3 151L271.5 151L286.8 151L302 151L317.3 151L332.5 151L347.8 151L363 117.3L378.3 117.3L393.5 117.3L408.8 117.3L424 117.3L439.3 117.3L454.5 117.3L469.8 117.3L485 83.7L500.3 83.7L515.5 83.7L530.8 83.7L546 83.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 218.3L73.3 218.3L88.5 218.3L103.8 218.3L119 218.3L134.3 218.3L149.5 218.3L164.8 218.3L180 218.3L195.3 218.3L210.5 184.7L225.8 184.7L241 184.7L256.3 184.7L271.5 184.7L286.8 184.7L302 184.7L317.3 184.7L332.5 184.7L347.8 184.7L363 184.7L378.3 184.7L393.5 184.7L408.8 184.7L424 151L439.3 151L454.5 151L469.8 151L485 151L500.3 151L515.5 151L530.8 151L546 151" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 218.3L73.3 218.3L88.5 218.3L103.8 184.7L119 184.7L134.3 184.7L149.5 184.7L164.8 184.7L180 184.7L195.3 184.7L210.5 151L225.8 151L241 151L256.3 151L271.5 151L286.8 151L302 151L317.3 117.3L332.5 117.3L347.8 117.3L363 117.3L378.3 117.3L393.5 117.3L408.8 117.3L424 83.7L439.3 83.7L454.5 83.7L469.8 83.7L485 83.7L500.3 83.7L515.5 50L530.8 50L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">#303 (2 cups)</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">#2.5 (3.5 cups)</text><line x1="311.6" x2="323.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="327.6" y="40" style="fill:var(--muted)">400 g tin</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From cansFor() in the can size chart: cans are always rounded up, so the lines step. A bigger can needs fewer cans but leaves more over.</figcaption></figure>
<!-- /fig:cans -->

## Where it is used

- **Home cooking.** Old recipes, church-hall cookbooks and family cards still say "one #2 can".
- **Catering and meal prep.** Food service buys #10 cans, which hold about 12 cups, so a recipe for 50 may use two or three.
- **Food banks and pantries.** Volunteers who sort and portion donated food use can sizes to count servings.
- **Camping and emergency stores.** Planning meals by volume needs a quick can-to-cups guide.

## Common mistakes

- **Treating the # number as ounces.** A #2 is about 20 oz, not 2. Look up the code.
- **Forgetting the liquid.** The cup figure is for the whole can, liquid included. If the recipe says "drained", measure after draining.
- **Mixing US and metric cups.** A US cup is 236.6 ml; a metric cup (used in Australia, for example) is 250 ml. The difference adds up over a big recipe.
- **Trusting weight for volume.** Heavy foods such as pumpkin purée weigh more than the same volume of juice. Use the volume line when a recipe measures in cups.
- **Rounding down.** If you need 3 cups, a can that holds 2 3/4 leaves you short. Round the number of cans up.

## Questions people ask

**Is a #303 can the same as a 16 oz can?** Roughly. The #303 holds about 2 cups (473 ml), and labels run from 15 to 17 oz depending on the food.

**How many cups are in a 28 oz can?** A 28 oz can is usually the #2.5 or the 800 g tin, about 3 1/2 cups (about 800 ml). Check the label.

**Why are there so many sizes?** The sizes grew as makers matched cans to foods: small ones for sauces and soups, medium for vegetables and fruit, large for catering.
