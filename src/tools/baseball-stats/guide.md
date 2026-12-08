---
name: Baseball stats
num: 3736
shelf: everyday
code: T1536
section: sports-scores
title: "Baseball stats calculator: batting average, OBP, SLG, OPS, ERA and WHIP"
summary: "Type the counts from a box score and get batting average, on-base percentage, slugging, OPS, ERA and WHIP. Innings pitched like 6.2 are read as 6 and 2/3."
status: live
ads: false
order: 3736
icon: sliders
works: offline
updated: 2026-12-08
related: [percentage-calculator, pace-calculator, descriptive-stats, elo-calculator, cricket-calculator]
sources:
  - "MLB Glossary, Standard Stats (mlb.com/glossary/standard-stats): AVG, OBP, SLG, OPS, ERA, WHIP definitions; the OBP page (mlb.com/glossary/standard-stats/on-base-percentage) checked 2026-12-08: times on base are hits, walks and hit by pitch, and sacrifice bunts are left out. Official Baseball Rules 9.02 (batting average, slugging), 9.21 (earned run average) and 9.22 (innings pitched). Check the official source."
  - "Per-nine rates for strikeouts and walks are strikeouts (or walks) times the innings in a game divided by innings pitched. Everything is plain arithmetic done in your browser."
flow:
  - { icon: pencil, label: "Type counts" }
  - { icon: calculator, label: "Work out" }
  - { icon: chart, label: "Stats" }
  - { icon: copy, label: "Copy" }
---

## What it does

This calculator turns the counts you find in a box score or a scorebook into the stats everyone quotes. For a hitter it gives batting average (AVG), on-base percentage (OBP), slugging percentage (SLG) and OPS. For a pitcher it gives earned run average (ERA) and WHIP, plus strikeouts and walks per nine innings.

Innings pitched are written in outs, not decimals: 6.1 is 6 and 1/3 innings, and 6.2 is 6 and 2/3. The calculator reads them that way, so 6.2 is never treated as 6.2 innings. It also checks your numbers, for example that doubles, triples and home runs cannot add up to more than the hits. For other sports ratings try [[elo-calculator]] or the [[cricket-calculator]], and for sums on any numbers see [[percentage-calculator]].

## How to use it

1. Type at-bats, hits and the extra-base hits in the Batting box. Hits means all hits, singles included.
2. Add walks, hit by pitch and sacrifice flies for on-base percentage.
3. For pitching, type innings pitched, earned runs, hits and walks allowed.
4. Read the results as you type. Press "Copy result" to paste them, or "Reset" to go back to the example.

## What each setting does

- **At-bats**: official at-bats, which leave out walks, hit by pitch and sacrifices.
- **Hits**: all hits. Singles are worked out as hits minus doubles, triples and home runs.
- **Innings pitched**: 6.2 is 6 and 2/3. Only .1 and .2 are allowed after the point.
- **Innings in a game**: 9 for MLB, 7 for softball or many youth leagues. It sets the "per game" length for ERA and the per-nine rates.

## Worked example

A hitter has 500 at-bats, 150 hits (30 doubles, 5 triples, 20 home runs), 60 walks, 5 hit by pitch and 5 sacrifice flies. Singles are 150 − 55 = 95, so total bases are 95 + 60 + 15 + 80 = 250.

- AVG = 150 ÷ 500 = .300
- OBP = (150 + 60 + 5) ÷ (500 + 60 + 5 + 5) = 215 ÷ 570 = .377
- SLG = 250 ÷ 500 = .500
- OPS = .377 + .500 = .877

A pitcher with 180.1 innings (541 outs, 180.333 innings), 60 earned runs, 150 hits and 45 walks has an ERA of 60 × 9 ÷ 180.333 = 2.99 and a WHIP of 195 ÷ 180.333 = 1.08.

## FAQs

**Why is OBP's bottom number different from at-bats?** Because OBP counts walks, hit by pitch and sacrifice flies as plate appearances too. Sacrifice bunts and catcher's interference are not in the formula.

**Does ERA use all runs?** No, only earned runs: runs that scored without the help of an error or a passed ball. Take the number from the official score.

**Why .300 and not 0.300?** Box scores leave out the leading zero for averages. The value is the same.

**Is my data sent anywhere?** No. It is worked out in your browser and works offline once the page has loaded.
