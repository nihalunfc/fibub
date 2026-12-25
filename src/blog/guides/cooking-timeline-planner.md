---
title: "How to time a big meal so everything is hot at once"
seoTitle: "How to time a big meal so everything is ready together"
seoDescription: "Learn to work back from serving time, find the oven clashes and use resting time so a roast dinner arrives hot together. Worked example and chart."
summary: "The idea of counting back from serving time, how resting time frees the oven, and how to spot clashes before you start."
tools: [cooking-timeline-planner, kitchen-timers, oven-temperature, party-food-calculator]
updated: 2026-12-08
sources:
  - "Plain arithmetic (fibub's own working): each dish counted back from the serving time. The times are yours. Check food is cooked with a thermometer or the recipe's doneness test. No outside rules or rates."
---

A big dinner goes wrong in a predictable way: the main dish is done at six, the vegetables at seven, and the oven is full of the wrong thing at the wrong heat. The cure is a timeline built backwards from the moment you sit down. This guide explains the method behind the cooking timeline planner. When the timers start ringing, the [[kitchen-timers]] page keeps count; the [[oven-temperature]] tool converts between gas marks, fan and degrees; and the [[party-food-calculator]] tells you how much to cook in the first place.

## What it is

Each dish has up to three stretches of time: **prep** (the work before heat), **cook** (hob or oven) and **rest** (time sitting before serving). Counting back from the serving time S:

- the dish leaves the heat at S minus rest,
- it goes on or in at S minus rest minus cook,
- prep starts at S minus rest minus cook minus prep.

Do that for every dish and sort all the moments into one list. The earliest time is when you begin; the gap to S is the total time you need.

The second idea is the **oven clash**. An oven holds one temperature. If two dishes need it at once at very different heats, one will be wrong. Resting is the escape hatch: a roast that rests for 20 minutes under foil is out of the oven while the potatoes finish at a higher heat.

## How to use it

1. Set the time you want to eat.
2. Add each dish with prep, cook and rest minutes.
3. Tick the oven dishes and type their temperatures.
4. Read the list. If a clash shows, change a rest time, a temperature or which dish uses the oven.
5. Print it or copy it to your phone.

## A worked example

Serve at 18:30. Chicken: prep 20, cook 90, rest 20 at 200 degrees. Potatoes: prep 25, cook 50 at 220 degrees. Beans on the hob: prep 10, cook 8.

The chicken comes out at 18:10 and goes in at 16:40, with prep from 16:20. The potatoes go in at 17:40 and run to 18:30. The oven overlap is from 17:40 to 18:10, 30 minutes at 200 and 220 degrees, so a clash is flagged. Beans: prep at 18:12, on the hob at 18:22.

## Checked with the tools

The worked example was run through `plan()` in `src/lib/everyday/cooking-timeline-planner.ts`: start 16:20, total 2 h 10 min, one 30 minute clash from 17:40 to 18:10. The chart changes the chicken's rest time and measures the clash.

<!-- fig:rest -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="With a 50 minute potato roast, the overlap is 50 minutes with no rest and 30 minutes with 20 minutes of rest." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Minutes both dishes sit in the oven at different heats</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Minutes both dishes sit in the oven at different heats</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="147.8" y2="147.8" style="stroke:var(--line)"/><text x="52" y="151.8" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="81.6" y2="81.6" style="stroke:var(--line)"/><text x="52" y="85.6" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="214" y2="218" style="stroke:var(--muted)"/><text x="58" y="231" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="139.3" y="231" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="220.7" y="231" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="214" y2="218" style="stroke:var(--muted)"/><text x="302" y="231" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="383.3" y="231" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="464.7" y="231" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="214" y2="218" style="stroke:var(--muted)"/><text x="546" y="231" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Chicken rest time (min)</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Clash (min)</text><path d="M58 48.5L98.7 65.1L139.3 81.6L180 98.2L220.7 114.7L261.3 131.3L302 147.8L342.7 164.4L383.3 180.9L424 197.5L464.7 214L505.3 214L546 214" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From plan() in the cooking timeline planner: a 90 minute chicken at 200 degrees and a 50 minute potato roast at 220 degrees, served together. Every extra minute the chicken rests is a minute off the clash, until at 50 minutes of rest the two never share the oven.</figcaption></figure>
<!-- /fig:rest -->

A few habits make the timeline work better in a real kitchen. Write the schedule on paper and tick each line as you go, because the plan is only useful if you can see where you are at a glance. Do the longest-lead jobs first, such as brining, marinating or soaking, and leave some slack of ten minutes before serving for the things that always overrun: carving, a last stir of the gravy, finding the serving spoons. If a plan starts before you are awake, move the serving time later or pick a dish that can be made the day before, and the tool will show "day before" for any step that falls before midnight.

## Where it is used

- **Holiday dinners** with a roast, sides and a pie all wanting the oven.
- **Catering and church or community suppers** where several trays go through one oven.
- **Meal prep** days, to stage batches without idle gaps.
- **Home cooking classes**, where learners practise "mise en place".

## Common mistakes

- **Counting rest as cooking.** Large roasts keep cooking while they rest; do not skip it.
- **Ignoring the oven warm-up.** Add 10 to 15 minutes at the front for the oven to heat.
- **Forgetting that opening the door drops the heat.** Clustered tasks beat many peeks.
- **Planning every dish to finish at once.** Some, such as gravy, are happier a little early and kept warm.

## Questions people ask

**What if two dishes need different temperatures for a short time?** Pick the lower heat and add a few minutes, or finish one under the grill.

**How long can food wait?** Hot food should be kept hot, not left warm for hours. Follow your local food safety advice.

**Can I save the plan?** On the tool you can tick a box to keep it in your own browser, and clear it again.
