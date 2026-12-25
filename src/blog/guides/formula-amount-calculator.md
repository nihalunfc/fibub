---
title: "How much formula should a baby drink? Ounces by weight, age and feed"
seoTitle: "How much formula should a baby drink at each age?"
summary: "The 2.5 ounces per pound rule for formula, why daily intake levels off near 32 ounces, how feeds change with age, and how to read it. Not medical advice."
tools: [formula-amount-calculator, baby-feeding-log, breast-milk-storage, baby-growth-percentile]
updated: 2026-12-08
sources:
  - "American Academy of Pediatrics, HealthyChildren.org, Amount and schedule of baby formula feedings (healthychildren.org/English/ages-stages/baby/formula-feeding/Pages/amount-and-schedule-of-formula-feedings.aspx), opened 2026-12-08: about 2.5 fl oz (75 ml) per pound of body weight per day, usually no more than about 32 fl oz (960 ml) in 24 hours; 1 to 2 fl oz a feed in the first week, 3 to 4 fl oz by the end of the first month, 6 to 8 fl oz a feed at 6 months. Check the official source."
  - "Feeds a day by age are fibub's reading of the same page and are not an official table."
---

New parents often ask how much formula is the right amount and worry when the bottle is not finished. This guide explains the one rule of thumb pediatricians quote, how it turns into a daily total and a per-feed amount, and where it stops being useful. It is general information, not medical advice. For numbers on your own baby use the [[formula-amount-calculator]], record what is actually taken in the [[baby-feeding-log]], and see how your baby is growing with [[baby-growth-percentile]].

## What it is

The American Academy of Pediatrics gives a simple average: a baby takes about **2.5 fluid ounces of formula a day for every pound** of body weight (75 ml per 453 g). A 10 pound baby therefore takes around 25 ounces in 24 hours. The same page adds that most babies do not need more than about **32 ounces a day**, so the rule is a rising line that flattens out.

Dividing the day by the number of feeds gives the amount for each bottle. Newborns feed about eight times in 24 hours, so a 7 pound baby at 17.5 ounces a day takes roughly 2.2 ounces a feed. By six months most babies have four or five feeds, so the same daily amount means bigger bottles, 6 to 8 ounces, as the AAP says (the tool uses four feeds from six months).

None of this is a target to force. Babies adjust their own intake day to day, and the AAP advises talking to a pediatrician if your baby consistently wants much more or much less than the average.

## How to use it

1. Enter the weight in pounds or kilograms and the age in weeks or months.
2. Read the daily total and the per-feed amount; switch between ounces and millilitres if your bottle is marked in ml.
3. Open the plan box if your doctor gave you a different figure or feeding pattern.
4. Offer the bottle when your baby shows hunger and stop when they turn away.

## A worked example

A baby weighs 10 lb at 2 months. 10 x 2.5 = 25 fl oz a day, which is about 740 ml. With six feeds a day that is 4.17 fl oz, about 123 ml, a feed. Another baby is 16 lb at 6 months: by the rule 16 x 2.5 = 40 fl oz, but the usual limit holds the daily amount at 32 fl oz; with four feeds each is 8 fl oz, about 237 ml, the top of the 6 to 8 fl oz the AAP quotes at six months. A newborn of 4.5 kg (9.92 lb, aged 2 weeks) is about 24.8 fl oz a day, over eight feeds about 3.1 fl oz each, though in the first week the real amounts are 1 to 2 ounces.

## Checked with the tools

Every figure above was run through the calculator's own code (`src/lib/everyday/formula-amount-calculator.ts`) in Node: `formula()` returned 25 fl oz and 4.17 fl oz for the first baby, 32 fl oz with the cap flag and 8 fl oz a feed for the second, and 24.8 fl oz over 8 feeds for the newborn. The chart plots the daily amount against weight from 4 to 20 pounds.

<!-- fig:daily -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The rule climbs from 10 oz at 4 lb to 50 oz at 20 lb; the tool's answer stops at 32 oz from 12.8 lb." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Daily formula by baby weight</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Daily formula by baby weight</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">50</text><line x1="88.5" x2="88.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="88.5" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="241" x2="241" y1="252" y2="256" style="stroke:var(--muted)"/><text x="241" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="393.5" x2="393.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="393.5" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Weight (pounds)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Fluid ounces a day</text><line x1="58" x2="546" y1="122.7" y2="122.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="117.7" text-anchor="end" style="fill:var(--muted)">usual limit 32 oz</text><path d="M58 211.6L73.3 206.6L88.5 201.5L103.8 196.5L119 191.4L134.3 186.4L149.5 181.3L164.8 176.3L180 171.2L195.3 166.2L210.5 161.1L225.8 156.1L241 151L256.3 146L271.5 140.9L286.8 135.9L302 130.8L317.3 125.8L332.5 120.7L347.8 115.6L363 110.6L378.3 105.6L393.5 100.5L408.8 95.4L424 90.4L439.3 85.4L454.5 80.3L469.8 75.3L485 70.2L500.3 65.1L515.5 60.1L530.8 55.1L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 211.6L73.3 206.6L88.5 201.5L103.8 196.5L119 191.4L134.3 186.4L149.5 181.3L164.8 176.3L180 171.2L195.3 166.2L210.5 161.1L225.8 156.1L241 151L256.3 146L271.5 140.9L286.8 135.9L302 130.8L317.3 125.8L332.5 122.7L347.8 122.7L363 122.7L378.3 122.7L393.5 122.7L408.8 122.7L424 122.7L439.3 122.7L454.5 122.7L469.8 122.7L485 122.7L500.3 122.7L515.5 122.7L530.8 122.7L546 122.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Rule (2.5 oz a pound)</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="251.2" y="40" style="fill:var(--muted)">Shown by the tool</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Daily formula from formula() for babies of 4 to 20 pounds. The dashed line is the plain 2.5 fl oz per pound rule; the solid line is held at the usual 32 fl oz limit from 12.8 pounds. An estimate, not medical advice.</figcaption></figure>
<!-- /fig:daily -->

The line climbs 2.5 ounces for each pound until it reaches 32 ounces at 12.8 pounds, then stays flat.

## Where it is used

- Checking whether a bottle size fits your baby's age.
- Planning how much to make up at night or take out for the day.
- Comparing what a childcare provider gives to what you give at home.
- Sharing a rough figure with a grandparent or babysitter.

## Common mistakes

- Treating the rule as a minimum for every feed. It is an average over the day.
- Pushing a baby to finish a bottle.
- Using the rule for a breastfed baby, whose intake varies more.
- Continuing the rule past 12 months, when solid food and other drinks count.
- Forgetting that a baby who was premature may follow a plan from the doctor.

## Questions people ask

**Why is my baby taking more than the figure?** Growth spurts and hot days do it; talk to your doctor if it lasts. **Is the 32 ounce limit a hard rule?** It is a usual ceiling, not a reason to ignore a hungry baby; ask your pediatrician. **Should I wake a baby to feed?** Newborns often need waking; your care team will say for how long. **Does the number change with kilograms?** Only the units: the tool converts 1 kg to 2.2 lb.
