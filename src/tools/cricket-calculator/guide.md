---
name: Cricket calculator
num: 3735
shelf: everyday
code: T1535
section: sports-scores
title: "Cricket calculator: run rate, required run rate and net run rate"
summary: "Work out run rate, required run rate, strike rate, economy, bowling average and a team's net run rate over a tournament. Overs are counted in balls, so 12.3 overs is 75 balls."
status: live
ads: false
order: 3735
icon: sliders
works: offline
updated: 2026-12-08
related: [pace-calculator, percentage-calculator, descriptive-stats, dice-roller]
sources:
  - "ICC Men's and Women's T20I and ODI Playing Conditions and tournament regulations (icc-cricket.com): an over is 6 balls; run rate is runs divided by overs. The all-out rule was checked 2026-12-08 in ICC Men's Standard ODI Playing Conditions (effective December 2023), clause 16.10.2: a side all out before its full quota of overs has its net run rate worked out on the full quota. Check the official source for your competition."
  - "Strike rate, economy, bowling average and bowling strike rate use the standard definitions in the Laws of Cricket and scorers' practice (MCC, lords.org). Formulas are plain arithmetic done in your browser."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: calculator, label: "Count balls" }
  - { icon: chart, label: "See rates" }
  - { icon: copy, label: "Copy" }
---

## What it does

Cricket writes overs as 12.3, which means 12 overs and 3 balls, not twelve and three tenths. This calculator treats that as 75 balls (6 balls to an over), so every rate comes out right. It gives run rate, strike rate, economy, bowling average and balls per wicket, the required run rate for a chase, and a team's net run rate over a whole tournament.

Net run rate is the tie-breaker in most leagues: runs scored per over minus runs conceded per over, added up over all matches. Under the ICC rules a side that is bowled out is counted as having used its full quota of overs, which is why a collapse hurts more than the overs actually played suggest. Use [[pace-calculator]] for running speeds and [[descriptive-stats]] for other averages.

## How to use it

1. For one player, type the runs and the overs (like 18.4) and, if you want the average, the wickets. Everything updates as you type.
2. For a chase, type the target, the runs so far, the overs bowled so far and the length of the innings.
3. For a tournament, set the overs in a full innings, then fill in one row per match. Press "Add a match" for more rows.
4. Press "Copy result" to paste the net run rate and its working, or download the matches as a CSV.

## What each setting does

- **Overs**: written as whole overs, a point, then balls 0 to 5. 12.6 is not allowed because it would be 13.0.
- **Wickets**: with runs gives the average (runs per wicket) and balls per wicket. Leave blank to skip.
- **Overs in the innings**: 20 for T20, 50 for one-day, or your own length for club cricket.
- **All out**: ticks the side as bowled out, so its overs count as the full quota.
- **Opponent all out**: the same for the side you bowled against.

## Worked example

A batter scores 156 from 18.4 overs: that is 112 balls, so the run rate is 156 × 6 ÷ 112 = 8.36 and the strike rate is 156 ÷ 112 × 100 = 139.29. If a bowler took 4 wickets for those runs, the average is 39 and the strike rate is 28 balls per wicket.

In a chase of 160 in 20 overs, after 10.2 overs the score is 82. That is 62 balls bowled, 58 left, 78 needed: 78 × 6 ÷ 58 = 8.07 an over.

For net run rate, the three matches in the table score 447 runs from 59.3 overs (357 balls; the side that was all out in 15.2 is counted as 20 overs) and concede 393 from 57.4 overs (346 balls). That is 7.513 − 6.815 = +0.698.

## FAQs

**Why not just divide runs by 12.3?** Because 12.3 is 12.5 overs in real terms (75 balls ÷ 6). Dividing by 12.3 gives the wrong rate.

**What about rain-affected matches?** The competition's rules decide the revised target and overs (Duckworth-Lewis-Stern). Type those revised figures in as the match's runs and overs. This tool does not apply DLS itself.

**Do abandoned matches count?** No. Leave them out. Check your competition's regulations, as some use their own rules.

**Is my data sent anywhere?** No. Everything is worked out in your browser and works offline once the page has loaded.
