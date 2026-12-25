---
title: "Neapolitan pizza dough with 0.04 % fresh yeast doubled in 16 hours at 22 °C, on a quarter of the yeast a rule of thumb gives"
summary: "A 2023 study leavened wood-oven pizza dough at 22 °C for up to 48 hours. Its recipe converts to a classic Neapolitan formula, and its tiny yeast dose is about a quarter of what fibub's pizza calculator asks for at 24 hours."
tools: [pizza-dough-calculator, bakers-percentage-calculator, oven-temperature]
updated: 2026-12-07
sources:
  - "Covino C, Sorrentino A, Di Pierro P, Masi P (2023), Study of Physico-Chemical Properties of Dough and Wood Oven-Baked Pizza Base: The Effect of Leavening Time, Foods 12(7): 1407, doi:10.3390/foods12071407. Licence CC BY 4.0, checked on Crossref (licence field), 2026-12-07; no correction or retraction recorded on Crossref. Values used here, from the running text (the tables are images): dough of 60.35 % flour, 37.72 % water, 1.88 % salt and 0.04 % fresh yeast; 20 min rest, 250 g balls, leavened at 22 °C and 80 % relative humidity; analyses at 0, 4, 8, 16, 24 and 48 h; Vt/V0 'just reaches 1.3 after 8 h'; 'in 30 h the volume tripled' (Results); 'doubled after 16 h' and 'tripled in 24 h, reaching a constant value around 30 h' (Conclusions); baked 60 s in a wood oven at about 485 °C."
  - "Pizza dough calculator: yeast rule (instant dry % = 2.4 ÷ (hours × 2^((°C − 20)/10)), kept between 0.02 and 2 %; fresh yeast 3 times instant) is fibub's own rule of thumb, as stated on the tool page (checked 2026-12-05)."
paper:
  title: "Study of Physico-Chemical Properties of Dough and Wood Oven-Baked Pizza Base: The Effect of Leavening Time"
  authors: "Covino C, Sorrentino A, Di Pierro P, Masi P"
  journal: "Foods"
  year: 2023
  doi: "10.3390/foods12071407"
  url: "https://www.mdpi.com/2304-8158/12/7/1407"
  licence: "CC BY 4.0"
  reviewed: true
---

How much yeast does a pizza dough need? Less than most people think, if it has time. A 2023 study in *Foods* made a traditional wood-oven pizza dough with **0.04 % fresh yeast** by weight of the whole dough, left the 250 g balls at **22 °C** for up to 48 hours, and measured how the dough and the baked base changed. The dough had doubled by 16 hours and tripled by 24 to 30. We typed the recipe into fibub's [[pizza-dough-calculator]] to see how it compares: the flour, water and salt are a textbook Neapolitan formula, but the calculator's yeast rule asks for about **four times as much** yeast for a 24-hour rise at that temperature. The baker's percentages behind it are easy to check in the [[bakers-percentage-calculator]], and the [[oven-temperature]] converter handles the oven side.

## The paper in brief

The authors kneaded soft wheat "00" flour with water, salt and fresh brewer's yeast, rested the dough for 20 minutes, cut it into **250 g balls** and leavened them in a cabinet at **22 °C and 80 % relative humidity**. They sampled the dough at 0, 4, 8, 16, 24 and 48 hours and baked pizza bases for 60 seconds in a wood oven at about 485 °C. On each they measured volume, texture (compression and relaxation), starch behaviour, resistant starch, free amino groups and acrylamide.

The volume index Vt/V0 (volume now over volume at the start) "just reaches 1.3" after 8 hours. The Results say the volume tripled in 30 hours; the Conclusions say it doubled after 16 hours and tripled in 24, reaching a plateau around 30. The main finding is that leavening time changes the dough and the base a great deal: the work needed to compress the dough rose from 6.59 J at mixing to 29.96 J at 4 hours and fell back to 7.65 J by 48 hours, and acrylamide in the base ranged from 634 to 1,703 µg per kg of dry matter across leavening times.

