---
title: "How macros are worked out: protein per kilo, a fat share and carbs from the rest"
seoTitle: "How macros are calculated: protein, fat and carbs"
summary: "Why protein is set per kilo of body weight, fat as a share of calories and carbs from what is left, with the 4-4-9 rule and a full day split into meals."
tools: [macro-calculator, calorie-calculator, meal-planner, recipe-nutrition-calculator]
updated: 2026-12-07
sources:
  - "Energy per gram: 4 calories for protein, 4 for carbohydrate, 9 for fat (Atwater general factors, used on food labels; check the official source for your country's labelling rules)."
  - "Protein goal: Morton and others, A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults, British Journal of Sports Medicine 52, 376 to 384, 2018, https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/ (checked 2026-12-05): no further gain from supplement protein above about 1.6 g/kg a day (95% interval 1.03 to 2.20). The tool's 1.6 default and the 0.8 to 2.2 range are choices you can change; fibub could not re-open official dietary guideline pages on 2026-12-05 to confirm the recommended intake for non-lifters or the usual 20 to 35% fat range, so check the official source (national dietary guidelines)."
  - "Splitting across meals, the 10% for each snack and rounding to whole grams are fibub's own arithmetic."
---

"Macros" is short for macronutrients: protein, fat and carbohydrate, the three parts of food that supply most of its energy. Planning by macros means turning a daily calorie target into grams of each. This article explains the arithmetic behind the macro calculator, why it sets protein first, and how a day's grams are shared between meals and snacks. It is for people who train, cook for a goal or just want to understand food labels. It is a planning method, not medical or dietetic advice; if you have a health condition, are pregnant or have had an eating disorder, ask a doctor or dietitian first. If you do not yet know your daily calories, start with the [[calorie-calculator]]; to turn grams into dishes, use the [[meal-planner]]; and to see what a recipe really contains, check it in the [[recipe-nutrition-calculator]].

## What it is

Each gram of macronutrient carries a set amount of energy, the **Atwater factors** used on food labels:

- protein: **4 calories** a gram,
- carbohydrate: **4 calories** a gram,
- fat: **9 calories** a gram.

The calculator fills a calorie budget in three steps.

1. **Protein first, by body weight.** Protein needs follow the size of the body more than the size of the appetite, so the goal is set in grams per kilo: **protein (g) = weight (kg) × goal (g/kg)**. A large review of strength-training studies found no extra muscle gain from protein supplements above about 1.6 g/kg a day, which is the tool's default; you can set anything from about 0.8 upwards.
2. **Fat as a share of calories.** **Fat (g) = calories × fat % ÷ 9.** A share keeps fat in step with how much you eat overall.
3. **Carbohydrate gets the rest.** **Carbs (g) = (calories − protein × 4 − fat × 9) ÷ 4.** If protein and fat already use up the budget, there is nothing left for carbs, and the tool says so instead of showing a negative number.

Then the day is split. Each snack takes **10%** of the day's food, and the meals share the rest equally, so every meal and snack keeps the same balance of protein, fat and carbs.

## How to use it

1. Type your daily calorie target.
2. Type your body weight and choose kg or lb.
3. Set the protein goal in grams per kilo and the fat share as a percent of calories.
4. Choose how many meals (3 to 6) and snacks (0 to 3) you eat.
5. Read the day's protein, fat and carbs, their shares of calories, and the table for each meal and snack.
6. Press **Copy result** for a summary, or **Download CSV** to open the plan in a spreadsheet.

## A worked example

Ravi weighs **82 kg** and trains with weights. His target is **2,400 calories**. He picks **1.8 g/kg** of protein and **25% fat**, and eats **4 meals and 2 snacks**.

- Protein: 82 × 1.8 = **147.6 g**, which is 590.4 calories (24.6% of the day).
- Fat: 25% × 2,400 = 600 calories, ÷ 9 = **66.7 g**.
- Carbs: 2,400 − 590.4 − 600 = 1,209.6 calories, ÷ 4 = **302.4 g** (50.4% of the day).

Shared out: the 2 snacks take 10% each (**240 calories**), and the 4 meals share the other 80%, so each meal is **480 calories**.

- Each meal: 29.5 g protein, 13.3 g fat, 60.5 g carbs, which the tool rounds to **30 g, 13 g and 60 g**.
- Each snack: 14.8 g, 6.7 g and 30.2 g, shown as **15 g, 7 g and 30 g**.

