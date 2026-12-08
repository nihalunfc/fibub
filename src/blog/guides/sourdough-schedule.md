---
title: "Why sourdough timing changes with temperature, and how to plan backwards"
seoTitle: "Sourdough timing: starter ratios, temperature and planning back"
summary: "How feeding ratios change when a starter peaks, how kitchen warmth speeds or slows the rise (a rule of thumb), and how to plan a loaf backwards from bake time."
tools: [sourdough-schedule, bakers-percentage-calculator, pizza-dough-calculator, kitchen-timers]
updated: 2026-12-06
sources:
  - "Feeding amounts: total x ratio part / sum of parts, by weight. Rise times are common baking rules of thumb at about 24 C (starter peak about 4 to 6 h at 1:1:1, 6 to 8 h at 1:2:2, 10 to 12 h at 1:5:5; bulk about 5 h; final proof about 1.5 h or a cold proof of 8 to 16 h), not measurements. The temperature rule (twice as fast every 8 C warmer) is fibub's own simple approximation. Your flour, starter and dough decide the real time."
---

Sourdough has no timer. The starter is a living mix of flour, water, yeast and bacteria, and it speeds up in a warm kitchen and slows down in a cold one. That is why a recipe that says "bulk 5 hours" works in July and fails in January. This guide explains what a feeding ratio does, how temperature changes the clock, and how to plan a bake backwards from the time you want it in the oven. It is for home bakers. To scale the flour, water and salt, use the [[bakers-percentage-calculator]]; for a pizza night, the [[pizza-dough-calculator]]; and the [[kitchen-timers]] page counts down each step.

## What it is

**The feeding ratio.** Starter is fed by weight in three parts: old starter : flour : water. A 1:1:1 feed means equal weights of each. A 1:5:5 feed means one part old starter to five of flour and five of water. For a total amount T and parts s, f and w:

**starter = T × s ÷ (s + f + w)**, and likewise for flour and water.

A bigger share of fresh flour and water dilutes the old starter, so it takes longer to peak. That is why a 1:1:1 feed suits a same-day bake and 1:5:5 suits an overnight feed.

**Peak times are rules of thumb.** At about 24 C, bakers commonly say a starter peaks in roughly 4 to 6 hours at 1:1:1, 6 to 8 hours at 1:2:2 and 10 to 12 hours at 1:5:5. The tool uses the middle of each range: 5, 7 and 11 hours. They are not measurements, and your flour and starter will differ.

**Temperature.** Warmer means faster. A simple approximation is that rising takes half as long for every 8 C warmer than 24 C and twice as long for every 8 C cooler. It is fibub's own simple rule, not a law, and it is kept between 10 and 35 C.

**Planning backwards.** Start from the oven time and subtract each step: heat the oven (45 minutes before), final proof (1.5 hours, or a cold proof of 8 to 16 hours), pre-shape rest (30 minutes), bulk rise (about 5 hours at 24 C), autolyse (1 hour) and then the starter feed, whose lead time depends on the ratio.

## How to use it

1. Enter how much fed starter (levain) your recipe needs, in grams, and pick a ratio.
2. Choose the day and time you want the loaf in the oven.
3. Type your kitchen temperature. Choose a cold proof in the fridge, with hours, or a room-temperature proof.
4. Keep autolyse ticked, or untick it to skip that rest.
5. Follow the timeline from the top and watch the dough, not the clock.

## A worked example

You need 110 g of fed starter at 1:5:5. The parts add up to 11, so 110 ÷ 11 = 10 g per part: **10 g starter, 50 g flour, 50 g water**. You want the loaf in the oven at 10:00 on Saturday after a 12-hour cold proof in a 24 C kitchen. Working back: heat the oven at 09:15, shape and refrigerate at 22:00 on Friday, pre-shape at 21:30, mix at 16:30, autolyse from 15:30 and feed the starter at **04:30 on Friday**, 11 hours earlier.

