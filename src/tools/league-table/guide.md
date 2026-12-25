---
name: League table
num: 3738
shelf: everyday
code: T1538
section: sports-scores
title: "League table maker: turn match results into standings"
summary: "Type or paste results like Team A 2-1 Team B and get the table: played, won, drawn, lost, goals, goal difference and points. Set points for a win, draw and loss, choose the tie-break order, then download a CSV or print it."
status: live
ads: false
order: 3738
icon: table
works: offline
updated: 2026-12-08
related: [tournament-bracket-maker, group-maker, spin-the-wheel, team-generator]
sources:
  - "Points for a win, draw and loss are yours to set; 3-1-0 is the usual football (soccer) rule and 2-1-0 is common in older and other leagues. Tie-break rules differ by competition (goal difference, goals scored and head-to-head are the common ones, as described on Wikipedia's Tie-breaking in league competitions page, checked 2026-12-08). Check your league's own rules."
  - "Head-to-head here means a mini table of only the matches between the tied teams: points, then goal difference, then goals scored in those matches."
flow:
  - { icon: pencil, label: "Type results" }
  - { icon: sliders, label: "Set points" }
  - { icon: table, label: "See table" }
  - { icon: download, label: "CSV or print" }
---

## What it does

Write each match on its own line, like `Reds 2-1 Blues`, and the table builds itself as you type. It counts played, won, drawn and lost, goals for and against, goal difference and points, then sorts the teams. It works for football, hockey, netball, school sports days, office leagues, board-game nights and anything else with a score on each side.

You decide how many points a win, a draw and a loss are worth, and which tie-break comes first when teams are level. Nothing you type leaves your browser. If you are still planning the fixtures, try [[tournament-bracket-maker]]; to split people into sides before the season starts, use [[team-generator]].

## How to use it

1. Type or paste the results in the box, one per line: home team, score, dash, score, away team. A colon also works (`Reds 2:1 Blues`). Lines starting with `#` are ignored.
2. Set the points for a win, draw and loss. The usual football rule is 3, 1 and 0.
3. Pick what breaks a tie on points. The table updates at once.
4. Use Download CSV for a spreadsheet, Copy table for a message, or Print for a notice board.

## What each setting does

- **Points for a win, draw, loss**: added to a team's total for each match. A loss can be above zero if your league gives a bonus point.
- **Sort by, if level on points**: the order of rules used to separate teams on the same points. Goal difference is goals scored minus goals conceded. Head-to-head looks only at the games between the tied teams.
- **Same position**: if two teams are level on every rule, they share a position number and are listed A to Z.

## Worked example

Three results: Arrows 5-0 Dragons, Bears 1-0 Arrows, Comets 1-0 Bears. With 3 points for a win, Arrows, Bears and Comets all have 3 points and Dragons have 0. Goal difference is Arrows +4, Comets +1, Bears 0, Dragons -5, so the first order gives Arrows, Comets, Bears, Dragons. Switch to head-to-head first: Bears beat Arrows and Comets beat Bears, so the mini table puts Comets first, then Bears, then Arrows. The table is Comets, Bears, Arrows, Dragons. The same results, a different champion, which is why you should always check your league's tie-break rule.

## FAQs

**Does it handle home and away legs?** Yes. Enter every match as its own line; teams can play each other any number of times. Team names are matched without regard to capital letters.

**What if a score line is skipped?** The tool lists the lines it could not read under the table. Each line needs a team name, two numbers with a dash or colon between them, and another team name.

**Can it do fair-play points or play-offs?** No. It counts goals and results only. Add extra points by entering them in your own spreadsheet after the CSV download.

**Is a result saved?** No. Nothing is stored, so copy or download the table before you close the page.
