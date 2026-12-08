---
title: "How a golf handicap is worked out: differentials, slope and the best 8 of 20"
seoTitle: "How a golf handicap works: differentials and slope"
summary: "Why your Handicap Index uses only your best scores, what slope and course rating mean, and how the index turns into shots on a particular course."
tools: [golf-handicap, percentage-calculator, random-number-generator, unit-converter]
updated: 2026-12-06
sources:
  - "World Handicap System, Rules of Handicapping (2024 edition): Rule 5.2 at randa.org/roh/the-rules-of-handicapping/rule-5 and the Rule 5.2a rows for 3 to 9 scores as reproduced in the CONGU Guidance on the WHS Rules 2024 (Appendix I); Rule 6.1 course handicap formula (Index x Slope / 113 + (Course Rating - par)) from the USGA FAQ 'Calculate Course Handicap and Playing Handicap' at usga.org; checked 2026-12-08. Check the official source."
  - "Not applied here: soft cap, hard cap, exceptional score reduction, 9-hole scores and the playing handicap allowances for each format; your club or national association sets the official Handicap Index."
---

A handicap lets a beginner and an expert play the same round fairly, but the way it is worked out surprises many golfers: most of your scores are thrown away on purpose. This guide explains the idea behind the World Handicap System (WHS) in plain words, for club golfers, new players and anyone who has wondered why a bad day barely moves the number. When you compare a season of scores, [[percentage-calculator]] shows the change; to draw a pairing or a first-tee order, use the [[random-number-generator]]; and [[unit-converter]] handles yards and metres on the card.

## What it is

Your handicap answers: "how good is this golfer on an average course, playing at their best?" Three ideas build it.

1. **Score differential.** Every round is turned into a number that ignores how hard the course was: **differential = 113 / slope x (adjusted gross score - course rating - PCC)**, rounded to one decimal. The **course rating** is what a scratch (very good) golfer is expected to shoot. The **slope** (55 to 155, standard 113) shows how much harder the course is for an average golfer than for a scratch one. PCC is a daily weather adjustment, usually 0. Your adjusted gross score caps each hole at net double bogey.
2. **Best of the recent scores.** With 20 rounds on record, the **best 8** differentials are averaged. That is your **Handicap Index**, capped at 54.0. With fewer scores, Table 5.2a uses fewer rounds and sometimes subtracts a little: 3 scores use the lowest one minus 2.0, and 5 scores use the lowest one.
3. **Course handicap.** To get your shots on a given course: **Index x slope / 113 + (course rating - par)**, rounded to a whole number.

Using only the best scores is deliberate. It measures your *potential*, so one bad round does not hide it.

## How to use it

1. Type each round on its own row, newest first: adjusted gross score, course rating, slope and PCC.
2. Read the **Handicap Index**. The differentials that count are highlighted.
3. Under "Course handicap" type the rating, slope and par of the course you will play.
4. Set the **handicap allowance** if your format uses one (95% is typical for individual stroke play).
5. Use **Copy result** to paste the numbers into a message.

## A worked example

A golfer has five rounds on record (made-up numbers):

| Score | Course rating | Slope | Differential |
|---|---|---|---|
| 85 | 71.2 | 125 | 113 / 125 x 13.8 = 12.5 |
| 88 | 71.2 | 125 | 113 / 125 x 16.8 = 15.2 |
| 82 | 70.5 | 121 | 113 / 121 x 11.5 = 10.7 |
| 90 | 72.0 | 130 | 113 / 130 x 18.0 = 15.6 |
| 79 | 69.8 | 118 | 113 / 118 x 9.2 = 8.8 |

With 5 scores, Table 5.2a uses the lowest 1, so the **Handicap Index is 8.8**. On a course rated 72.1, slope 130, par 72, the course handicap is 8.8 x 130 / 113 + (72.1 - 72) = 10.12 + 0.1 = 10.22, which rounds to **10 shots**. At a 95% allowance it is 9.7, which also rounds to 10.

## Checked with the tools

Each differential, the index and both course handicaps above came from the tool's own code (`src/lib/everyday/golf-handicap.ts`): `differential()` gave 12.5, 15.2, 10.7, 15.6 and 8.8, `handicapIndex()` gave 8.8 using the single best score, and `courseHandicap()` gave 10 at 100% and 95%.

The first chart takes 20 made-up differentials and asks `handicapIndex()` for the Index using only the newest 3, 4, 5 and so on up to 20. It is not smooth: 3 scores give 9.8, 4 give 10.8, 5 give 10.4 and 20 give 11.2, because the table changes how many rounds count and how much is subtracted. The second chart shows `courseHandicap()` for Index 10 and Index 20 as slope changes, with course rating equal to par.

