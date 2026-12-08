---
title: "Why cricket overs are not decimals, and how net run rate decides a league"
seoTitle: "Why cricket overs aren't decimals, and what net run rate is"
summary: "Why 12.3 overs means 75 balls, how run rate and required rate are worked out, and why a team bowled out early is charged its full overs in net run rate."
tools: [cricket-calculator, pace-calculator, percentage-calculator, descriptive-stats]
updated: 2026-12-06
sources:
  - "ICC Men's and Women's T20I and ODI Playing Conditions and tournament regulations (icc-cricket.com): an over is 6 balls; run rate is runs divided by overs. The all-out rule was checked 2026-12-08 in ICC Men's Standard ODI Playing Conditions (effective December 2023), clause 16.10.2: a side all out before its full quota of overs has its net run rate worked out on the full quota. Check the official source for your competition."
  - "Strike rate, economy, bowling average and bowling strike rate use the standard definitions in the Laws of Cricket and scorers' practice (MCC, lords.org). Formulas are plain arithmetic done in your browser."
---

Cricket scores have one trap that catches almost everyone who tries to do the sums: overs are written like decimals, but they are not. This guide explains why, then shows how run rate, required rate and net run rate are built on balls, for fans following a tournament table, club scorers, and students. For other speeds, the [[pace-calculator]] is a close cousin; [[percentage-calculator]] and [[descriptive-stats]] cover other averages.

## What it is

An over is six balls. Cricket writes 12.3 for "12 overs and 3 balls". That is 12 x 6 + 3 = **75 balls**, which is 12.5 overs in real terms. The digit after the point only runs from 0 to 5, so 12.6 is not allowed: it is 13.0.

Everything else is counted in balls:

- **Run rate** (or economy, for a bowler) = runs x 6 / balls. It is runs per over.
- **Strike rate** (batting) = runs x 100 / balls faced.
- **Bowling average** = runs conceded / wickets. **Bowling strike rate** = balls / wickets.
- **Required run rate** = runs still needed x 6 / balls left.
- **Net run rate (NRR)** = runs scored per over minus runs conceded per over, over all of a team's matches. Add up all the runs and all the overs first, then divide, rather than averaging each match's rate.

One rule makes NRR special: a side that is **bowled out** before using all its overs is counted as having faced its **full quota**. So a collapse hurts: the runs are low and the overs are not reduced to match.

## How to use it

1. For one player, type the runs and the overs (like 18.4), and the wickets if you want the average.
2. For a chase, type the target, runs so far, overs bowled so far and the innings length.
3. For a tournament, set the overs in a full innings, then add one row per match. Tick **All out** or **Opponent all out** where it applies.
4. Press **Copy result** to paste the net run rate and its working, or download the matches as a CSV.

## A worked example

**Decimal trap.** A bowler is hit for 64 runs in 7.3 overs. That is 45 balls, so the economy is 64 x 6 / 45 = **8.53**. Dividing by 7.3 gives 8.77, which is wrong.

**A chase.** The target is 175 in 20 overs. After 9.4 overs (58 balls) the score is 71. The side needs 104 more from 62 balls: 104 x 6 / 62 = **10.06** an over.

**Net run rate.** Three made-up matches, 20 overs each:

| Match | For | Against |
|---|---|---|
| 1 | 168 in 20.0 | 150 in 20.0 |
| 2 | 124 all out in 17.4 | 125/3 in 18.2 |
| 3 | 150/4 in 17.0 | 149 all out in 19.3 |

Match 2's side is all out, so it is charged 20.0 overs, not 17.4. In match 3 the opponents are all out, so they are charged 20.0 as well. Totals: 442 runs from 342 balls (120 + 120 + 102), and 424 conceded from 350 balls (120 + 110 + 120). That is 442 x 6 / 342 = 7.754 and 424 x 6 / 350 = 7.269, so the NRR is **+0.486**.

## Checked with the tools

The numbers above were run through the calculator's code (`src/lib/sports/cricket-calculator.ts`): `oversToBalls('7.3')` gave 45 and `runRate()` 8.53; `required(175, 71, 58, 120)` gave 104 needed, 62 left and 10.06; and `netRunRate()` on the three matches gave 442 runs from 342 balls, 424 from 350 and +0.486.

The first chart takes a made-up side bowled out for 120 after anywhere from 60 to 119 balls. `runRate()` gives its real rate; `netRunRate()` with the all-out rule always charges 120 balls, so it stays 6. A side bowled out in 10 overs scored at 12 an over but is counted at 6. The second chart shows `required()` after each over of a chase of 160 for a side scoring a steady 6 or a steady 8 an over. At 8 the requirement never moves; at 6 it climbs to 14 after 15 overs.

