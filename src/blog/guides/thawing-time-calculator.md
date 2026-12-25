---
title: "Why frozen meat thaws so slowly, and the safe ways to thaw it"
seoTitle: "Why frozen meat thaws so slowly, and safe ways to thaw it"
summary: "Why a frozen turkey takes days in the fridge but hours in cold water, why the counter is unsafe, and how the 4 to 5 lb a day rule becomes a start time."
tools: [thawing-time-calculator, roast-time, food-storage-times, kitchen-timers]
updated: 2026-12-06
sources:
  - "USDA Food Safety and Inspection Service (fsis.usda.gov), The Big Thaw: refrigerator thawing takes about 24 hours for each 4 to 5 pounds; cold water thawing takes about 30 minutes per pound with the water changed every 30 minutes; microwave thawing follows the oven manual and the food is cooked immediately; a thawed turkey keeps 1 to 2 days in the fridge. Turkey charts: fridge 4 to 12 lb 1 to 3 days, 12 to 16 lb 3 to 4 days, 16 to 20 lb 4 to 5 days, 20 to 24 lb 5 to 6 days; cold water 2 to 6, 6 to 8, 8 to 10 and 10 to 12 hours. Written from memory of the USDA pages and not re-checked online on 2026-12-05. Check the official source."
  - "Health Canada and the UK Food Standards Agency give the same safe-thawing methods (fridge, cold water, microwave; never on the counter) but were not re-read for figures on 2026-12-05. Cooking from frozen taking at least 50% longer is USDA advice."
  - "The 'overnight, at least 8 to 24 hours' range for small packs of steaks, chops, pieces and ground meat is fibub's reading of USDA's advice that small packages may thaw overnight."
---

Every year someone discovers on the morning of a big meal that the turkey is still frozen in the middle. Thawing is slow for good physical reasons, and the safe methods are slow on purpose. This guide explains why, for home cooks, students cooking their first roast and anyone planning a holiday meal, and shows how the Thawing time calculator turns the food-safety rules into a start time. Once the meat is thawed, work out the oven time with [[roast-time]]; check how long the leftovers keep with [[food-storage-times]]; and set reminders for each water change with [[kitchen-timers]]. This is general food-safety guidance, not medical advice; check the official source for your country.

## What it is

**Why thawing is slow.** Heat has to travel from the outside of the food to the frozen centre, and melting ice soaks up a lot of heat without getting any warmer. A big bird or roast is thick, so the centre is far from the surface and stays frozen long after the outside has softened.

**Why not on the counter?** Bacteria grow fastest between 40 and 140 °F (4 and 60 °C), the "danger zone". On the counter the outside of the food sits in that zone for hours while the middle is still ice. The safe methods keep every part of the food cold until it is cooked.

**The three safe methods** (USDA, with similar advice from Health Canada and the UK Food Standards Agency):

- **Fridge**: the slowest but safest. USDA's rule is about **24 hours for every 4 to 5 lb** (roughly 1 day per 2 kg). The calculator gives both ends: weight ÷ 5 × 24 hours, and weight ÷ 4 × 24 hours. Thawed meat then keeps 1 to 2 days in the fridge, so you can start early.
- **Cold water**: much faster, because water carries heat to the surface far better than air. Allow about **30 minutes per pound**, keep the food in a leak-proof bag, fully covered, and change the water every 30 minutes so it stays cold. Cook straight after.
- **Microwave**: follow the oven's manual, and cook at once, as some parts may have started to cook.

Small, thin pieces such as steaks, chops and mince thaw faster, so the calculator shows them as "at least overnight" in the fridge.

## How to use it

1. Under **What are you thawing?**, pick the **Food**: a whole turkey, a whole chicken, duck or goose, a large roast or ham, steaks and pieces, or mince.
2. Type the **Weight** and choose pounds or kilograms under **Unit**.
3. Set **Cooking day and time (when it goes in the oven)**.
4. Read **In the fridge (safest)**, **In cold water (faster)** and **In the microwave**, each with its start time.
5. Press **Copy plan** to paste the times into a note or calendar.

## A worked example

A family is roasting a **6 kg turkey** for lunch, going into the oven at **1 pm on Sunday 10 January 2027**.

- **Weight**: 6 kg × 2.2046 = **13.2 lb**.
- **Fridge**: 13.2 ÷ 5 × 24 = **63.5 hours** to 13.2 ÷ 4 × 24 = **79.4 hours**, which is 2.6 to 3.3 days. USDA's chart for a 12 to 16 lb bird says 3 to 4 days.
- **Latest fridge start**: 79.4 hours before 1 pm Sunday is **Thursday 7 January at 5:38 am**. Because it keeps for 2 days once thawed, starting from Tuesday 5 January is also fine. In practice, Wednesday evening is a comfortable choice.
- **Cold water instead**: 13.2 × 30 minutes = **6.6 hours**, so start by **6:23 am on Sunday**, with about 13 water changes.

For a smaller meal, a **1.5 kg pork roast** (3.3 lb) needs **15.9 to 19.8 hours** in the fridge or about **1.7 hours** in cold water, and a 1.2 lb pack of steaks needs at least overnight in the fridge or **36 minutes** in cold water.

## Checked with the tools

All the times above came from the calculator's own code, `fridgeHours()`, `waterHours()`, `hoursText()` and the stored USDA turkey chart in `src/lib/everyday/thawing-time-calculator.ts`, run in Node, with the start times worked out the same way the page does. The chart shows the two fridge rules and the cold-water rule across turkey weights, with the longest time in USDA's own chart for each weight band.

