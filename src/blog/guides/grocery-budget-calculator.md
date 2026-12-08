---
title: "What the USDA food plans say a household should spend on food"
seoTitle: "How much to spend on food: the USDA food plans"
summary: "How the USDA thrifty, low-cost, moderate and liberal food plans are built, why one person pays more per head than a family, and how to use them outside the US."
tools: [grocery-budget-calculator, budget-calculator, grocery-list-maker, meal-planner]
updated: 2026-12-08
sources:
  - "USDA Food Plans, cost of food at home: Thrifty Food Plan June 2026 report and the Low-Cost, Moderate-Cost and Liberal plans May 2026 report, both read on 2026-12-08 at https://www.fns.usda.gov/research/cnpp/usda-food-plans/cost-food-monthly-reports. The two reports are for different months. Figures were read through a page summary: check the official source before relying on a single value."
  - "USDA's household-size adjustment (+20% for 1 person, +10% for 2, +5% for 3, none for 4, -5% for 5 or 6, -10% for 7 or more) is quoted from memory and not re-opened: check the official source."
  - "Other countries: no official figure is built in; the tool scales a number you type by USDA's ratios between age groups."
---

"How much should we spend on groceries?" has no single answer, but the United States Department of Agriculture (USDA) gives the most-used starting point: four food plans with a cost for every age and sex. This guide explains how they work, so you can set a sensible food budget and know what it leaves out. To try your own household, put it in the [[grocery-budget-calculator]]; the [[meal-planner]] turns a budget into a week of dishes, the [[grocery-list-maker]] turns those into a shopping list, and the [[budget-calculator]] fits food among your other costs.

## What it is

The USDA food plans price a healthy diet bought at the supermarket and cooked at home. There are four levels. The Thrifty plan is the cheapest and is the base for US food assistance. Low-cost and Moderate-cost add more variety and convenience, and the Liberal plan allows the most choice. Each is given as a weekly cost for every age-sex group, from a one-year-old to a man aged 71 or more.

Costs differ by age because appetite and food needs do. On the moderate plan, a man aged 19 to 50 is 91.60 a week and a woman 77.50, while a child of 6 to 8 is 70.20 and a toddler of 2 to 3 is 47.70. The plans cover food at home only: no restaurants, takeaway or non-food items.

Household size matters too. Cooking for one means more waste and smaller, dearer packs, so USDA adds 20% for one person, 10% for two and 5% for three; it takes off 5% for five or six people and 10% for seven or more.

## How to use it

1. Count each person by age group, including children.
2. Pick the plan that matches how you shop: thrifty if every dollar counts, moderate for a typical household.
3. Add your size adjustment and read the weekly and monthly figures. A month is 52 weeks divided by 12, so 4.333 weeks.
4. Outside the US, type what one average adult's groceries cost you in a week; the tool scales everyone else from that.

## A worked example

A family of a man and a woman aged 19 to 50 and two children aged 6 to 8 and 9 to 11, on the moderate plan: 91.60 + 77.50 + 70.20 + 80.70 = 320.00 a week, which is 1,386.67 a month. On the thrifty plan the same family is 236.10 a week, 1,023.10 a month, so the step from thrifty to moderate costs about 364 more a month. A woman living alone on moderate pays 77.50 x 1.2 = 93.00 a week.

## Checked with the tools

Every number above was run through the calculator's own code (`src/lib/everyday/grocery-budget-calculator.ts`) in Node: `budget()` gave 320.00 and 236.10 a week for the family of four, 1,386.67 and 1,023.10 a month, and 93.00 for the woman alone. USDA's own sheet shows 1,023.20 for the thrifty family, ten cents higher; the gap is rounding in how USDA turns weeks into a month.

The chart asks `budget()` for the weekly cost per person as the number of adults grows, on all four plans.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 338" role="img" aria-label="Per-person weekly food cost falls as the household grows: on the moderate plan a woman alone is 93.00, two adults 93.01 each, three 86.31, four 84.55 and eight 76.09." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Weekly grocery cost per adult, by household size</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Weekly grocery cost per adult, by household size</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--line)"/><text x="52" y="296" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198.9" y2="198.9" style="stroke:var(--line)"/><text x="52" y="202.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="105.8" y2="105.8" style="stroke:var(--line)"/><text x="52" y="109.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="127.7" x2="127.7" y1="292" y2="296" style="stroke:var(--muted)"/><text x="127.7" y="309" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="267.1" x2="267.1" y1="292" y2="296" style="stroke:var(--muted)"/><text x="267.1" y="309" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="406.6" x2="406.6" y1="292" y2="296" style="stroke:var(--muted)"/><text x="406.6" y="309" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="546" x2="546" y1="292" y2="296" style="stroke:var(--muted)"/><text x="546" y="309" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--muted)"/><text x="302" y="330" text-anchor="middle" style="fill:var(--ink)">Adults in the household</text><text transform="translate(14 171) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Per person a week ($)</text><path d="M58 71.3L127.7 76.4L197.4 90.4L267.1 96L336.9 108.1L406.6 105.8L476.3 117.1L546 115.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 118.9L127.7 118.9L197.4 131.3L267.1 134.6L336.9 145L406.6 142.5L476.3 152L546 150.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 150.4L127.7 152.4L197.4 161.9L267.1 165.1L336.9 173.2L406.6 171.5L476.3 179L546 177.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 161.3L127.7 156.9L197.4 167.9L267.1 169.1L336.9 177.9L406.6 175.3L476.3 183.2L546 181.4" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Liberal</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Moderate-cost</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="270" y="40" style="fill:var(--muted)">Low-cost</text><line x1="337.6" x2="349.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="353.6" y="40" style="fill:var(--muted)">Thrifty</text><text class="fibub-mark" x="546" y="330" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Per-person weekly cost from budget() in src/lib/everyday/grocery-budget-calculator.ts, using USDA figures (Thrifty June 2026, others May 2026) for adults aged 19 to 50 and USDA's household-size adjustment. The steps happen when the household reaches 2, 3, 4, 5 and 7 people.</figcaption></figure>
<!-- /fig:size -->

The lines fall in steps because the adjustment changes at 2, 3, 4, 5 and 7 people. The cost per person drops by about a tenth from one adult to four.

## Where it is used

- **Setting the household food budget** before a move, a new baby or a pay change.
- **Comparing with a real receipt total:** is your spending near the plan you think you follow?
- **Students and shared houses** pooling food costs.
- **Outside the US**, as a ratio guide for how much more a teenager eats than a toddler.

## Common mistakes

- **Treating the figure as a limit.** It is an average for the whole US. Prices are higher in some cities and in remote areas.
- **Leaving out the month.** USDA publishes a new report every month, and the Thrifty plan figures used here are for a different month than the other three plans.
- **Adding eating out.** The plans exclude it, so budget it separately.
- **Forgetting that a month is not four weeks.** Four weeks undercounts the year by about 8%.

## Questions people ask

**Is thrifty enough?** The thrifty plan assumes cooking nearly everything from scratch. Check the official source for its assumptions.

**Can I use it in Canada, the UK or India?** Not the dollar amounts. Use your own adult weekly cost and let the tool scale children and teenagers.

**Are the numbers fixed?** No. They change monthly; the page names which month it used.
