---
name: Golf handicap
num: 3732
shelf: everyday
code: T1558
section: sports-scores
title: "Golf handicap calculator: work out your Handicap Index and course handicap"
summary: "Type your recent golf scores with the course rating and slope. Get each score differential, your World Handicap System Handicap Index from the best of your last 20, and your course handicap for any course."
status: live
ads: false
order: 3732
icon: sliders
works: offline
updated: 2026-12-08
related: [percentage-calculator, dice-roller, random-number-generator, unit-converter, golf-club-length]
sources:
  - "World Handicap System, Rules of Handicapping (2024 edition): Rule 5.2 at randa.org/roh/the-rules-of-handicapping/rule-5 and the Rule 5.2a rows for 3 to 9 scores as reproduced in the CONGU Guidance on the WHS Rules 2024 (Appendix I); Rule 6.1 course handicap formula (Index × Slope ÷ 113 + (Course Rating − par)) from the USGA FAQ 'Calculate Course Handicap and Playing Handicap' at usga.org; checked 2026-12-08. Check the official source."
  - "Not applied here: soft cap, hard cap, exceptional score reduction, 9-hole scores and the playing handicap allowances for each format; your club or national association sets the official Handicap Index."
flow:
  - { icon: pencil, label: "Scores" }
  - { icon: calculator, label: "Differences" }
  - { icon: check, label: "Index" }
  - { icon: flag, label: "Course" }
---

## What it does

This calculator works out a Handicap Index the way the World Handicap System (WHS) does. For every round you type, it finds a score differential: how well you played compared with a scratch golfer, adjusted for how hard the course was. It then averages your best differentials into a Handicap Index and turns that into the number of shots you get on a particular course.

It is for 18-hole rounds and shows its working so you can follow each step. Nothing you type leaves your browser. To work out a percentage change in your scores over a season, use [[percentage-calculator]]; for a quick random pairing on the first tee, try [[random-number-generator]].

## How to use it

1. Type each round on its own row, newest first: your adjusted gross score, the course rating, the slope rating and the PCC (usually 0). The scorecard has the rating and slope.
2. Read the Handicap Index. The differentials that count are highlighted.
3. Under "Course handicap", type the rating, slope and par of the course you are about to play.
4. Use "Copy result" to paste the numbers into a message.

## What each setting does

- **Adjusted gross score**: your total with each hole capped at net double bogey (par + 2 + any handicap strokes you receive on that hole).
- **Course rating**: what a scratch golfer is expected to score.
- **Slope rating**: how much harder the course plays for an average golfer than a scratch golfer; 113 is standard, the range is 55 to 155.
- **PCC**: the Playing Conditions Calculation, an adjustment for unusually easy or hard conditions that day; usually 0.
- **Handicap allowance**: a percentage of the course handicap used by some formats (95% is typical for individual stroke play). 100% shows the plain course handicap.

The rules: differential = 113 ÷ slope × (score − course rating − PCC), rounded to one decimal. With 20 scores the best 8 are averaged. With fewer, Table 5.2a applies: 3 scores use the lowest 1 minus 2.0; 4 use the lowest 1 minus 1.0; 5 use the lowest 1; 6 use the lowest 2 minus 1.0; 7 or 8 use the lowest 2; 9 to 11 use the lowest 3; 12 to 14 the lowest 4; 15 or 16 the lowest 5; 17 or 18 the lowest 6; 19 the lowest 7. The Index tops out at 54.0. Course handicap = Index × slope ÷ 113 + (course rating − par), rounded to a whole number.

## Worked example

Eight rounds give differentials of 12.5, 17.0, 10.8, 13.9, 8.8, 13.4, 11.8 and 16.5. With 8 scores the lowest 2 count: 8.8 and 10.8, average 9.8. The Handicap Index is 9.8. On a course rated 72.1 with slope 130 and par 72, the course handicap is 9.8 × 130 ÷ 113 + (72.1 − 72) = 11.37, so 11 shots.

## FAQs

**Why does a plus handicap show a "+"?** An index below zero, such as +1.2, means you play better than scratch; those golfers give shots back.

**Is this my official Handicap Index?** No. Your club or national association calculates the official figure, including caps and exceptional score reductions.

**Can I use 9-hole rounds?** Not here. Since 2024 the WHS turns a 9-hole score into an 18-hole differential by adding an expected score for the other nine, which needs your Index at the time; your club's system does that for you.

**What if I have fewer than 3 scores?** The WHS needs at least 3; the page asks for more.
