---
title: "How fast should you build up running distance? Long runs, easier weeks and tapers"
seoTitle: "How fast to build up running distance, explained"
summary: "Why training plans add distance slowly, what the 10% rule says, why every fourth week is lighter and what a taper does before race day."
tools: [running-plan-maker, pace-calculator, race-time-predictor, heart-rate-zones]
updated: 2026-12-06
sources:
  - "Plan structure is fibub's own: a gradual build of the long run with easy, quality and recovery runs, a lighter week every fourth week and a short taper, following the widely taught principles of gradual progression in the American College of Sports Medicine's physical activity guidance (acsm.org, checked 2026-12-05). It is not copied from any health service or coach plan."
  - "Race distances: 5 km, 10 km and the half marathon, 21.0975 km (World Athletics). 1 mile = 1.609344 km."
  - "The 10% rule is a common coaching rule of thumb, not a proven limit; studies of new runners have not found one safe percentage for everyone."
---

New runners are often hurt by doing too much too soon, not by running itself. That is why every training plan, from couch to 5K to a half marathon, is built around one idea: add distance slowly and give the body time to catch up. This article explains how fast plans build, what the famous 10% rule says, and why plans include easier weeks and a taper. It is general guidance and an estimate, not medical advice; see a doctor before starting if you have a health condition. To turn a goal time into a pace, use the [[pace-calculator]]; to estimate race day from a recent run, try the [[race-time-predictor]]; and to keep easy runs truly easy, check your [[heart-rate-zones]].

## What it is

Running loads muscles, tendons and bones, and each gets stronger at its own speed: heart and lungs adapt in weeks, tendons and bone take months. A plan that grows as fast as your breathing allows can outrun your legs. **Progressive overload** means adding a little load, recovering, then adding a little more.

Plans usually grow two things:

- **The long run**, the slow run once a week that builds endurance. For a half marathon (21.1 km) plans often peak around 18 to 20 km, because the race-day adrenaline and the taper cover the rest.
- **Weekly distance**, the total of all runs. Most of it should be **easy**: a pace at which you could chat.

**The 10% rule** says: do not raise weekly distance by more than 10% from one week to the next. It is a rule of thumb: research has not found one safe number for everyone. But it is a useful brake: 10% a week compounds to more than double in 8 weeks.

**Easier weeks** (often every third or fourth week, also called cutback or recovery weeks) drop the distance by about a quarter. Fitness gains settle in during rest, not during the hard work itself.

**The taper** is the last one or two weeks before the race, when distance drops but the pace stays. Fatigue clears faster than fitness fades, so you start the race fresh.

## How to use it

1. Open the [[running-plan-maker|training plan builder]] and choose 5K, 10K or half marathon.
2. Choose whether to plan from a **start date** or back from a **race date**, and pick the date.
3. For 10K and half marathon, type the plan length in weeks, the runs a week (3 to 5), your long-run day and the **longest run you can do now**.
4. Read any warning. If it says the long run grows too fast, lengthen the plan.
5. Download the calendar (.ics) or CSV, or print the plan.

## A worked example

A runner whose longest run today is 10 km wants to run a half marathon on **Sunday 25 April 2027**. They choose race date mode, 12 weeks and 4 runs a week.

- The plan starts on **Monday 1 February 2027**, with runs on Monday, Wednesday, Friday and Sunday.
- Week 1 totals **26.5 km**: two easy runs of 6 km, an interval session of 4.5 km and a 10 km long run.
- The long run grows by about 1 km a week: 11, 12, then **10 km** in the easier week 4, then 14, 15, 16, **13 km** in easier week 8, then 18 and **19 km** in week 10.
- The biggest week is week 10 at **49 km**.
- Week 11 is the taper, **31.5 km** with an 11.5 km long run. Race week is two easy 3 km runs and the race: **27.1 km**.

No warning appears, because the plan's long run grows only about 7% a week and 10 km is a fair base for a half.

## Checked with the tools

Every figure above was produced by the tool's own `generate()` in `src/lib/everyday/runplan.ts`, run in Node with these settings. The chart plots the week totals and the long run, beside a line that grows by 10% every week from week 1.

<!-- fig:build -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Weekly distance rises from 26.5 km to 49 km, dips in weeks 4 and 8, and falls in the two taper weeks; ten percent more every week would reach 62 km by week 10." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>12-week half marathon plan, from a 10 km long run</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">12-week half marathon plan, from a 10 km long run</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="102.4" x2="102.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="102.4" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="146.7" x2="146.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="146.7" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="191.1" x2="191.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="191.1" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="235.5" x2="235.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="235.5" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="279.8" x2="279.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="279.8" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="324.2" x2="324.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="324.2" y="279" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="368.5" x2="368.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="368.5" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="412.9" x2="412.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="412.9" y="279" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="457.3" x2="457.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="457.3" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="501.6" x2="501.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="501.6" y="279" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Week</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Kilometres</text><path d="M58 191.8L102.4 186.5L146.7 178.5L191.1 190.5L235.5 165.3L279.8 160L324.2 153.4L368.5 167.9L412.9 137.5L457.3 132.1L501.6 178.5L546 190.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 235.5L102.4 232.9L146.7 230.2L191.1 235.5L235.5 224.9L279.8 222.3L324.2 219.6L368.5 227.6L412.9 214.3L457.3 211.7L501.6 231.5L546 206.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 191.8L102.4 184.6L146.7 176.9L191.1 168.5L235.5 159.2L279.8 148.8L324.2 137.7L368.5 125.3L412.9 111.5L457.3 96.4L501.6 79.9L546 61.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Week total</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Long run (race in week 12)</text><line x1="369.2" x2="381.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="385.2" y="40" style="fill:var(--muted)">+10% every week</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Weekly distance and long run in the plan the Running plan maker writes for a half marathon on 25 April 2027 (12 weeks, 4 runs a week, longest run now 10 km), against a steady 10% rise each week. Worked out with the tool's own generate().</figcaption></figure>
<!-- /fig:build -->

The plan rises more slowly than the 10% line overall, reaching 49 km where steady 10% growth would pass 62 km by week 10. Week to week it is uneven: after each easier week it steps back up past the level before it, so week 5 is 16% above week 3 and week 9 is 15% above week 7. That is common in plans with cutback weeks, but if those weeks feel hard, repeat a week rather than pushing on.

## Where it is used

- **First races**, where the main goal is to reach the start line uninjured.
- **Returning after a break**, starting from the longest run you can do now, not the one you did last year.
- **Walking and hiking goals**, which follow the same build, rest and taper pattern.

## Common mistakes

- **Running easy days too fast.** If you cannot speak in sentences, slow down. The hard work belongs in one quality session.
- **Skipping the easier week because you feel good.** That is the week the body uses to adapt.
- **Making up a missed week by doubling the next.** Repeat the missed week instead.
- **Using a plan that starts beyond your base.** If the first long run is longer than anything you have done recently, choose a longer plan or start with a 5K.
- **Running through pain.** Soreness that eases as you warm up is normal; pain that gets worse while running is a reason to stop.

## Questions people ask

**Do I need to run the full distance before race day?** Not for a 10K or a half. Plans peak short of race distance, and the taper plus race-day energy carry you the rest.

**How long should the taper be?** About a week for a 10K and one to two weeks for a half marathon; the plan sets it for you.