**When it does not fit:** someone weighing 100 kg on 1,300 calories, with 2.2 g/kg protein and 35% fat, would need 880 calories of protein and 455 of fat: 1,335 calories before any carbs. The tool reports that protein and fat already use more than the target, so one of the three numbers has to change.

## Checked with the tools

All figures were run through the calculator's own code (`src/lib/health/macros.ts`) in Node with `macros()`: the daily grams and shares, the 480 and 240 calorie splits and the per-meal grams, and the over-budget message for the 1,300 calorie case. (Typing 180 lb instead of 82 kg gives 147.0 g of protein, because 180 lb is 81.6 kg.)

The chart runs `macros()` for Ravi again with only the protein setting changed, from 0.8 to 2.2 g/kg.

<!-- fig:protein -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="For 82 kg at 2,400 calories and 25% fat, protein goes from 65.6 g to 180.4 g and carbs fall from 384.4 g to 269.6 g; fat stays at 66.7 g." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Ravi's day at 2,400 calories: what the protein setting moves</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Ravi's day at 2,400 calories: what the protein setting moves</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="191.6" y2="191.6" style="stroke:var(--line)"/><text x="52" y="195.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="151.1" y2="151.1" style="stroke:var(--line)"/><text x="52" y="155.1" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="110.7" y2="110.7" style="stroke:var(--line)"/><text x="52" y="114.7" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">400</text><line x1="127.7" x2="127.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="127.7" y="249" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="214.9" x2="214.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="214.9" y="249" text-anchor="middle" style="fill:var(--muted)">1.25</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="389.1" x2="389.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="389.1" y="249" text-anchor="middle" style="fill:var(--muted)">1.75</text><line x1="476.3" x2="476.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="476.3" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Protein setting (g per kg)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Grams a day</text><line x1="406.6" x2="406.6" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="410.6" y="62" text-anchor="start" style="fill:var(--muted)">1.8</text><path d="M58 76.5L92.9 79.8L127.7 83.2L162.6 86.5L197.4 89.8L232.3 93.1L267.1 96.4L302 99.7L336.9 103.1L371.7 106.4L406.6 109.7L441.4 113L476.3 116.3L511.1 119.6L546 123" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 205.5L92.9 202.2L127.7 198.8L162.6 195.5L197.4 192.2L232.3 188.9L267.1 185.6L302 182.3L336.9 178.9L371.7 175.6L406.6 172.3L441.4 169L476.3 165.7L511.1 162.4L546 159" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 205L92.9 205L127.7 205L162.6 205L197.4 205L232.3 205L267.1 205L302 205L336.9 205L371.7 205L406.6 205L441.4 205L476.3 205L511.1 205L546 205" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Carbs</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="136" y="40" style="fill:var(--muted)">Protein</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="212.4" y="40" style="fill:var(--muted)">Fat</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Daily grams from the tool's macros() for Ravi (82 kg, 2,400 calories, 25% fat) at every protein setting from 0.8 to 2.2 g/kg. Each extra gram of protein takes the place of exactly one gram of carbs, because both are 4 calories. An estimate, not medical advice.</figcaption></figure>
<!-- /fig:protein -->

## Where it is used

- **Strength training.** Lifters set protein per kilo and let carbs fuel training.
- **Weight change.** After a calorie target is chosen, macros keep protein steady while total food goes down or up.
- **Meal prep.** The per-meal table turns a daily plan into boxes for the week.
- **Food label reading.** The 4-4-9 rule explains why a label's calories match its grams.

## Common mistakes

- **Setting protein as a percent of calories.** On a low-calorie diet a percent can give too little protein, and on a high one too much. Per kilo is steadier.
- **Using goal weight with a lot of weight to lose.** Very high body weight can inflate the protein figure; some people use a goal or adjusted weight. Ask a dietitian.
- **Counting fibre and alcohol wrong.** Fibre sits inside carbohydrate here, and alcohol (7 calories a gram) is not counted at all.
- **Chasing exact grams.** Labels and portions are rough; aim for close over the week.

## Questions people ask

**Is a high-protein diet safe?** For most healthy adults, intakes around the tool's range are common; people with kidney disease should ask their doctor first.

**Do meal timings matter?** Spreading protein over several meals is a common habit, but the day's total matters most.

**Can I eat more carbs on training days?** Yes. Raise the calories for those days and the extra goes to carbs automatically.
