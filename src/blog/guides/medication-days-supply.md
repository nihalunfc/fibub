---
title: "Will my prescription last? Working out days of supply and a refill date"
seoTitle: "Days of supply explained: how long will a prescription last?"
summary: "How pharmacies and patients count days of supply for tablets, liquids, inhalers and insulin pens, why priming and opened-pen limits matter, and when to refill."
tools: [medication-days-supply, medicine-schedule, date-calculator, medical-expense-tax]
updated: 2026-12-08
sources:
  - "Plain arithmetic, no outside rates or drug data. Insulin pen priming and the days an opened pen or vial may be used come from the product leaflet: check the official source and ask your pharmacist. Not re-opened on an official page 2026-12-08."
---

Running out of a regular medicine on a Sunday, or after the pharmacy has shut, is avoidable with one small sum. This guide explains how days of supply are counted so you can see when a pack ends and when to ask for the next one. It is arithmetic only and not medical advice: use the dose on your label. To do the sum for your own pack, use the [[medication-days-supply]] tool; to plan reminders through the day, use the [[medicine-schedule]]; and to count calendar days between two dates, the [[date-calculator]].

## What it is

**Days of supply** is the number of days a dispensed amount lasts at the prescribed use. The formula is the same for every form:

days = (amount in the pack, minus anything already used) / (amount per dose, plus anything lost per dose) / doses per day

For **tablets and capsules** the units are tablets. For **liquids** use millilitres and the dose in ml. An **inhaler** is counted in puffs, and some need priming puffs. An **insulin pen or vial** is counted in units, and most pens ask you to prime with a couple of units before each injection, which uses up supply. Insulin pens and vials also usually have a limit of days after first use, often around 28, after which they should be discarded even if some is left. Whichever runs out first sets your real days of supply.

Round down: a half day left is not a dose. If a dose is a fraction of a tablet, count it in tablets (half a tablet is 0.5), and if you take a medicine only on some days, use a fraction of a dose per day, such as 0.5 for every other day or about 0.14 for once a week.

## How to use it

1. Find the pack amount on the label or leaflet, and the dose and number of doses a day on the prescription.
2. Add any priming or loss per dose, and subtract anything already used.
3. Divide, and round down to whole days.
4. Count from the first day you take it to get the last day with a dose, and subtract a few days to get the date to ask for a refill.

## A worked example

60 tablets, one a dose, twice a day: 60 / 1 / 2 = 30 days. Starting on 8 December 2026 the last day with a dose is 6 January 2027. If you ask for a refill 7 days early, that is 30 December 2026. An insulin pen of 300 units with a 20-unit dose and 2 units priming, twice a day: 300 / 22 = 13.6, so 13 whole doses, which at 2 a day is 6.5, shown as 6 days. A 200-puff inhaler with 8 puffs used, 2 puffs four times a day: 192 / 2 / 4 = 24 days.

## Checked with the tools

The numbers were run through the tool's own code (`src/lib/everyday/medication-days-supply.ts`) in Node: `supply()` gave 30, 6 and 24 days and `dates()` gave 6 January 2027, 7 January 2027 and 30 December 2026 for the tablet case. The chart shows how the days change with doses a day for a 60-tablet pack and for a 90-tablet pack.

<!-- fig:perday -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="60 tablets last 60 days at one a day, 30 at two and 15 at four; 90 tablets last 90, 45 and 22." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days a pack lasts by doses a day</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days a pack lasts by doses a day</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="127.7" x2="127.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="127.7" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="197.4" x2="197.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="197.4" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="267.1" x2="267.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="267.1" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="336.9" x2="336.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="336.9" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="406.6" x2="406.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="406.6" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="476.3" x2="476.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="476.3" y="269" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Doses a day (1 tablet each)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days</text><path d="M58 70.2L127.7 161.1L197.4 191.4L267.1 207.6L336.9 215.6L406.6 221.7L476.3 227.8L546 229.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 130.8L127.7 191.4L197.4 211.6L267.1 221.7L336.9 227.8L406.6 231.8L476.3 235.8L546 237.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">90 tablets</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="172" y="40" style="fill:var(--muted)">60 tablets</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Days of supply from supply() for a 60-tablet and a 90-tablet pack at one tablet a dose, from one to eight doses a day. Days fall in proportion: doubling the doses halves the days.</figcaption></figure>
<!-- /fig:perday -->

Doubling the doses a day halves the days: 60 tablets last 60 days at one a day, 30 at two and 15 at four.

## Where it is used

- Ordering repeat prescriptions before travel.
- Checking that a 30 or 90 day fill really lasts that long.
- Planning insulin, where priming and the opened-pen limit change the answer.
- Working out the cost per day for a medical expense claim.

## Common mistakes

- Forgetting priming units, which make a pen run out sooner.
- Ignoring the days-after-opening limit.
- Counting the first day twice, or not at all.
- Changing a dose to stretch a supply. Talk to the prescriber or pharmacist instead.
- Waiting until the last day to ask, when the pharmacy may need time to order.

## Questions people ask

**How early can I refill?** It depends on the pharmacy and plan; ask them. **Do missed doses change the answer?** Yes, they leave more in the pack; use the already-used box to adjust. **What about every other day?** Use 0.5 doses a day. **Is this medical advice?** No, it is only arithmetic on the numbers you type.
