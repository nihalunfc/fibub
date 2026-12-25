---
title: "How many outfits can a small wardrobe make? The counting behind a capsule"
seoTitle: "How many outfits a capsule wardrobe really makes"
summary: "Why a dozen well-matched clothes can give 90 outfits, which piece adds the most when you buy one more, and how to build a capsule that works in every season."
tools: [capsule-wardrobe-planner, cost-per-wear, clothing-size-converter, packing-list-maker]
updated: 2026-12-08
sources:
  - "Outfit count is plain counting (the multiplication rule): (tops x bottoms + dresses) x shoes x (layers + 1). Seasonal starter lists are fibub's own suggestions, not a standard."
---

A capsule wardrobe is a short list of clothes that all go with each other. Because every top works with every bottom, the number of outfits grows much faster than the number of pieces, and that is why people with small wardrobes rarely feel they have nothing to wear. This guide explains the counting, shows which purchase adds the most outfits, and covers the mistakes that make a capsule feel smaller than it is. To count your own pieces and print a starter list, use the [[capsule-wardrobe-planner|outfit counter and capsule checklist]]. When you decide what to buy, [[cost-per-wear]] shows what each piece costs per wear, and before a trip the [[packing-list-maker]] turns the same idea into a suitcase.

## What it is

The idea rests on one rule from counting: when you choose one thing from each of several groups, the number of combinations is the product of the group sizes. With 5 tops and 3 bottoms there are 5 × 3 = 15 pairs. Each pair can go with either of 2 pairs of shoes, so 15 × 2 = 30 complete outfits.

Two more parts finish the formula:

- **Dresses and jumpsuits** are a whole outfit in one piece, so they add to the top-and-bottom pairs rather than multiplying them: (tops × bottoms + dresses).
- **Layers** such as jackets, cardigans or blazers are optional. Each outfit can be worn with any one layer or with none, so the count multiplies by (layers + 1).

Put together:

outfits = (tops × bottoms + dresses) × shoes × (layers + 1)

The "+ 1" matters: 2 layers give three choices, counting no layer.

The rule has one big condition: every piece has to go with every other. That is what a colour palette does for a capsule. If two of your tops clash with one of your bottoms, the real number is lower than the formula says.

## How to use it

1. Count the pieces you wear now, by kind: tops, bottoms, one-piece outfits, shoes and layers. Leave out anything that does not go with the rest.
2. Type them into the counter and read the total. The working line shows the multiplication.
3. Pick the season and look at the starter checklist. Tick what you already own.
4. Change the numbers to match what you would actually wear, then press the button that copies the list's numbers into the counter.
5. Try adding one piece of each kind in turn and watch which adds the most.
6. Print the list or copy it as text to take shopping.

## A worked example

Start with 12 pieces: 5 tops, 3 bottoms, no dresses, 2 pairs of shoes and 2 layers.

- Pairs: 5 × 3 = 15.
- With shoes: 15 × 2 = 30.
- With layers: 30 × (2 + 1) = 90 outfits.

Now suppose you can buy one more piece. A sixth top gives (6 × 3) × 2 × 3 = 108, so 18 more. A fourth bottom gives (5 × 4) × 2 × 3 = 120, so 30 more. A third layer gives 15 × 2 × 4 = 120, also 30 more. A third pair of shoes gives 15 × 3 × 3 = 135, so 45 more.

The best single buy is the group that is smallest relative to the others, because adding one item multiplies everything else. Here, a third bottom is three times as useful as a sixth top.

## Checked with the tools

All of the numbers above come from `outfits()` in `src/lib/everyday/capsule-wardrobe-planner.ts`, the same function the planner page runs, called in Node from the chart script. It gave 90 for the starting wardrobe and 108, 120, 120 and 135 when one top, bottom, layer or pair of shoes was added. The tool's tests check the 90 and the 96 you get from adding one dress ((15 + 1) × 2 × 3).

The chart adds up to five pieces of one kind at a time to the same 12-piece start.

<!-- fig:adds -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Outfits from outfits(): starting at 90. Adding 5 bottoms gives 240, 5 pairs of shoes 315, 5 layers 240, 5 tops 180." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Outfits as you add pieces to 5 tops, 3 bottoms, 2 shoes, 2 layers</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Outfits as you add pieces to 5 tops, 3 bottoms, 2 shoes, 2 layers</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="210.3" y2="210.3" style="stroke:var(--line)"/><text x="52" y="214.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="148.7" y2="148.7" style="stroke:var(--line)"/><text x="52" y="152.7" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Pieces added of one kind</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Outfits</text><path d="M58 216.5L155.6 198L253.2 179.5L350.8 161L448.4 142.5L546 124" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 216.5L155.6 188.8L253.2 161L350.8 133.3L448.4 105.5L546 77.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 216.5L155.6 198L253.2 179.5L350.8 161L448.4 142.5L546 124" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 216.5L155.6 205.4L253.2 194.3L350.8 183.2L448.4 172.1L546 161" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Add bottoms</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="179.2" y="40" style="fill:var(--muted)">Add shoes</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="270" y="40" style="fill:var(--muted)">Add layers</text><line x1="352" x2="364" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="368" y="40" style="fill:var(--muted)">Add tops</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Outfit counts from outfits() in src/lib/everyday/capsule-wardrobe-planner.ts: (tops x bottoms + dresses) x shoes x (layers + 1), adding up to 5 pieces of one kind at a time to a 12-piece start.</figcaption></figure>
<!-- /fig:adds -->

Bottoms and layers sit on the same line, because each adds 30 outfits at this starting point; tops add only 18 each. Shoes climb fastest, 45 a pair, which explains why the formula loves shoes. In real life, though, shoes cost more and change a look less than a new top, so the planner's lists keep them to about three pairs a season.

## Where it is used

- **Travel**: the same counting decides a suitcase. Four tops, two bottoms and one pair of shoes give eight outfits for a week away.
- **Uniform and work wardrobes**: a few shirts and two pairs of trousers in matching colours cover every working day.
- **School clothes**: matching basics for a growing child.

## Common mistakes

- **Counting clothes that do not match.** The formula assumes everything goes together. Pick two or three neutral colours and one or two accents, and leave out pieces that only work with one other item.
- **Adding more tops.** Most wardrobes already have plenty. The counter shows that one more bottom or layer usually helps more.
- **Forgetting the season.** A summer capsule and a winter capsule share few pieces. Plan each season, and keep the pieces that cross over (jeans, a light knit).
- **Treating the number as a goal.** 300 outfits you do not like are worth less than 30 you do. Use the count to compare choices, not to impress.
- **Ignoring care labels.** A capsule works only if the pieces wash well together; check the [[laundry-symbols]] before you buy.

## Questions people ask

**What is a good number of pieces?** Many people aim for 25 to 40 per season, shoes and layers included. Even 12 well-chosen pieces give 90 outfits, as the example shows.

**Do accessories count?** Not in the formula: you can wear an outfit without a scarf or belt, so the planner leaves them out.