Now change the kitchen to 30 C, with no other change. The levain peaks sooner, in about 6.5 hours instead of 11, and the bulk shortens from 5 hours to 3. The whole sequence from feed to oven is 23 hours instead of 29.5.

## Checked with the tools

The feed amounts and the timeline were run through the tool's own code (`src/lib/sourdough-schedule.ts`, functions `feed()` and `plan()`) in Node, including the 04:30 feed time. The charts below use the same rules of thumb as the page, so they show the tool's approximation, not measurements of real starters.

<!-- fig:peak -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Hours for the starter to peak: at 24 C 1:1:1 5 h, 1:2:2 7 h, 1:5:5 11 h; at 14 C 1:1:1 11.9 h, 1:2:2 16.7 h, 1:5:5 26.2 h." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Starter peak time by kitchen temperature (rule of thumb)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Starter peak time by kitchen temperature (rule of thumb)</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.4" y2="201.4" style="stroke:var(--line)"/><text x="52" y="205.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="140.9" y2="140.9" style="stroke:var(--line)"/><text x="52" y="144.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">30</text><line x1="82.4" x2="82.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="82.4" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="204.4" x2="204.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="204.4" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="326.4" x2="326.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="326.4" y="279" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Kitchen temperature (C)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours to peak after feeding</text><line x1="302" x2="302" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="62" text-anchor="start" style="fill:var(--muted)">24 C reference</text><path d="M58 189.8L82.4 195.9L106.8 201.4L131.2 206.5L155.6 211L180 215.1L204.4 219.1L228.8 222.6L253.2 226.2L277.6 229.2L302 231.7L326.4 234.2L350.8 236.8L375.2 238.8L399.6 240.8L424 242.3L448.4 243.8L472.8 245.3L497.2 246.9L521.6 247.9L546 249.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 161L82.4 169.6L106.8 177.2L131.2 184.3L155.6 190.8L180 196.4L204.4 201.9L228.8 207L253.2 211.5L277.6 215.6L302 219.6L326.4 223.1L350.8 226.2L375.2 229.2L399.6 232.2L424 234.7L448.4 236.8L472.8 238.8L497.2 240.8L521.6 242.3L546 244.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 103.5L82.4 116.6L106.8 128.7L131.2 139.8L155.6 149.9L180 159L204.4 167.6L228.8 175.7L253.2 182.8L277.6 189.3L302 195.4L326.4 200.9L350.8 206L375.2 210.5L399.6 215.1L424 218.6L448.4 222.6L472.8 225.7L497.2 228.7L521.6 231.2L546 234.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">1:1:1</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">1:2:2</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">1:5:5</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Time for the starter to peak after feeding, from the tool's rule of thumb: a middle value at 24 C for each ratio (5, 7 and 11 hours), then twice as fast for each 8 C warmer and twice as slow for each 8 C cooler. The page keeps the temperature between 10 and 35 C. This is an approximation, not a measurement of any real starter.</figcaption></figure>
<!-- /fig:peak -->

The chart shows the same shape for every ratio: each feed takes about twice as long at 8 C cooler. At 14 C a 1:5:5 feed would take over 26 hours by this rule, so a cold kitchen is the time to feed at 1:1:1 or move the starter somewhere warm.