<!-- fig:index -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The same made-up rounds give an Index of 9.8 with 3 scores, 10.4 with 5 and 11.2 with 20." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Handicap Index as the scorecards pile up</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Handicap Index as the scorecards pile up</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="193.6" y2="193.6" style="stroke:var(--line)"/><text x="52" y="197.6" text-anchor="end" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--line)"/><text x="52" y="157.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="112.8" y2="112.8" style="stroke:var(--line)"/><text x="52" y="116.8" text-anchor="end" style="fill:var(--muted)">11</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">13</text><line x1="115.4" x2="115.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="115.4" y="251" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="258.9" x2="258.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="258.9" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="402.5" x2="402.5" y1="234" y2="238" style="stroke:var(--muted)"/><text x="402.5" y="251" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Rounds on record (newest first)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Handicap Index</text><path d="M58 161.3L86.7 120.9L115.4 137L144.1 149.2L172.8 108.8L201.5 149.2L230.2 124.9L258.9 124.9L287.6 137L316.4 120.9L345.1 120.9L373.8 120.9L402.5 120.9L431.2 120.9L459.9 112.8L488.6 116.8L517.3 108.8L546 104.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="161.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="86.7" cy="120.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="115.4" cy="137" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="144.1" cy="149.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="172.8" cy="108.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="201.5" cy="149.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="230.2" cy="124.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="258.9" cy="124.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="287.6" cy="137" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="316.4" cy="120.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="345.1" cy="120.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="373.8" cy="120.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="402.5" cy="120.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="431.2" cy="120.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="459.9" cy="112.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="488.6" cy="116.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="517.3" cy="108.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="104.7" r="3" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. handicapIndex() on 20 made-up differentials, using only the newest 3, 4, 5 ... 20 of them. The steps are Table 5.2a: fewer scores count fewer rounds and sometimes subtract 1 or 2.</figcaption></figure>
<!-- /fig:index -->

<!-- fig:slope -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Course handicap rises with slope: a player with Index 10 gets 5 shots at slope 55 and 14 at slope 155; Index 20 gets 10 and 27." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Shots received at a par-72, rating-72 course</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Shots received at a par-72, rating-72 course</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">30</text><line x1="82.4" x2="82.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="82.4" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="277.6" x2="277.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="277.6" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="375.2" x2="375.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="375.2" y="269" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="472.8" x2="472.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="472.8" y="269" text-anchor="middle" style="fill:var(--muted)">140</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Slope rating of the course</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Course handicap (shots)</text><line x1="341" x2="341" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="345" y="62" text-anchor="start" style="fill:var(--muted)">slope 113</text><path d="M58 218.3L106.8 211.6L155.6 204.9L204.4 198.1L253.2 198.1L302 191.4L350.8 184.7L399.6 177.9L448.4 171.2L497.2 164.5L546 157.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 184.7L106.8 171.2L155.6 164.5L204.4 151L253.2 137.5L302 124.1L350.8 117.3L399.6 103.9L448.4 90.4L497.2 76.9L546 70.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Index 10</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">Index 20</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. courseHandicap() with course rating equal to par, so only the slope changes. At slope 113 the course handicap equals the Index.</figcaption></figure>
<!-- /fig:slope -->

## Where it is used

- **Club competitions.** The course handicap says how many shots you receive, so players of different levels can compete.
- **Choosing tees.** The same Index gives different shots from different tees, because rating and slope change.
- **Travel.** Visiting a new course? Its slope tells you how much harder it will play than your home course.
- **Tracking progress.** Watching the best-8 average shows improvement more calmly than single scores.

## Common mistakes

- **Using your total strokes as the score.** Use the adjusted gross score, with each hole capped at net double bogey.
- **Forgetting the slope.** The same 85 is a better round on a hard course. The differential accounts for that.
- **Reading the Index as shots.** The Index is not the number of shots you get. Convert it with the course handicap for the course.
- **Treating this as official.** Caps, exceptional score reductions and 9-hole rounds are not applied here. Your club or national association gives the official figure.

## Questions people ask

**Why does my Index not fall after one great round?** One low differential is averaged with the other best ones. It helps, but gradually.

**Why can the Index go up when I add a round?** With few rounds, the table changes how many count. In the chart, going from 3 to 4 scores raised the Index by 1.0 because the 2.0 reduction became 1.0.

**What does a plus handicap mean?** An Index below zero, shown like +1.2, means you play better than scratch and give shots back.
