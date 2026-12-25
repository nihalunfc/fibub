---
name: Probability paradoxes
num: 4101
shelf: science
code: T1801
section: statistics
title: "Probability paradoxes simulator: Monty Hall, birthday, Simpson and more"
summary: "Play and simulate nine famous probability puzzles: Monty Hall, the birthday problem, boy or girl, Bertrand's box and chord, Simpson, base rates, St Petersburg and the gambler's fallacy, each against its exact answer."
status: live
ads: false
order: 4101
icon: sliders
works: offline
updated: 2026-12-08
related: [probability-tree, diagnostic-test-calculator, binomial-distribution-lab, combinatorics-calculator, random-variable, hundred-prisoners, coupon-collector, card-shuffling]
sources:
  - "Monty Hall: Selvin, S. (1975), A problem in probability, The American Statistician 29(1); Bertrand, J. (1889), Calcul des probabilites (box and chord paradoxes); Simpson, E. H. (1951), The interpretation of interaction in contingency tables, JRSS B 13; Bernoulli, D. (1738), St Petersburg paradox. Exact formulas are worked out on the page and checked in tests/eqviz2/probability-paradoxes.mjs: birthday 23 people 0.507297, 50 people 0.970374, boy-or-girl 1/2, 1/3 and 13/27, base rate 9.17%, capped St Petersburg value L + 1, runs of 5 and 6 in 100 flips 97.2% and 80.7%. Simpson tables are made up. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick puzzle" }
  - { icon: play, label: "Simulate" }
  - { icon: check, label: "Exact answer" }
---

## What it does

A probability paradox is a result that feels wrong until you work it out. This tool takes nine classics and lets you test your instinct against a simulation: **Monty Hall** (with 3 to 100 doors, and a host who does or does not know where the car is), the **birthday problem**, **boy or girl**, **Bertrand's box**, **Bertrand's chord**, **Simpson's paradox**, the **base-rate fallacy**, the **St Petersburg paradox** and the **gambler's fallacy**. For each one you see the running estimate from thousands of simulated trials settle on the exact answer, which is dashed on the chart and printed in the table beside it.

Two are marked broken because the paradox is a real failure: Bertrand's chord has three correct answers (1/3, 1/2, 1/4) because "a random chord" is not defined until you say what is random, and the St Petersburg game has an infinite expected value, so the average of your winnings never converges. Check your own numbers with [[probability-tree]], see rare-event tests in [[diagnostic-test-calculator]], or count outcomes with [[combinatorics-calculator]].

## How to use it

1. Pick a paradox from the list and read the question and the one-line reason.
2. Change the settings (doors, people, percentages) if you like. The simulation restarts at once with 2,000 trials.
3. Press Run 100, 10,000 or 100,000 and watch the lines on the log-scale chart flatten onto the dashed exact answers.
4. In Monty Hall, play rounds by hand with 3 to 12 doors and keep a score of staying against switching.
5. Use the picture under the chart: the birthday curves, the chords, the 1,000-dot crowd, the first 200 coin flips or the Simpson bars.

## What each setting does

- **Doors and Host opens**: how many doors, and whether the host opens one goat or all but one. The more he opens, the more your first pick is worth 1 in n.
- **Host knows or not**: an ignorant host who opens the car spoils the round; in the rounds that remain staying and switching tie.
- **People and days**: room size and days in a year for the birthday problem.
- **What you are told**: the clue about the two children; the clue decides which families are left.
- **Recipe**: how a random chord is drawn.
- **Percentages**: for the base-rate test, how many are sick, how many sick are caught, and how many healthy people test positive anyway.
- **Bank's money**: the most the St Petersburg casino can pay, 2^L dollars.
- **Simpson tables**: your own successes and totals in two groups for options A and B.

## Worked example

With 1% of people sick, a test that catches 90% of the sick and wrongly flags 9% of the healthy, out of 1,000 people 9 sick people test positive and 89 healthy people do too (990 × 0.09 = 89.1). A positive result means 9 out of 98 are really ill: 9.17%, not 90%. The made-up Simpson table has option A winning 90% to 80% in group 1 and 40% to 30% in group 2, yet losing overall, 44.5% (49 of 110) to 75.5% (83 of 110), because A is mostly used on the hard group. For the birthday problem 23 people give 50.73% and 50 people 97.04%.

## FAQs

**Is switching in Monty Hall really better?** Yes if the host knows and always opens a goat: stay 1/3, switch 2/3. If he opens a door at random and happens to show a goat, staying and switching are both 1/2.

**Why is the birthday answer so small?** You are comparing every pair, and 23 people make 253 pairs. Matching one chosen person's birthday is much harder and needs 253 others.

**Which Simpson comparison is right?** It depends on the cause. If group membership (such as case difficulty) is what drives outcomes, compare within groups. The arithmetic alone cannot tell you.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline.
