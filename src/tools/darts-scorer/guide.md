---
name: Darts scorer
num: 3734
shelf: everyday
code: T1534
section: sports-scores
title: "Darts scorer: 501 and 301 scoreboard with checkout suggestions"
summary: "Keep score for 501, 301 or 701 darts with two or more players. Double-out and bust rules, three-dart averages, legs won, and a suggested checkout for any score from 2 to 170."
status: live
ads: false
order: 3734
icon: target
works: offline
updated: 2026-12-08
related: [dice-roller, random-number-generator, percentage-calculator, unit-converter, racket-scorer]
sources:
  - "Standard darts rules as used in 501 and 301 games (for example the World Darts Federation playing rules, dartswdf.com): double-out finish, bust on going below zero or to 1, 180 as the maximum for three darts. Check the official source."
  - "Checkout routes are worked out by a search over every combination of up to three darts, not copied from a chart; where several routes need the same number of darts the page prefers treble 20 setups and common doubles, so your club's chart may show a different but equally valid route."
flow:
  - { icon: flag, label: "Players" }
  - { icon: pencil, label: "Visit score" }
  - { icon: target, label: "Checkout" }
  - { icon: check, label: "Leg won" }
---

## What it does

This scoreboard counts down from 501, 301 or 701 for one to six players. Type the total of each visit (three darts) and it subtracts it, applies the bust rule, keeps each player's three-dart average and counts the legs won. When the score left is 170 or less it suggests how to finish.

The checkout routes are found by searching every combination of up to three darts, and the page knows which scores cannot be finished at all: 169, 168, 166, 165, 163, 162 and 159. Nothing you type leaves your browser. To pick who throws first, use [[dice-roller]] or [[random-number-generator]].

## How to use it

1. Choose 501, 301 or 701, the number of players and double out on or off.
2. On your turn type the total of your three darts and press "Add visit".
3. When a visit wins the leg, choose how many darts it took (1, 2 or 3) so the average is fair.
4. "Next leg" starts again with the next player throwing first; "Undo last visit" takes back a mistake.

## What each setting does

- **Double out**: the last dart must land in a double or the bull. With it off, any dart can finish.
- **Bust**: going below 0, leaving 1 (with double out), or reaching 0 without a possible double finish scores nothing, and the score stays as it was.
- **Three-dart average**: points scored divided by darts thrown, times 3. A bust still counts three darts.
- **Impossible scores**: totals that no three darts can make, such as 179, 178, 176, 175, 173, 172, 169, 166 and 163, are refused.
- **Checkout finder**: type any score from 2 to 170 to see the route.

## Worked example

Two players start on 501. Player 1 scores 100 and has 401 left. Player 2 scores 60 and has 441. After a few visits Player 1 has 170 left: the suggestion is T20 T20 Bull. If someone on 40 types 41 it is a bust. A player left on 100 can finish with T20 D20.

## FAQs

**Why does it say no checkout for 159?** Three darts cannot make 159 and end on a double. It needs a set-up score first.

**Why does the page show a different route from my chart?** Many scores have several routes; the page picks the fewest darts, then a common double.

**Does 25 count as a double?** The outer bull (25) is a single. The bull (50) counts as a double for finishing.

**Can I enter each dart?** This scorer takes the visit total, which is how most players call scores.