<!-- fig:span -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="At 24 C the whole timeline from feed to bake is 13.0 h (1:1:1, room), 19.0 h (1:5:5, room), 23.5 h (1:1:1, cold), 29.5 h (1:5:5, cold)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Hours from feeding the starter to the oven</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Hours from feeding the starter to the oven</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--line)"/><text x="52" y="286" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="215.7" y2="215.7" style="stroke:var(--line)"/><text x="52" y="219.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="149.4" y2="149.4" style="stroke:var(--line)"/><text x="52" y="153.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="83.1" y2="83.1" style="stroke:var(--line)"/><text x="52" y="87.1" text-anchor="end" style="fill:var(--muted)">60</text><line x1="82.4" x2="82.4" y1="282" y2="286" style="stroke:var(--muted)"/><text x="82.4" y="299" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="204.4" x2="204.4" y1="282" y2="286" style="stroke:var(--muted)"/><text x="204.4" y="299" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="326.4" x2="326.4" y1="282" y2="286" style="stroke:var(--muted)"/><text x="326.4" y="299" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="448.4" x2="448.4" y1="282" y2="286" style="stroke:var(--muted)"/><text x="448.4" y="299" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Kitchen temperature (C)</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours</text><path d="M58 186.2L82.4 193.9L106.8 200.8L131.2 207.2L155.6 213L180 217.9L204.4 223.2L228.8 227.6L253.2 232L277.6 235.6L302 238.9L326.4 242L350.8 245.3L375.2 247.8L399.6 250.2L424 252.2L448.4 254.1L472.8 256L497.2 258L521.6 259.4L546 261" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 138.9L82.4 150.5L106.8 161L131.2 170.7L155.6 179.5L180 187.3L204.4 195L228.8 201.9L253.2 208.3L277.6 213.8L302 219L326.4 223.7L350.8 228.4L375.2 232.3L399.6 236.2L424 239.2L448.4 242.5L472.8 245.3L497.2 248L521.6 250.2L546 252.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 158.3L82.4 164.9L106.8 171L131.2 176.5L155.6 181.5L180 185.9L204.4 190.3L228.8 194.2L253.2 198L277.6 201.4L302 204.1L326.4 206.9L350.8 209.6L375.2 211.8L399.6 214.1L424 215.7L448.4 217.4L472.8 219L497.2 220.7L521.6 221.8L546 223.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 111L82.4 121.5L106.8 131.2L131.2 140L155.6 148L180 155.2L204.4 162.1L228.8 168.5L253.2 174.3L277.6 179.5L302 184.2L326.4 188.6L350.8 192.8L375.2 196.4L399.6 200L424 202.7L448.4 205.8L472.8 208.3L497.2 210.7L521.6 212.7L546 215.2" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">1:1:1, room proof</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">1:5:5, room proof</text><line x1="354.8" x2="366.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="370.8" y="40" style="fill:var(--muted)">1:1:1, 12 h cold proof</text><line x1="539.2" x2="551.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="555.2" y="40" style="fill:var(--muted)">1:5:5, 12 h cold proof</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Hours between feeding the starter and putting the loaf in the oven, for a room-temperature proof and a 12 hour cold proof, using the same rule of thumb. The cold proof is a fixed time in the fridge, so only the starter and bulk steps stretch or shrink with the kitchen.</figcaption></figure>
<!-- /fig:span -->

This second chart adds the other steps. A 1:1:1 loaf with a room proof takes 13 hours from feed to oven at 24 C and 8.4 hours at 30 C. The cold proof is a fixed 12 hours in the fridge, so it does not shorten when the kitchen is warm, and the lines with a cold proof sit higher by about the same gap everywhere.

## Where it is used

- **Weekly home baking.** Planning a Saturday loaf around work and sleep.
- **Overnight and weekend schedules.** Choosing a 1:5:5 feed before bed and a morning mix.
- **Different seasons.** Adjusting the same recipe for a winter kitchen or a summer one.
- **Bakery-style batches.** The same idea, scaled up, sets when each step starts.

## Common mistakes

- **Trusting the clock over the dough.** Look for a domed, bubbly starter and dough that has grown about 50 to 75 percent.
- **Measuring room temperature, not dough temperature.** A cold flour or warm water changes the start.
- **Feeding 1:1:1 and leaving it overnight.** It peaks and falls long before morning.
- **Counting fridge time as scaling with the kitchen.** The cold proof is a set time and does not follow the rule.
- **Forgetting the oven.** A pot or stone needs about 45 minutes to heat.

## Questions people ask

**Why a bigger flour share for an overnight feed?** More food means the culture takes longer to use it up, so the peak lands later.

**Is 24 C special?** It is only the usual reference for the rules of thumb, a comfortable room.

**What if my starter peaks early?** Use it as it peaks, or refrigerate it. Peaked starter that waits too long loses strength.
