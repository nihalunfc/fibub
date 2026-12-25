---
title: "Why raw mince keeps 2 days but leftovers keep 4: how fridge and freezer times work"
seoTitle: "Why fridge times differ: raw meat, leftovers and freezing"
summary: "Why cold slows bacteria but does not stop them, why ground meat spoils fastest, what freezer times measure, and how to count a use-by date."
tools: [food-storage-times, thawing-time-calculator, meal-planner, grocery-list-maker]
updated: 2026-12-06
sources:
  - "Fridge and freezer times are fibub's own wording of the USDA Food Safety and Inspection Service Cold Food Storage Chart and the FDA / USDA FoodKeeper (fsis.usda.gov, foodsafety.gov): for example raw ground meat 1 to 2 days fridge and 3 to 4 months freezer, raw steaks 3 to 5 days and 6 to 12 months, leftovers 3 to 4 days, milk 1 week, eggs in the shell 3 to 5 weeks. Written from memory and not re-checked online on 2026-12-05. Produce times (apples, carrots, lettuce, berries) are approximate. Check the official source."
  - "Safe temperatures from USDA FSIS: fridge 40 F (4 C) or below, freezer 0 F (-18 C), danger zone 40 to 140 F, 2 hours out (1 hour above 90 F), poultry and leftovers 165 F (74 C), ground meat 160 F (71 C), steaks, chops, roasts and fish 145 F (63 C). Health Canada and the UK Food Standards Agency (fridge 5 C or below; advises eating cooked rice within 1 day) were not re-read for figures on 2026-12-05."
---

Food storage charts give very different numbers for foods that seem alike: a raw steak keeps 3 to 5 days, the same beef minced keeps 1 to 2, and once cooked it keeps 3 to 4. This article explains the reasons, so the charts make sense and you can judge foods that are not on them. It is for home cooks, students living alone and anyone batch-cooking for the week. The figures are general guidance, not medical advice, and they assume food kept cold the whole time; check the official source where you live. Planning to defrost something? The [[thawing-time-calculator]] gives fridge and cold-water times. To cook what you already have before it runs out, plan the week with the [[meal-planner]] and shop with the [[grocery-list-maker]].

## What it is

**Cold slows bacteria; it does not kill them.** Most food-poisoning bacteria grow fastest between about 5 °C and 60 °C (40 °F to 140 °F), the "danger zone". At 4 °C (40 °F) or below they multiply slowly, so a fridge buys days, not weeks. A few, such as *Listeria*, still grow slowly in the cold, which is why ready-to-eat foods have limits too.

**Surface area explains the meat numbers.** Bacteria on a whole steak live mostly on its surface. Mincing spreads them through the whole mass and gives them far more surface, so ground meat spoils much faster. Poultry and fish carry more bacteria to start with and spoil quickly whole or not.

**Cooking resets the count, but not to zero for long.** Cooking to a safe inside temperature (74 °C or 165 °F for poultry and leftovers) kills most bacteria. Leftovers then pick up new ones from air, spoons and containers, so they get a fresh but short window: 3 to 4 days.

**Some foods last because of what is in them.** Salt and curing (bacon), acid (yogurt, mayonnaise) and a sealed shell (eggs) all slow spoilage, which is why those sit higher on the chart.

**Freezer times are about quality, not safety.** At −18 °C (0 °F) bacteria cannot grow at all, so frozen food stays safe indefinitely. The month figures say when taste and texture start to suffer: fat slowly goes rancid and ice crystals dry the surface (freezer burn). Fatty fish therefore has a shorter freezer time than lean fish.

## How to use it

1. Open the [[food-storage-times|fridge and freezer chart]] and type a food, or tap a group such as raw meat or cooked food.
2. Read the fridge and freezer columns, and any note under the food's name.
3. Press **Countdown** on a row to send that food to the use-by counter.
4. Choose fridge or freezer and pick the date you cooked, opened, bought or froze it.
5. Read the use-by date and the days left. The tool uses the shorter end of the range; the longest date is shown in the note.

## A worked example

You buy fresh salmon on **Thursday 10 December 2026**.

- **Fridge:** fatty fresh fish keeps 1 to 2 days, so cook it by **Friday 11 December**, Saturday 12 December at the very latest.
- **Freezer:** frozen the same day, fatty fish keeps best quality for 2 to 3 months, so **Wednesday 10 February 2027**, up to Wednesday 10 March. After that it is still safe if kept frozen, but may taste flat.

On New Year's Eve you make a big pot of soup.

- **Fridge:** soups and stews keep 3 to 4 days, so eat it by **Sunday 3 January 2027**.
- **Freezer:** 2 to 3 months, so best by **Sunday 28 February 2027**, up to Wednesday 31 March.

## Checked with the tools

Each date was worked out in Node with the tool's own table and date functions (`FOODS`, `addDays` and `addMonths` in `src/lib/everyday/food-storage-times.ts`). That check found a bug: adding 2 months to 31 December gave 3 March, because February has no 31st and the date rolled over. The tool now stops at the last day of the month, 28 February, and a check was added to its tests. The chart plots the tool's own fridge figures for twelve common foods.

