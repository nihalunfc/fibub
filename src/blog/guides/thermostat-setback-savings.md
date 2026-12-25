---
title: "Does turning the heating down at night save money? The degree-hours rule"
seoTitle: "Does turning the heating down save money?"
summary: "How the degree-hours rule turns a night or away setback into a saving on your heating bill, with a worked example, a chart and the limits of the rule."
tools: [thermostat-setback-savings, degree-days, heating-btu-calculator, electricity-cost]
updated: 2026-12-08
sources:
  - "Model: saving % = k x degree-hours a day / 8. The default k = 1% per degree F for 8 hours a day (1.8% per degree C) is an editable rule of thumb chosen by fibub as a cautious reading of the common advice that a 7 to 10 degree F setback for 8 hours a day saves about 10% a year (US Department of Energy, Energy Saver). Not re-opened on 2026-12-08: check the official source. Not a confirmed figure."
---

Most people have heard that turning the thermostat down saves money, but not how much, or why. This article explains the idea behind the numbers in the thermostat setback tool. To see how cold your climate is, look at [[degree-days]]; to size a heater, use the [[heating-btu-calculator]]; and to cost an electric heater, try [[electricity-cost]].

## What it is

A warm house loses heat to the cold outside at a rate that depends on the **temperature difference**. If you keep the inside 20 degrees warmer than the outside, you lose more than if it is 13 degrees warmer. Lower the thermostat and the difference falls, so the heat loss falls, and the heating system runs less. That is why a **setback** (a lower setting for part of the day) saves energy.

The saving depends on how many degrees you lower it and for how long. Multiplying the two gives **degree-hours**: 7 degrees for 8 hours is 56 degree-hours a day. The tool turns that into a percentage with a simple rule: **saving % = k x degree-hours / 8**, where **k** is the percent saved per degree, held for 8 hours a day. The default of 1% per degree Fahrenheit (1.8% per degree Celsius) is a cautious, editable rule of thumb based on the widely quoted advice that a 7 to 10 degree F setback for 8 hours saves about 10% a year. Check the official source. Real savings depend on your climate, insulation and heating system; a mild climate or a heat pump will often save less.

## How to use it

1. Choose Fahrenheit or Celsius.
2. Type the yearly heating bill. Use only the heating part.
3. Type how many degrees lower the night setting is and for how many hours.
4. If the home is empty during the day, add that setback too. The two should not overlap.
5. Read the yearly saving, the percentage and the new bill. Change the rule if your own bills tell a different story.

## A worked example

A home pays 1,200 a year for heating. The night setback is 7 degrees F for 8 hours: 7 x 8 = 56 degree-hours, 56 / 8 x 1% = **7%**, so the saving is **84 a year**, and the bill is about 1,116. Add a 5 degree F setback for 9 hours on workdays and the total is 101 degree-hours, **12.6%**, or about **152 a year** (151.5). In Celsius, 4 degrees C for 8 hours with a 1.8% rule gives 7.2%, which matches 7.2 degrees F.

## Checked with the tools

Every number above was run through the tool's own code (`src/lib/everyday/thermostat-setback-savings.ts`) in Node: `setbackSavings([{degrees:7,hours:8}], 1, 1200)` gave 56 degree-hours, 7% and 84; adding `{degrees:5,hours:9}` gave 101 degree-hours, 12.625% and 151.5; and `setbackSavings([{degrees:4,hours:8}], 1.8, 1200)` gave 7.2% and 86.4.

The chart asks the same function for the saving on a 1,200 bill for setbacks of 1 to 10 degrees F, for 4, 8 and 12 hours a day. The model is a straight line: twice the degrees or twice the hours saves twice as much, which is a simplification; real savings flatten out when the house gets cold.

<!-- fig:saving -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With the default 1% per degree F for 8 hours, savings grow in a straight line with degrees and with hours." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Yearly saving on a 1,200 heating bill</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Yearly saving on a 1,200 heating bill</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">200</text><line x1="112.2" x2="112.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="112.2" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="329.1" x2="329.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="329.1" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="437.6" x2="437.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="437.6" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Degrees F lower</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Saving a year</text><path d="M58 265.3L112.2 258.7L166.4 252L220.7 245.4L274.9 238.7L329.1 232L383.3 225.4L437.6 218.7L491.8 212.1L546 205.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 258.7L112.2 245.4L166.4 232L220.7 218.7L274.9 205.4L329.1 192.1L383.3 178.8L437.6 165.4L491.8 152.1L546 138.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L112.2 232L166.4 212.1L220.7 192.1L274.9 172.1L329.1 152.1L383.3 132.1L437.6 112.2L491.8 92.2L546 72.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">4 h a day</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">8 h a day</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="255.6" y="40" style="fill:var(--muted)">12 h a day</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The tool's saving for 1 to 10 degree F setbacks held 4, 8 or 12 hours a day, at the default 1% per degree F. The rule is a straight line by design, an editable rule of thumb, not measured data.</figcaption></figure>
<!-- /fig:saving -->

## Where it is used

- **Homes with a programmable or smart thermostat.** To pick a schedule worth the effort.
- **Holiday homes and second homes.** Where a deep setback saves most.
- **Landlords and small offices.** To explain a schedule to tenants and staff.
- **Energy audits.** As a quick check before measuring real data.

## Common mistakes

- **Using the whole bill.** Cooking and hot water do not respond to the thermostat. Use the heating part.
- **Overlapping hours.** Night and away hours cannot add up to more than 24.
- **Expecting the same saving with a heat pump.** Heat pumps may use backup heaters to catch up, which cancels some of the saving.
- **Setting it too low.** Keep above a safe minimum so pipes do not freeze and walls do not get damp.
- **Treating the answer as exact.** It is an estimate to compare plans, not a promise.

## Questions people ask

**Does it use more energy to reheat the house than it saved?** Not usually. The house loses heat more slowly while cooler, so it is cheaper overall, though the effect is smaller in very leaky or very well insulated homes.

**What is a sensible night temperature?** Many people choose 3 to 4 degrees C (about 7 degrees F) lower. Check what is comfortable and safe for you.

**Why does the tool let me edit the percent?** Because no single figure fits every home. Compare it with a winter of your own bills.
