---
name: Macro calculator
num: 3216
shelf: everyday
code: T1197
section: nutrition
title: "Macro calculator and meal planner: grams of protein, fat and carbs per meal"
summary: "Turn a daily calorie target into grams of protein, fat and carbs from a protein-per-kilo goal and a fat share, then split them across 3 to 6 meals and snacks."
seoTitle: "Macro calculator: grams per meal"
status: live
ads: false
order: 3216
icon: sliders
works: offline
updated: 2026-12-05
related: [calorie-calculator, meal-planner, recipe-nutrition-calculator]
sources:
  - "Energy per gram: 4 calories for protein, 4 for carbohydrate, 9 for fat (Atwater general factors, used on food labels; check the official source for your country's labelling rules)."
  - "Protein goal: Morton and others, A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults, British Journal of Sports Medicine 52, 376 to 384, 2018, https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/ (checked 2026-12-05): no further gain from supplement protein above about 1.6 g/kg a day (95% interval 1.03 to 2.20). The tool's 1.6 default and the 0.8 to 2.2 range are choices you can change; fibub could not re-open official dietary guideline pages on 2026-12-05 to confirm the recommended intake for non-lifters or the usual 20 to 35% fat range, so check the official source (national dietary guidelines)."
  - "Splitting across meals, the 10% for each snack and rounding to whole grams are fibub's own arithmetic."
flow:
  - { icon: target, label: "Calories" }
  - { icon: sliders, label: "Protein, fat" }
  - { icon: table, label: "Per meal" }
  - { icon: download, label: "Copy" }
---

## What it does

Give the calculator a daily calorie target, your body weight and how much protein you want per kilo. It sets protein first, takes a share of calories for fat, and gives all the remaining calories to carbohydrate. It then splits the day's grams evenly across 3 to 6 meals, with optional snacks, so you can see how much of each to eat at every sitting.

It is a planning tool, not medical or dietetic advice. Nothing you type leaves your browser. If you do not know your calories, find them with the [[calorie-calculator]]; plan what to cook in the [[meal-planner]] and check a dish in the [[recipe-nutrition-calculator]].

## How to use it

1. Type your daily calories and your weight (kg or lb).
2. Set the protein goal in grams per kilo and the fat share of calories.
3. Choose the number of meals and snacks.
4. Read the daily grams and the table per meal. Copy it or download a CSV.

## What each setting does

- **Protein g/kg**: protein grams = weight × this. 1.6 g/kg is a common goal for people who train with weights; lower goals suit others.
- **Fat %**: fat grams = calories × share ÷ 9.
- **Carbs**: whatever calories are left, ÷ 4.
- **Snacks**: each snack takes 10% of the day's food; the meals share the rest equally.
- If protein plus fat use more than your calories, the page tells you instead of showing negative carbs.

## Worked example

2,000 calories, 75 kg, 1.6 g/kg protein, 30% fat: protein is 120 g (480 calories), fat is 600 ÷ 9 = 67 g and carbs get the remaining 920 calories, 230 g. Split over three meals with one snack: each meal is 600 calories with 36 g protein, 20 g fat and 69 g carbs, and the snack is 200 calories with 12 g protein, 7 g fat and 23 g carbs.

## FAQs

**Is counting macros necessary?** No. It is one way to plan. Many people do well with a plate model and enough protein.

**What if I eat in an uneven pattern?** Use the whole-day row and arrange it your way.

**Does this include fibre or alcohol?** No. Fibre is inside carbohydrate here, and alcohol (7 calories a gram) is not counted.
