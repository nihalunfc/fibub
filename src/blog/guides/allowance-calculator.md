---
title: "How much pocket money should a child get? Ideas, rules and examples"
seoTitle: "How much pocket money by age: simple rules and savings goals"
summary: "Common ways families set pocket money by age, whether to pay for chores, how to split money into spend, save and give, and how fast a savings goal arrives."
tools: [allowance-calculator, savings-goal, budget-calculator, compound-interest]
updated: 2026-12-08
sources:
  - "Standard arithmetic, no outside rates. The amount-per-year-of-age rule is a family rule of thumb, not an official or legal rate, and not confirmed against a published survey (checked 2026-12-08)."
  - "The spend, save and give split is a common teaching idea, not a rule. A month is counted as 52 divided by 12 weeks."
---

There is no correct amount of pocket money. What there is, in most families, is a feeling that it should rise with age, that it should teach something, and that it should not cause arguments. This guide covers the simple rules parents use, the chores question, splitting money into jars and how quickly a child can reach a goal. To follow a goal over months use the [[savings-goal]] tool; to plan the household budget around the allowance try the [[budget-calculator]]; and to show an older child how saving grows with interest, the [[compound-interest]] calculator.

## What it is

Pocket money, also called an allowance, is a regular small sum a child can spend or save as they choose. It works as practice: a child who runs out of money before the end of the week learns more from that than from a lecture.

The most common way to pick the amount is a rule of thumb: **one unit of money per year of age, per week**. A 9-year-old gets 9 a week, a 14-year-old 14. Some families use half or one and a half units per year instead. The rule gives a starting number, and the right level depends on what the child is expected to buy: a bus fare, snacks, phone credit, or only treats.

Many families add a **chores bonus**: a small payment for jobs beyond ordinary help at home, such as washing the car. Others keep chores and money separate, so helping at home stays a family duty.

A popular teaching idea is to **split each payment** into jars: spend, save and give, for example 50, 40 and 10 percent. Only the save jar counts towards a goal.

## How to use it

1. Set the age and the amount per year of age; pick weekly, fortnightly or monthly pay.
2. Add paid chores per week and the pay for each, or leave them at 0.
3. Set the spend, save and give percentages, which must add up to 100.
4. Enter a goal with its cost, what is already saved, and a start date.
5. Read the pay per period, the split, and the weeks and date to reach the goal.

## A worked example

A 9-year-old gets 1 per year of age: 9 a week. Three paid chores at 0.50 add 1.50, so 10.50 a week, or 45.50 a month (10.50 × 52 ÷ 12). At 50, 40 and 10 percent, each week brings 5.25 to spend, 4.20 to save and 1.05 to give. A 120 bike with 10 already saved needs 110 more, which takes 27 weeks at 4.20 (26.2 rounded up). Starting on 8 December 2026 that lands around 15 June 2027. Saving only 10 percent would take 105 weeks, and saving 60 percent only 18.

## Checked with the tools

The sums were run through the calculator's own code (`src/lib/everyday/allowance-calculator.ts`) in Node: `baseWeekly(9, 1)` is 9, `weeklyTotal(9, 3, 0.5)` is 10.5, `split()` gives 5.25, 4.2 and 1.05, and `weeksToGoal(120, 10, 4.2)` is 27. Adding 27 weeks to 8 December 2026 gives 15 June 2027.

The chart sends the same child's 10.50 a week through `weeksToGoal()` for every save share from 5 to 95 percent. The line falls steeply at first and then flattens. Moving from 10 to 20 percent saves 52 weeks, while going from 40 to 60 percent saves only 9.

<!-- fig:weeks -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A child with 10.5 a week saving a 110 gap takes 105 weeks at 10 % saved, 27 at 40 % and 18 at 60 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Weeks to reach a 120 goal</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Weeks to reach a 120 goal</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="221.5" y2="221.5" style="stroke:var(--line)"/><text x="52" y="225.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="171.1" y2="171.1" style="stroke:var(--line)"/><text x="52" y="175.1" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="120.6" y2="120.6" style="stroke:var(--line)"/><text x="52" y="124.6" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="135.1" x2="135.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="135.1" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="237.8" x2="237.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="237.8" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="340.5" x2="340.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="340.5" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="443.3" x2="443.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="443.3" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Share of pocket money saved (%)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weeks</text><path d="M58 60.1L83.7 166L109.4 201.4L135.1 218.5L160.7 229.6L186.4 236.7L212.1 241.7L237.8 244.8L263.5 247.8L289.2 250.8L314.8 251.8L340.5 253.8L366.2 254.8L391.9 256.9L417.6 257.9L443.3 257.9L468.9 258.9L494.6 259.9L520.3 259.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="83.7" cy="166" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="135.1" cy="218.5" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="237.8" cy="244.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="340.5" cy="253.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Weeks</text><circle cx="125" cy="36" r="4" style="fill:var(--c-tools)"/><text x="136" y="40" style="fill:var(--muted)">Examples</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Whole weeks to save 110 more towards a 120 goal (10 already saved) when 10.50 a week comes in, against the share that is saved. The dots mark 10, 20, 40 and 60 percent.</figcaption></figure>
<!-- /fig:weeks -->

## Where it is used

- **Families** setting a start amount and reviewing it each birthday.
- **Grandparents and carers** who give regular gifts and want a plan.
- **Teachers** running money lessons on budgeting.
- **Shared households** where one adult pays several children a different amount.

## Common mistakes

- **Never changing the amount.** Review at each birthday, or the amount stops matching the child's costs.
- **Paying too little to learn from.** If everything is already bought for the child, the money teaches nothing.
- **Rescuing every overspend.** Running out is the lesson; an advance now and then is fine if repaid.
- **Setting a goal too far away.** A 105-week goal can feel endless to a child. Break it into smaller steps.
- **Forgetting that a month is more than four weeks.** 4 × weekly is 42 here, but the real monthly figure is 45.50.

## Questions people ask

**Should pocket money depend on grades or behaviour?** Most advisers suggest keeping it separate, so that money does not become a reward or punishment for everything.

**At what age should it start?** Often from about 5 or 6, when a child understands that coins have value. Younger children can start with very small amounts.

**Should we put it in a bank account?** For older children a savings account teaches interest. Check the rate and any fees at the official source of the bank.