## Checked with the tools

The paper gives its recipe as **percentages of the whole dough**: 60.35 % flour, 37.72 % water, 1.88 % salt and 0.04 % yeast (they add to 99.99 %). Pizza makers and the Pizza dough calculator use **baker's percentages** instead, where every ingredient is a share of the flour. Converting is one division by 60.35. This is **recomputation** from the printed recipe and the tool's own formula, with no new measurements.

**Step 1: the recipe in baker's percentages.**

| Ingredient | % of dough (paper) | Baker's % (of flour) | Tool's Neapolitan preset |
|---|---|---|---|
| Water | 37.72 | 62.50 | 62 |
| Salt | 1.88 | 3.115 | 2.8 |
| Fresh yeast | 0.04 | 0.0663 | set by the rise time |

The water is 62.5 % of the flour, within half a point of the tool's Neapolitan preset, and the 250 g ball is the preset's ball weight too. The salt is a little higher than the preset. The yeast is tiny: 0.0663 % of the flour, or **0.4 g of fresh yeast per kilogram of dough**. Because the paper prints 0.04 to two decimals, the true value could lie anywhere from 0.035 to 0.045 %, which is 0.058 to 0.075 % of the flour.

**Step 2: the same dough from the calculator.** With 4 balls of 250 g, hydration 62.5, salt 3.12, no oil or sugar, 24 hours at 22 °C and fresh yeast, the tool gives **603 g flour, 377 g water and 18.8 g salt**, which matches the paper's 603.5, 377.2 and 18.8 g per kilogram. But it asks for **1.6 g of fresh yeast (0.26 %)**, against the paper's 0.4 g: **3.94 times** as much.

**Step 3: how far off is the rule?** The tool's yeast line is fibub's own rule of thumb, not a standard: instant yeast % = 2.4 ÷ (hours × 2^((°C − 20) ÷ 10)), with fresh yeast at three times that. It assumes yeast works twice as fast for each 10 °C, and that twice the time needs half the yeast. Run backwards, it says the paper's 0.0663 % fresh yeast at 22 °C suits a rise of **94.6 hours**, nearly four days (Figure 1). Put the other way, the rule's yeast-times-hours constant is **5.9 times** what the paper's dough needed to double and **3.9 times** what it needed to triple (3.2 times if the 30-hour tripling in the Results is the right one).

