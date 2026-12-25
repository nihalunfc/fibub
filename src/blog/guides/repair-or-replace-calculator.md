---
title: "Is it worth repairing an old appliance? Cost per year explained"
seoTitle: "Is it worth repairing an old appliance?"
summary: "When fixing a fridge or washing machine pays off: compare cost per year, see how long the repair must last, and why the 50% rule can mislead."
tools: [repair-or-replace-calculator, electricity-cost, warranty-tracker]
updated: 2026-12-25
sources:
  - "The 11-year fridge lifetime is the low end of the range in AARP, 'lifespan of appliances' (aarp.org/home-living/lifespan-of-appliances/), checked 2026-12-25. Prices and running costs in the example are made up."
---

The fridge stops cooling, the technician names a price, and you have about five minutes to decide. The useful question is not "is that a lot?" but "what does each choice cost me per year?" This guide shows that sum, the point where the answer flips, and where the popular 50% rule goes wrong. Try your own numbers in the [[repair-or-replace-calculator|repair or replace calculator]]. Before you pay anyone, look in your [[warranty-tracker]], and find what the old machine costs to run with [[electricity-cost]].

## What it is

Both choices buy the same thing: years of a working appliance. A repair buys a few years for a small price, and a new machine buys many for a large one. To compare them, divide by the years.

repair per year = repair price ÷ extra years + running cost of the old one

replace per year = new price ÷ its lifetime + running cost of the new one

The smaller number wins. The hard part is the extra years, because nobody knows them. So it helps to turn the sum around and ask how long the repair **must** last to be the better deal:

years needed = repair price ÷ (replace per year − old running cost)

That is a question a technician can answer. "Will it last six more years?" gets a more honest reply than "is it worth fixing?"

The **50% rule** says to replace when the repair costs more than half the price of a new one. It is quick, but it leaves out age and energy. A repair at 30% of the new price can still be a poor deal on a machine near its end, and a repair at 55% can be fine on one that is two years old.

## How to use it

1. Ask for the full repair price, with call-out, parts and tax.
2. Ask which part failed and what usually fails next on this model.
3. Put in your honest guess for the extra years. Typical lifetimes are only a starting point.
4. Price a new one with delivery, fitting and taking the old one away.
5. Add yearly running costs, which matter most for fridges, dryers and water heaters.
6. Read the years needed, and decide whether you believe the repair will last that long.

## A worked example

A fridge is 7 years old. The repair is $340 and should give about 4 more years. It uses $95 of electricity a year. A new one costs $1,100 with delivery, should last 11 years and uses $55 a year.

- Repair: 340 ÷ 4 + 95 = $180 a year.
- Replace: 1,100 ÷ 11 + 55 = $155 a year.

Replacing is $25 a year cheaper, although the repair is only 31% of the new price. The 50% rule would have said to fix it. The repair would be worth at most (155 − 95) × 4 = $240. If the technician expected 8 more years, the repair would cost 340 ÷ 8 + 95 = $137.50 a year and would win.

## Checked with the tools

The numbers were worked out by `repairOrReplace()` in `src/lib/everyday/repair-or-replace-calculator.ts`, the same code as the page. The chart changes one thing only, how long the repair lasts.

<!-- fig:years -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Repairing costs 265 a year if it lasts 2 years, 180 at 4 and 123 at 12; replacing is 155 a year. The lines cross at 5.7 years." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The repair has to last long enough</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The repair has to last long enough</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="210.3" y2="210.3" style="stroke:var(--line)"/><text x="52" y="214.3" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="148.7" y2="148.7" style="stroke:var(--line)"/><text x="52" y="152.7" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">250</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Years the repair lasts</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost per year ($)</text><path d="M58 68.5L106.8 138.4L155.6 173.3L204.4 194.3L253.2 208.3L302 218.3L350.8 225.8L399.6 231.6L448.4 236.2L497.2 240L546 243.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 204.2L106.8 204.2L155.6 204.2L204.4 204.2L253.2 204.2L302 204.2L350.8 204.2L399.6 204.2L448.4 204.2L497.2 204.2L546 204.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Repair</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="143.2" y="40" style="fill:var(--muted)">Replace</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>repairOrReplace() in src/lib/everyday/repair-or-replace-calculator.ts for the fridge in this guide, for repairs that last 2 to 12 years.</figcaption></figure>
<!-- /fig:years -->

The lines cross at 5.7 years. Below that the new fridge is cheaper per year, above it the repair is. The curve is steep on the left: a repair that fails after 2 years costs $265 a year, while the gain from lasting 12 years instead of 8 is small. A short-lived repair is the real risk.

## Where it is used

- **Kitchen and laundry machines**, where lifetimes are fairly well known.
- **Phones and laptops**, with a new battery or screen as the repair and a shorter lifetime.
- **Cars**, with fuel and insurance as running costs.
- **Tools and garden machines** in a small business, where a breakdown also costs working time.

## Common mistakes

- **Counting what you already paid.** The old price is gone either way. Only money from today on counts.
- **Forgetting removal and fitting.** They can add a good part to the price of the new one.
- **Believing the energy label for the old machine.** An old fridge with worn seals can use more than its label says.
- **Repairing the same thing twice.** If a second part goes within months, use a shorter lifetime for the next repair.

## Questions people ask

**Is there a safe answer when the two are close?** If they are within a few dollars a year, the repair keeps cash in your pocket and creates less waste.

**Do extended warranties change this?** They can turn the repair price into zero for some years. Check what is excluded before you count on it.

**When should I replace without doing the sum?** When it is unsafe: a burning smell, a gas smell, shocks or a recall. Stop using it and follow the maker's or a technician's advice.
