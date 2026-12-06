---
title: "How accurate are race time predictions? Riegel and Cameron compared"
seoTitle: "How accurate are race time predictions? Riegel vs Cameron"
summary: "How two published models turn one race result into times for other distances, where they agree, why marathon predictions run fast, and how to set a goal."
tools: [race-time-predictor, pace-calculator, running-plan-maker, heart-rate-zones]
updated: 2026-12-06
sources:
  - "Riegel PS (1981). Athletic records and human endurance. American Scientist 69(3): 285–290 (T2 = T1 × (D2/D1)^1.06)."
  - "Cameron model: T2 = T1 × (D2/D1) × a(D1)/a(D2), a(D) = 13.49681 − 0.000030363 D + 835.7114 / D^0.7905, D in metres; a published running-pace model attributed to David Cameron (1998), checked 2026-12-05. It is an estimate, not an official standard."
  - "1 mile = 1609.344 m (international mile); half marathon 21,097.5 m; marathon 42,195 m (World Athletics)."
---

A race predictor takes one result, say a 5 km parkrun, and tells you what you might run for 10 km, a half marathon or a marathon. It is a useful starting point for a goal, but the numbers come from models of how runners slow down, and the models make assumptions that do not hold for everyone. This article explains the two models the race time predictor uses, where they agree and where they part ways. It is an estimate for planning, not coaching or medical advice. To turn a goal time into a pace per kilometre, use the [[pace-calculator]]; to build the weeks of training a longer race needs, open the [[running-plan-maker]]; and to keep easy runs truly easy, check your [[heart-rate-zones]].

## What it is

Both models start from the same fact: the longer the race, the slower the average pace you can hold.

**Riegel's formula** (1981) says time grows a little faster than distance:

T₂ = T₁ × (D₂ ÷ D₁)^k

T₁ is the time you ran over distance D₁, D₂ is the target distance and T₂ the predicted time. The **fatigue exponent** *k* is 1.06 in Riegel's paper. If *k* were exactly 1, pace would never change with distance; every 0.01 above 1 adds more slowing. Riegel fitted the formula to record performances, so it describes well-trained runners at their best.

**The Cameron model** uses a curve instead of a single exponent. It defines a pace factor a(D) for each distance D in metres:

a(D) = 13.49681 − 0.000030363 × D + 835.7114 ÷ D^0.7905

and predicts T₂ = T₁ × (D₂ ÷ D₁) × a(D₁) ÷ a(D₂). The term with D^0.7905 makes the slowing gentle at short distances, and the straight-line term makes it steeper over long ones.

**Why they disagree.** From 1 mile to the half marathon the two models are usually within a minute or two. Past the half marathon, Cameron's curve bends further and predicts a slower marathon. Neither knows your training: a prediction assumes you have done the long runs for the longer race. Most recreational runners who race a marathon off 5 km speed alone run slower than either model says, because they run out of endurance, not speed.

## How to use it

1. Choose **Race you ran** from 1 mile to the marathon, or pick **Other distance** and type it in km or miles.
2. Type **Your time** as h:mm:ss, mm:ss or plain minutes.
3. Leave **Riegel exponent** at 1.06, or raise it towards 1.08 if long races are your weak spot.
4. Read the table: the **Riegel** and **Cameron** times side by side, and pace per km and per mile (these follow the Riegel time). Your own race is highlighted.
5. Open **Show the working** to see the formulas with your numbers, then **Copy result** or **Download CSV**.

## A worked example

A runner finishes a 5 km in **27:30**, which is 5:30 per km.

| Target | Riegel (k 1.06) | Cameron | Riegel (k 1.08) |
|---|---|---|---|
| 10 km | 57:20 | 57:17 | 58:08 |
| Half marathon | 2:06:30 | 2:06:18 | 2:10:12 |
| Marathon | 4:23:45 | 4:28:23 | 4:35:15 |

For the half marathon the models are only 12 seconds apart. For the marathon, Riegel says 4:23:45 (6:15 per km) and Cameron 4:28:23 (6:22 per km), almost five minutes slower. With k = 1.08, the setting for a runner who fades in long races, the marathon becomes 4:35:15.

A sensible plan: aim for about 2:07 in a half marathon after some long runs, then predict the marathon again from that half, not from the 5 km. A 2:05:00 half gives 4:20:37 (Riegel) and 4:25:38 (Cameron). The closer the race you predict from, the more trustworthy the answer.

## Checked with the tools

Every time above was worked out with the predictor's own code (`src/lib/everyday/racepredict.ts`) in Node: `parseTime()` read 27:30 and 2:05:00, `riegel()` and `cameron()` gave the times, `paceSec()` the paces and `fmtTime()` the formatting. The chart applies the same `riegel()` and `cameron()` to the 27:30 5 km across distances from 1 mile to the marathon, plotted as pace per km.