<!-- fig:yeast -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The tool's fresh-yeast amount falls with rise time. At 22 °C it asks for 0.26 % for 24 h; the paper used 0.066 % and its dough doubled at 16 h and tripled by 24 to 30 h. The rule only reaches the paper's amount at 95 hours." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Fresh yeast the tool asks for, against rise time</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Fresh yeast the tool asks for, against rise time</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="235" y2="235" style="stroke:var(--line)"/><text x="52" y="239" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">0.8</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1.2</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="102.4" x2="102.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="102.4" y="289" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="146.7" x2="146.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="146.7" y="289" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="213.3" x2="213.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="213.3" y="289" text-anchor="middle" style="fill:var(--muted)">36</text><line x1="279.8" x2="279.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="279.8" y="289" text-anchor="middle" style="fill:var(--muted)">48</text><line x1="412.9" x2="412.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="412.9" y="289" text-anchor="middle" style="fill:var(--muted)">72</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">96</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Rise time (hours)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Fresh yeast (% of flour)</text><line x1="538.1" x2="538.1" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="534.1" y="62" text-anchor="end" style="fill:var(--muted)">rule's match: 95 h</text><path d="M58 127.1L63.5 143.2L69.1 156L74.6 166.6L80.2 175.4L85.7 182.8L91.3 189.2L96.8 194.7L102.4 199.5L107.9 203.8L113.5 207.6L119 211L124.5 214L130.1 216.8L135.6 219.3L141.2 221.6L146.7 223.7L152.3 225.6L157.8 227.4L163.4 229.1L168.9 230.6L174.5 232L180 233.4L185.5 234.6L191.1 235.8L196.6 236.9L202.2 237.9L207.7 238.9L213.3 239.8L218.8 240.7L224.4 241.5L229.9 242.3L235.5 243L241 243.7L246.5 244.4L252.1 245L257.6 245.6L263.2 246.2L268.7 246.8L274.3 247.3L279.8 247.8L285.4 248.3L290.9 248.8L296.5 249.3L302 249.7L307.5 250.1L313.1 250.5L318.6 250.9L324.2 251.3L329.7 251.7L335.3 252L340.8 252.4L346.4 252.7L351.9 253L357.5 253.3L363 253.6L368.5 253.9L374.1 254.2L379.6 254.4L385.2 254.7L390.7 254.9L396.3 255.2L401.8 255.4L407.4 255.7L412.9 255.9L418.5 256.1L424 256.3L429.5 256.5L435.1 256.7L440.6 256.9L446.2 257.1L451.7 257.3L457.3 257.5L462.8 257.7L468.4 257.9L473.9 258L479.5 258.2L485 258.4L490.5 258.5L496.1 258.7L501.6 258.8L507.2 259L512.7 259.1L518.3 259.3L523.8 259.4L529.4 259.5L534.9 259.7L540.5 259.8L546 259.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 -232.7L63.5 -176.6L69.1 -131.8L74.6 -95.1L80.2 -64.5L85.7 -38.6L91.3 -16.4L96.8 2.8L102.4 19.6L107.9 34.5L113.5 47.7L119 59.5L124.5 70.1L130.1 79.7L135.6 88.5L141.2 96.4L146.7 103.8L152.3 110.5L157.8 116.7L163.4 122.4L168.9 127.8L174.5 132.8L180 137.4L185.5 141.7L191.1 145.8L196.6 149.6L202.2 153.2L207.7 156.6L213.3 159.8L218.8 162.9L224.4 165.7L229.9 168.5L235.5 171L241 173.5L246.5 175.9L252.1 178.1L257.6 180.2L263.2 182.3L268.7 184.2L274.3 186.1L279.8 187.9L285.4 189.6L290.9 191.2L296.5 192.8L302 194.4L307.5 195.8L313.1 197.2L318.6 198.6L324.2 199.9L329.7 201.2L335.3 202.4L340.8 203.6L346.4 204.7L351.9 205.8L357.5 206.9L363 207.9L368.5 208.9L374.1 209.9L379.6 210.8L385.2 211.7L390.7 212.6L396.3 213.5L401.8 214.3L407.4 215.1L412.9 215.9L418.5 216.7L424 217.4L429.5 218.2L435.1 218.9L440.6 219.6L446.2 220.2L451.7 220.9L457.3 221.5L462.8 222.1L468.4 222.8L473.9 223.3L479.5 223.9L485 224.5L490.5 225L496.1 225.6L501.6 226.1L507.2 226.6L512.7 227.1L518.3 227.6L523.8 228.1L529.4 228.6L534.9 229L540.5 229.5L546 229.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><circle cx="102.4" cy="259.7" r="4" style="fill:var(--ink);opacity:1"/><circle cx="146.7" cy="259.7" r="4" style="fill:var(--ink);opacity:1"/><circle cx="180" cy="259.7" r="4" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Tool at 22 °C</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="193.6" y="40" style="fill:var(--muted)">Tool at 4 °C (fridge)</text><circle cx="359.8" cy="36" r="4" style="fill:var(--ink)"/><text x="370.8" y="40" style="fill:var(--muted)">Paper, 22 °C</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Fresh yeast from the Pizza dough calculator's rule (idyPercent × 3) at 22 °C and at 4 °C. Black dots: the paper's 0.066 % of flour at 22 °C, placed at the times its dough doubled (16 h) and tripled (24 h in the Conclusions, 30 h in the Results). The rule meets the paper's amount only at about 95 hours.</figcaption></figure>
<!-- /fig:yeast -->