<!-- fig:allout -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Bowled out for 120 after 60 balls the real run rate is 12 an over, but net run rate counts the full 20 overs, so it stays 6." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>All out for 120: rate you scored vs rate counted</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">All out for 120: rate you scored vs rate counted</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="214.9" y2="214.9" style="stroke:var(--line)"/><text x="52" y="218.9" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="73.6" y2="73.6" style="stroke:var(--line)"/><text x="52" y="77.6" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="140.7" x2="140.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="140.7" y="279" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="223.4" x2="223.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="223.4" y="279" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="306.1" x2="306.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="306.1" y="279" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="388.8" x2="388.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="388.8" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="471.6" x2="471.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="471.6" y="279" text-anchor="middle" style="fill:var(--muted)">110</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Balls faced before being all out (of 120)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Runs per over</text><path d="M58 73.6L66.3 78.3L74.5 82.7L82.8 87L91.1 91.2L99.4 95.2L107.6 99.2L115.9 103L124.2 106.8L132.4 110.5L140.7 113.8L149 117.4L157.3 120.7L165.5 124L173.8 127L182.1 130.1L190.3 133.2L198.6 136L206.9 138.8L215.2 141.6L223.4 144.2L231.7 146.8L240 149.4L248.2 152L256.5 154.4L264.8 156.7L273.1 159.1L281.3 161.2L289.6 163.5L297.9 165.7L306.1 167.8L314.4 169.9L322.7 171.8L330.9 173.9L339.2 175.8L347.5 177.7L355.8 179.6L364 181.4L372.3 183.1L380.6 185L388.8 186.6L397.1 188.3L405.4 189.9L413.7 191.6L421.9 193.2L430.2 194.6L438.5 196.3L446.7 197.7L455 199.1L463.3 200.5L471.6 201.9L479.8 203.3L488.1 204.8L496.4 206.2L504.6 207.4L512.9 208.8L521.2 209.9L529.5 211.4L537.7 212.5L546 213.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 214.9L66.3 214.9L74.5 214.9L82.8 214.9L91.1 214.9L99.4 214.9L107.6 214.9L115.9 214.9L124.2 214.9L132.4 214.9L140.7 214.9L149 214.9L157.3 214.9L165.5 214.9L173.8 214.9L182.1 214.9L190.3 214.9L198.6 214.9L206.9 214.9L215.2 214.9L223.4 214.9L231.7 214.9L240 214.9L248.2 214.9L256.5 214.9L264.8 214.9L273.1 214.9L281.3 214.9L289.6 214.9L297.9 214.9L306.1 214.9L314.4 214.9L322.7 214.9L330.9 214.9L339.2 214.9L347.5 214.9L355.8 214.9L364 214.9L372.3 214.9L380.6 214.9L388.8 214.9L397.1 214.9L405.4 214.9L413.7 214.9L421.9 214.9L430.2 214.9L438.5 214.9L446.7 214.9L455 214.9L463.3 214.9L471.6 214.9L479.8 214.9L488.1 214.9L496.4 214.9L504.6 214.9L512.9 214.9L521.2 214.9L529.5 214.9L537.7 214.9L546 214.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Actual run rate</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="208" y="40" style="fill:var(--muted)">Counted in net run rate</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. runRate() for a made-up innings of 120 all out, against netRunRate() with the all-out rule that charges the full 20 overs (120 balls). The two meet only when the side lasts the whole innings.</figcaption></figure>
<!-- /fig:allout -->

<!-- fig:chase -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Scoring 6 an over lets the required rate climb past 12 near the end; scoring 8 an over keeps it at 8 then falls." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Run rate needed to chase 160 in 20 overs</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Run rate needed to chase 160 in 20 overs</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.8" y2="195.8" style="stroke:var(--line)"/><text x="52" y="199.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="63.3" y2="63.3" style="stroke:var(--line)"/><text x="52" y="67.3" text-anchor="end" style="fill:var(--muted)">15</text><line x1="166.4" x2="166.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="166.4" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="437.6" x2="437.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="437.6" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Overs bowled</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Required runs per over</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="151" text-anchor="end" style="fill:var(--muted)">needed from the start: 8</text><path d="M58 154.5L85.1 153.1L112.2 151.4L139.3 149.4L166.4 147.1L193.6 144.6L220.7 141.7L247.8 138.4L274.9 134.3L302 129.5L329.1 123.7L356.2 116.3L383.3 106.8L410.4 94.1L437.6 76.5L464.7 50L491.8 5.9L518.9 -82.5L546 -347.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 156L85.1 156L112.2 156L139.3 156L166.4 156L193.6 156L220.7 156L247.8 156L274.9 156L302 156L329.1 156L356.2 156L383.3 156L410.4 156L437.6 156L464.7 156L491.8 156L518.9 156L546 156" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Scoring 6 an over</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">Scoring 8 an over</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. required() for a made-up chase of 160 in 20 overs, after each over, for a side scoring a steady 6 or 8 runs an over. Scoring 8 an over holds the requirement level; falling behind lets it grow quickly late on.</figcaption></figure>
<!-- /fig:chase -->

## Where it is used

- **League tables.** NRR separates teams level on points in most T20 and one-day tournaments.
- **Live chases.** Required run rate tells a batting side how fast it must score.
- **Club scoring.** Scorers use the same ball counting for any innings length.
- **Statistics lessons.** It is a good example of why you add the totals first, then divide.

## Common mistakes

- **Dividing by overs written as a decimal.** 12.3 overs is 75 balls, not 12.3.
- **Averaging match rates.** Combine all runs and balls first. Averaging rates over-weights short matches.
- **Forgetting the all-out rule.** A side bowled out early is counted on the full quota. The opponent bowled out is too.
- **Using 6 balls for every format.** Some club games use 8-ball or 5-ball overs; this tool uses six.

## Questions people ask

**Can net run rate be negative?** Yes. It is negative when a team concedes more runs per over than it scores.

**Does a rain-affected match use these rules?** The competition's rules set the revised target and overs. Type those figures in as the match's runs and overs; the tool does not apply any rain method itself.

**Why does the all-out rule exist?** Without it, a side bowled out for 60 in five overs would show 12 an over, as if it had scored that fast for a full innings. Charging the full quota stops a collapse from looking like fast scoring.