<!-- fig:thaw -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Fridge thawing takes about a day for every 4 to 5 lb; cold water takes 30 minutes a pound, so even a 24 lb bird thaws in half a day." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Thawing a whole turkey: fridge and cold water</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Thawing a whole turkey: fridge and cold water</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="208.6" y2="208.6" style="stroke:var(--line)"/><text x="52" y="212.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="145.1" y2="145.1" style="stroke:var(--line)"/><text x="52" y="149.1" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="81.7" y2="81.7" style="stroke:var(--line)"/><text x="52" y="85.7" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Weight (lb)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days</text><path d="M58 240.3L70.2 236.3L82.4 232.4L94.6 228.4L106.8 224.4L119 220.5L131.2 216.5L143.4 212.5L155.6 208.6L167.8 204.6L180 200.6L192.2 196.7L204.4 192.7L216.6 188.8L228.8 184.8L241 180.8L253.2 176.9L265.4 172.9L277.6 168.9L289.8 165L302 161L314.2 157L326.4 153.1L338.6 149.1L350.8 145.1L363 141.2L375.2 137.2L387.4 133.3L399.6 129.3L411.8 125.3L424 121.4L436.2 117.4L448.4 113.4L460.6 109.5L472.8 105.5L485 101.5L497.2 97.6L509.4 93.6L521.6 89.6L533.8 85.7L546 81.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 246.6L70.2 243.5L82.4 240.3L94.6 237.1L106.8 233.9L119 230.8L131.2 227.6L143.4 224.4L155.6 221.3L167.8 218.1L180 214.9L192.2 211.7L204.4 208.6L216.6 205.4L228.8 202.2L241 199.1L253.2 195.9L265.4 192.7L277.6 189.5L289.8 186.4L302 183.2L314.2 180L326.4 176.9L338.6 173.7L350.8 170.5L363 167.3L375.2 164.2L387.4 161L399.6 157.8L411.8 154.7L424 151.5L436.2 148.3L448.4 145.1L460.6 142L472.8 138.8L485 135.6L497.2 132.5L509.4 129.3L521.6 126.1L533.8 122.9L546 119.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 269.4L70.2 269L82.4 268.7L94.6 268.4L106.8 268L119 267.7L131.2 267.4L143.4 267.1L155.6 266.7L167.8 266.4L180 266L192.2 265.7L204.4 265.4L216.6 265.1L228.8 264.7L241 264.4L253.2 264.1L265.4 263.8L277.6 263.4L289.8 263.1L302 262.7L314.2 262.4L326.4 262.1L338.6 261.8L350.8 261.4L363 261.1L375.2 260.8L387.4 260.4L399.6 260.1L411.8 259.8L424 259.4L436.2 259.1L448.4 258.8L460.6 258.5L472.8 258.1L485 257.8L497.2 257.5L509.4 257.1L521.6 256.8L533.8 256.5L546 256.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><circle cx="253.2" cy="176.9" r="4" style="fill:var(--muted);opacity:1"/><circle cx="350.8" cy="145.1" r="4" style="fill:var(--muted);opacity:1"/><circle cx="448.4" cy="113.4" r="4" style="fill:var(--muted);opacity:1"/><circle cx="546" cy="81.7" r="4" style="fill:var(--muted);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Fridge, 4 lb a day</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="229.6" y="40" style="fill:var(--muted)">Fridge, 5 lb a day</text><line x1="369.2" x2="381.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="385.2" y="40" style="fill:var(--muted)">Cold water</text><circle cx="472.2" cy="36" r="4" style="fill:var(--muted)"/><text x="483.2" y="40" style="fill:var(--muted)">USDA chart, longest</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Thawing times from the calculator's own fridgeHours() and waterHours() for a whole turkey of 4 to 24 lb. Grey dots: the longest time in USDA's turkey chart for each band (up to 12, 16, 20 and 24 lb), as stored in the tool.</figcaption></figure>
<!-- /fig:thaw -->

The 4 lb a day line passes exactly through the longest time in each of USDA's bands (3 days at 12 lb, 6 days at 24 lb), which is why the calculator uses it for the latest start. Cold water stays under half a day even for 24 lb.

## Where it is used

- **Holiday meals.** Working backwards from the oven time so the bird is ready on the day.
- **Batch cooking.** Moving the week's frozen meat to the fridge at the right time.
- **Catering and community kitchens.** The same rules, scaled to bigger loads, are part of food-safety training.

## Common mistakes

- **Thawing on the counter or in warm water.** The surface warms into the danger zone. Use the fridge or cold water.
- **Starting too late.** Use the slow end of the fridge range; meat thawed early keeps for a day or two.
- **Leaving cold water unchanged.** It warms up. Change it every 30 minutes.
- **Refreezing after a water or microwave thaw without cooking.** Cook it first.

## Questions people ask

**Does a colder fridge slow thawing?** Yes. A fridge near 34 °F (1 °C) thaws more slowly than one at 40 °F (4 °C), so allow extra time.

**Where in the fridge should it go?** On a tray on the bottom shelf, still wrapped, so juices cannot drip onto other food.

**What if it is still icy inside on the day?** Finish in cold water, or cook it from part-frozen and allow more time, checking that the thickest part reaches 165 °F (74 °C).