| Rise at 22 °C | Tool's fresh yeast | Times the paper's 0.0663 % |
|---|---|---|
| 16 h | 0.39 % | 5.91 |
| 24 h | 0.26 % | 3.94 |
| 30 h | 0.21 % | 3.15 |
| 48 h | 0.13 % | 1.97 |

**Step 4: what this does and does not show.** One dough at one temperature cannot say whether the rule's constant is simply too high or whether its "twice as fast per 10 °C" scaling is wrong. If we lowered the constant until the paper's dough counted as a 24-hour rise (2.4 down to 0.61), the same rule would then ask for only **0.077 % instant yeast for 24 hours in a 4 °C fridge**, a quarter of the usual 0.3 %, which bakers would find too little. So the likelier story is that yeast slows by more than half for each 10 °C in the cold, and a rule tuned to fridge doughs overshoots at room temperature. The tool's own text already says the yeast amount is a rule of thumb; this paper puts a number on how much it overshoots at 22 °C.

## How we made the graphs

The script `scripts/blog-figures/neapolitan-pizza-dough-0-04-percent-fresh-yeast-22-c-leavening-yeast-rule-check.mjs` imports `recipe`, `idyPercent`, `STYLES` and `YEAST_X` from `src/lib/everyday/pizza-dough-calculator.ts`, the same code the page runs, for every gram and percentage above. The recipe, the 22 °C leavening and the doubling and tripling times are the paper's. Placing the paper's yeast at its doubling and tripling times in Figure 1, and the recalibrated constant in Step 4, are **our reading**, not the authors'.

## How we test the maths

`tests/tools/pizza-dough-calculator.mjs` checks the page in a browser: four New York balls of 280 g give 669 g flour, 415 g water and 2 g instant yeast (0.3 %), and 24 hours at 20 °C needs 0.1 %. New with this article, a browser-free block at the top of the same file runs `recipe` on the paper's dough (4 × 250 g, 62.5 % water, 3.12 % salt, 24 h at 22 °C, fresh yeast) and expects 603 g flour, 377 g water, 18.8 g salt and 0.261 % fresh yeast, 3.94 times the paper's 0.0663 %; and it checks that the rule only reaches the paper's amount at about 94.6 hours.

## Check it yourself

1. Open the [[pizza-dough-calculator]] and choose **Neapolitan** under **Style**. Set **Number of dough balls** to 4 (each ball is already 250 g).
2. Type 62.5 in **Hydration: water % of the flour** and 3.12 in **Salt %**.
3. Set **Rise time (hours)** to 24, **Temperature while it rises** to 22 and **Yeast type** to **Fresh (cake)**. The table reads **Flour 603 g**, **Water 377 g**, **Salt 18.8 g** and **Yeast (fresh) 1.6 g 0.26%**; the paper used 0.4 g.
4. Change the rise time to 94.6: the yeast row drops to **0.4 g, 0.07%**, the paper's amount.

## What researchers can use it for

- **Converting a recipe printed as % of dough into baker's percentages** and grams for any batch, so formulas from different papers can be compared on one footing (Pizza dough calculator, Baker's percentage calculator).
- **Spotting how much yeast a method really used**: a study's yeast can be set against a simple time-and-temperature rule to see if it is a long, slow or a short, fast dough.
- **Planning leavening trials**: the rule gives a first guess at the yeast for each time and temperature, and this paper shows how far to scale it down at room temperature.
- **Teaching**: one recipe gives a clean example of the difference between "percent of dough" and "percent of flour", which papers mix up often.

## The fine print

The paper gives one recipe at one temperature, with flour, yeast strain and humidity of its own, and no repeat at another yeast level, so it cannot calibrate the rule across temperatures. The doubling and tripling times are the authors' statements from a volume curve that we did not see in numbers, and the Results and Conclusions disagree on when the dough tripled (30 h against 24 h). Higher salt (3.1 % of flour here) slows yeast a little. The tool's yeast line is a starting point to adjust by eye, not a standard; for a protected Neapolitan specification check the official source.