<!-- fig:fridge -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 334" role="img" aria-label="Fridge times from the tool table: raw mince, poultry, fish and sausage 1 to 2 days; steaks 3 to 5; cooked meat, rice and opened lunch meat 3 to 4 or 3 to 5; milk and bacon 7; yogurt 7 to 14; eggs 21 to 35 days." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days in the fridge at 4 °C (40 °F) or colder</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days in the fridge at 4 °C (40 °F) or colder</text><line x1="58" x2="546" y1="226.5" y2="226.5" style="stroke:var(--line)"/><text x="52" y="230.5" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="173.9" y2="173.9" style="stroke:var(--line)"/><text x="52" y="177.9" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="133.4" y2="133.4" style="stroke:var(--line)"/><text x="52" y="137.4" text-anchor="end" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="100.2" y2="100.2" style="stroke:var(--line)"/><text x="52" y="104.2" text-anchor="end" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="56.4" y2="56.4" style="stroke:var(--line)"/><text x="52" y="60.4" text-anchor="end" style="fill:var(--muted)">35</text><line x1="78.3" x2="78.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="78.3" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="119" x2="119" y1="232" y2="236" style="stroke:var(--muted)"/><text x="119" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="159.7" x2="159.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="159.7" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="200.3" x2="200.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="200.3" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="241" x2="241" y1="232" y2="236" style="stroke:var(--muted)"/><text x="241" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="281.7" x2="281.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="281.7" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="322.3" x2="322.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="322.3" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="363" x2="363" y1="232" y2="236" style="stroke:var(--muted)"/><text x="363" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="403.7" x2="403.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="403.7" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="444.3" x2="444.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="444.3" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="485" x2="485" y1="232" y2="236" style="stroke:var(--muted)"/><text x="485" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="525.7" x2="525.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="525.7" y="249" text-anchor="middle" style="fill:var(--muted)"></text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)"></text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days (log scale)</text><circle cx="78.3" cy="226.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="119" cy="226.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="159.7" cy="226.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="200.3" cy="226.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="173.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="281.7" cy="173.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="322.3" cy="173.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="173.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="403.7" cy="133.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="444.3" cy="133.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="133.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="525.7" cy="80.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="78.3" cy="193.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="119" cy="193.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="159.7" cy="193.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="200.3" cy="193.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="241" cy="149.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="281.7" cy="160.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="322.3" cy="160.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="363" cy="149.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="403.7" cy="133.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="444.3" cy="133.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="485" cy="100.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="525.7" cy="56.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Shortest</text><circle cx="146.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="157.6" y="40" style="fill:var(--muted)">Longest</text><text class="fibub-mark" x="546" y="328" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text><text transform="translate(78.3 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Raw mince</text><text transform="translate(119.0 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Chicken pieces</text><text transform="translate(159.7 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Fresh fish</text><text transform="translate(200.3 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Sausage</text><text transform="translate(241.0 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Steaks</text><text transform="translate(281.7 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Cooked meat</text><text transform="translate(322.3 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Cooked rice</text><text transform="translate(363.0 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Lunch meat</text><text transform="translate(403.7 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Milk</text><text transform="translate(444.3 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Bacon</text><text transform="translate(485.0 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Yogurt</text><text transform="translate(525.7 246) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">Eggs in shell</text></svg><figcaption>Figure 1. Fridge times from the tool's own table (fibub's wording of the USDA and FDA charts), shortest and longest, on a log scale. Raw ground and fresh foods sit at 1 to 2 days; cooked leftovers at 3 to 4; cured, sealed or acidic foods keep longer. A guide, not a promise.</figcaption></figure>
<!-- /fig:fridge -->

## Where it is used

- **Batch cooking:** labelling boxes with the cook date and a use-by date before they go in the fridge or freezer.
- **Shared kitchens:** student halls and offices, where nobody remembers whose leftovers are whose.
- **Shopping:** buying mince or fish for the day you will cook it, or freezing it the day you buy it.
- **Clearing the fridge:** a weekly check of what must be eaten first.

## Common mistakes

- **Counting from the wrong day.** Leftovers count from the day they were cooked, not the day you last ate some.
- **Leaving food out to cool.** Put leftovers in the fridge within 2 hours (1 hour on a hot day). Shallow containers cool faster.
- **A warm fridge.** Many fridges run above 4 °C. A cheap fridge thermometer tells you.
- **Thawing on the counter.** The outside warms into the danger zone while the middle is still frozen. Thaw in the fridge, in cold water or in the microwave.
- **Trusting smell.** The bacteria that cause illness often do not change the smell. When in doubt, throw it out.

## Questions people ask

**Does freezing kill bacteria?** No. It pauses them. When food thaws they start again, so thawed food follows the fridge chart.

**Why does the UK say rice within a day?** A bacterium in rice forms spores that survive cooking. The UK Food Standards Agency advises cooling rice quickly and eating it within a day; follow it if you live there.

**Is a pack's date or the chart right?** If the pack says to use it sooner, follow the pack. The chart is for food handled well at home.
