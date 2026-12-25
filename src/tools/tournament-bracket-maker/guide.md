---
name: Tournament bracket maker
num: 3181
shelf: everyday
code: T1162
section: random-games
title: "Tournament bracket maker: single, double elimination and round robin"
summary: "Make a tournament bracket from a list of teams: single or double elimination with seeds and byes, or a round robin schedule. Enter results to advance winners, then print or save a PNG."
status: live
ads: false
order: 3181
icon: sliders
works: offline
updated: 2026-12-05
related: [group-maker, classroom-timer, printable-paper, league-table, team-generator]
sources:
  - "Seeding follows the standard bracket order (1 vs lowest, 1 and 2 meet only in the final). The round robin uses the circle method (Berger tables). Layout is fibub own."
flow:
  - { icon: pencil, label: "Add teams" }
  - { icon: flag, label: "Bracket" }
  - { icon: download, label: "Print or PNG" }
---

## What it does

A tournament bracket maker for school sports days, game nights, quiz leagues and office table-tennis. Type your teams, one per line with the best seed first, pick a format and the bracket draws itself. In single elimination one loss and you are out; in double elimination you need to lose twice, with a winners and a losers bracket and a final; in a round robin everyone plays everyone and a standings table ranks the teams.

When the number of teams is not 4, 8 or 16, the top seeds get byes, free passes to the next round. Tap a name to record who won and the winner moves on; tap again to undo. Print the page, save a PNG or copy the schedule. To split people into teams first, use the [[group-maker]], to time the matches use the [[classroom-timer]], and for score sheets and ruled paper try [[printable-paper]].

## How to use it

1. Type the teams, best seed first. Use Shuffle seeds for a random draw.
2. Choose single elimination, double elimination or round robin.
3. Tap the winner of each match, or pick a result in the round robin.
4. Download a PNG, print, or copy the schedule.

## What each setting does

- **Seeds**: the standard order, so seed 1 plays the lowest seed and seeds 1 and 2 can only meet in the final.
- **Byes**: 6 teams fill a bracket of 8, so seeds 1 and 2 skip round one.
- **Double elimination**: if the loser-bracket team wins the first final, a second final is shown.
- **Round robin**: the circle method; with an odd number of teams one team rests each round. Points are 3 for a win, 1 for a draw.

## Worked example

With 6 teams the bracket has 8 places, so there are 2 byes (to seeds 1 and 2). Round one has only 2 real games, 3 v 6 and 4 v 5, then 2 semifinals and a final: 5 games in total. A 5 team round robin has 5 rounds with 2 games each, 10 games, where every pair meets once (5 x 4 / 2 = 10). A double elimination with 8 teams takes up to 15 games.

## FAQs

**How many games are in a knockout?** One fewer than the number of teams, so 7 for 8 teams. Double elimination takes about twice as many.

**Can I have more than 64 teams?** No, 64 is the limit so the page stays easy to read.

**Is anything saved?** No. Results stay on the page until you close it.