<!-- fig:pace -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="From a 27:30 5 km, Riegel gives 6:15 per km for the marathon and Cameron 6:22." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Predicted pace from a 27:30 5 km</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Predicted pace from a 27:30 5 km</text><line x1="58" x2="546" y1="229.6" y2="229.6" style="stroke:var(--line)"/><text x="52" y="233.6" text-anchor="end" style="fill:var(--muted)">5:00</text><line x1="58" x2="546" y1="173.4" y2="173.4" style="stroke:var(--line)"/><text x="52" y="177.4" text-anchor="end" style="fill:var(--muted)">5:30</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">6:00</text><line x1="58" x2="546" y1="61.2" y2="61.2" style="stroke:var(--line)"/><text x="52" y="65.2" text-anchor="end" style="fill:var(--muted)">6:30</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="171.5" x2="171.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="171.5" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="285" x2="285" y1="252" y2="256" style="stroke:var(--muted)"/><text x="285" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="398.5" x2="398.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="398.5" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="512" x2="512" y1="252" y2="256" style="stroke:var(--muted)"/><text x="512" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Race distance (km)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pace (min per km)</text><line x1="297.4" x2="297.4" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="301.4" y="62" text-anchor="start" style="fill:var(--muted)">Half</text><line x1="536.9" x2="536.9" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="532.9" y="62" text-anchor="end" style="fill:var(--muted)">Marathon</text><path d="M76.3 214.1L80.7 206.4L92 192.1L103.4 181.6L114.7 173.4L126.1 166.7L137.4 160.9L148.8 155.8L160.1 151.3L171.5 147.2L182.8 143.6L194.2 140.1L205.5 137L216.9 134.2L228.2 131.4L239.6 128.8L250.9 126.4L262.3 124.2L273.6 121.9L285 119.9L296.3 117.9L307.7 116.1L319 114.3L330.4 112.5L341.7 110.8L353.1 109.3L364.4 107.7L375.8 106.2L387.1 104.8L398.5 103.4L409.8 102.1L421.2 100.7L432.5 99.5L443.9 98.3L455.2 97L466.6 95.8L477.9 94.7L489.3 93.5L500.6 92.5L512 91.4L523.3 90.4L534.7 89.4L536.9 89.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M76.3 233.6L80.7 219.2L92 196.5L103.4 182.9L114.7 173.4L126.1 166.3L137.4 160.5L148.8 155.7L160.1 151.6L171.5 147.9L182.8 144.4L194.2 141.3L205.5 138.4L216.9 135.6L228.2 133L239.6 130.5L250.9 128.1L262.3 125.7L273.6 123.5L285 121.3L296.3 119L307.7 116.9L319 114.9L330.4 112.7L341.7 110.7L353.1 108.6L364.4 106.7L375.8 104.7L387.1 102.6L398.5 100.6L409.8 98.7L421.2 96.7L432.5 94.8L443.9 92.8L455.2 90.8L466.6 88.9L477.9 86.9L489.3 85L500.6 83.1L512 81.1L523.3 79.2L534.7 77.3L536.9 76.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Riegel (k = 1.06)</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="222.4" y="40" style="fill:var(--muted)">Cameron</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Predicted average pace for every distance from 1 mile to the marathon, from one made-up 5 km of 27:30, using the predictor's riegel() and cameron() functions. Slower pace is higher on the chart.</figcaption></figure>
<!-- /fig:pace -->

The two lines nearly overlap up to the half marathon and then separate. The spread at the marathon is the honest uncertainty in any single prediction, before your own training is taken into account.

## Where it is used

- **Choosing a goal time** for a first 10 km or half marathon, and the pace to start at.
- **Seeding** at events that ask for a predicted finish time to place you in a start wave.
- **Coaching.** Comparing a runner's real results with the predictions shows whether they are stronger at speed or endurance, and which exponent suits them.
- **Teaching.** Physical education classes use the formula as a real example of a power law.

## Common mistakes

- **Predicting a marathon from a mile.** The further apart the distances, the bigger the error. Use the longest recent race you have.
- **Using a hilly or hot race.** A slow time on a hard course gives slow predictions; a downhill course gives fast ones.
- **Treating the number as a promise.** Start a little slower than the prediction and speed up if you feel good.
- **Ignoring training.** Without long runs, add time to any marathon prediction.

## Questions people ask

**Which model should I trust?** Use both. Riegel is the better known; Cameron is more cautious at the marathon. Treat the gap between them as the range your goal sits in, and lean to the slower end if long runs are new to you.

**Does age or gender change the formula?** No. The models only compare your own times with each other, so they work for anyone, but they still assume similar training for each distance.

**Can I use a treadmill time?** Yes, if it was a hard, even effort. Treadmill and road times can differ, so treat the prediction as rougher.
