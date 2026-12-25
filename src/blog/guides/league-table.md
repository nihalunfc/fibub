---
title: "How a league table is sorted: points, goal difference and head-to-head tie-breaks"
seoTitle: "How a league table is sorted: points and tie-breaks"
summary: "How results become played, won, drawn, lost and points, why 3-1-0 and 2-1-0 can change who wins, and how tie-breaks separate teams on equal points."
tools: [league-table, tournament-bracket-maker, team-generator, group-maker]
updated: 2026-12-06
sources:
  - "Points for a win, draw and loss are yours to set; 3-1-0 is the usual football (soccer) rule and 2-1-0 is common in older and other leagues. Tie-break rules differ by competition (goal difference, goals scored and head-to-head are the common ones, as described on Wikipedia's Tie-breaking in league competitions page, checked 2026-12-08). Check your league's own rules."
  - "Head-to-head here means a mini table of only the matches between the tied teams: points, then goal difference, then goals scored in those matches."
---

A league table is only a sorted list, but the sorting rules decide who wins, and they are not the same in every competition. This guide explains how a table is built from raw results, how points systems and tie-breaks change the order, and what to check before you publish one. It is for school and club organisers, office league managers and fans. If you are still planning fixtures, the [[tournament-bracket-maker]] draws a knockout; the [[group-maker]] splits players into groups; and the [[team-generator]] makes balanced sides.

## What it is

A table has one row per team. Each match updates two rows:

- **P**, played. **W**, **D**, **L**, won, drawn, lost.
- **GF** and **GA**, goals for and against, and **GD**, goal difference = GF - GA.
- **Pts**, points = wins x points for a win + draws x points for a draw + losses x points for a loss.

The sort goes by points first. If teams are level, **tie-breaks** are used in the order your league states. Common ones are:

- **Goal difference**, then **goals scored**.
- **Head-to-head**: look only at the matches between the tied teams, as a mini table, using points, then goal difference, then goals scored in those matches. If those games cannot separate the teams, move on to the next rule.

If two teams are level on every rule they **share a position**, and are listed A to Z. Team names are matched without regard to capital letters, so "Reds" and "reds" are one team.

The **points system** matters too. 3-1-0 (3 for a win) rewards winning. 2-1-0 was common before, and it rewards drawing relatively more. The same results can give a different order.

## How to use it

1. Write each result on its own line, like `Reds 2-1 Blues`. A colon also works (`Reds 2:1 Blues`). Lines starting with `#` are ignored.
2. Set the points for a win, draw and loss.
3. Choose the tie-break order for teams level on points.
4. Check the lines the tool could not read, listed under the table.
5. Use **Download CSV**, **Copy table** or **Print**.

## A worked example

A made-up four-team season, one match between each pair:

```
Ash 1-1 Birch
Ash 0-0 Cedar
Ash 2-2 Dune
Birch 1-0 Cedar
Birch 2-0 Dune
Cedar 3-1 Dune
```

**With 3-1-0:** Birch 7 (two wins, a draw), Cedar 4 (a win, a draw, a loss), Ash 3 (three draws), Dune 1. Cedar is ahead of Ash.

**With 2-1-0:** Birch 5, Cedar 3, Ash 3, Dune 1. Cedar and Ash are now level on points, so a tie-break is needed. With goal difference first, Cedar (+1, from 3 goals for and 2 against) goes above Ash (0). If head-to-head came first, Ash and Cedar drew 0-0 against each other, so that cannot split them and the table moves on to goal difference. The order is the same.

Ash, who never lost, is third under both 2-1-0 and 3-1-0. A lesson of the example is that the points for a win decide how much drawing is worth, so agree it before the season, not after.

## Checked with the tools

The six results were run through the tool's code (`src/lib/gaps/league-table.ts`): `parseResults()` read all six lines and flagged none, and `standings()` gave Birch 7, Cedar 4, Ash 3, Dune 1 at 3-1-0 and Birch 5, Cedar 3, Ash 3, Dune 1 at 2-1-0, with Cedar above Ash on goal difference (+1 against 0) at 2-1-0 in all four tie-break orders. A line like `nonsense` or `Ash 2 Ash` is returned as unreadable. A repeated pair, such as a draw played twice, makes the teams share first place, listed A to Z.

The chart shows each team's points as the points for a win goes from 1 to 4, with a draw worth 1 and a loss 0. The lines cross where the order would change: Ash, with three draws, stays on 3, while Cedar rises one point for every point a win is worth.

<!-- fig:points -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Ash, who drew every game, is level with Cedar on 3 points when a win is worth 2, and falls behind once a win is worth more." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Points for each team as a win is worth more</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Points for each team as a win is worth more</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Points for a win (draw = 1, loss = 0)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">League points</text><line x1="220.7" x2="220.7" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="224.7" y="62" text-anchor="start" style="fill:var(--muted)">2-1-0</text><line x1="383.3" x2="383.3" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="387.3" y="62" text-anchor="start" style="fill:var(--muted)">3-1-0</text><path d="M58 205.4L139.3 205.4L220.7 205.4L302 205.4L383.3 205.4L464.7 205.4L546 205.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 205.4L139.3 183.2L220.7 161L302 138.8L383.3 116.6L464.7 94.4L546 72.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 227.6L139.3 216.5L220.7 205.4L302 194.3L383.3 183.2L464.7 172.1L546 161" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 249.8L139.3 249.8L220.7 249.8L302 249.8L383.3 249.8L464.7 249.8L546 249.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Ash</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="121.6" y="40" style="fill:var(--muted)">Birch</text><line x1="167.6" x2="179.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="183.6" y="40" style="fill:var(--muted)">Cedar</text><line x1="229.6" x2="241.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="245.6" y="40" style="fill:var(--muted)">Dune</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. standings() for the six made-up results used in the worked example, run with the points for a win from 1 to 4. Lines cross where the order changes: Ash and Cedar are level at 2 points for a win, and Cedar pulls ahead above that.</figcaption></figure>
<!-- /fig:points -->

## Where it is used

- **School and club leagues.** Netball, football, hockey and cricket tables for the notice board.
- **Office and community leagues.** Table tennis, quizzes, board games and fantasy contests.
- **Group stages.** A small table decides who goes through, where tie-break rules matter most.
- **Teaching.** A good example of sorting by several keys and of rules changing outcomes.

## Common mistakes

- **Changing the points system mid-season.** It changes earlier rows' totals, so announce it at the start.
- **Using the wrong tie-break order.** Check the rule book of your league. Goal difference first and head-to-head first can give different champions.
- **Typing a score the wrong way round.** `Reds 2-1 Blues` means Reds scored 2. Home and away are not tracked, so check the order of teams.
- **Misspelling a team.** "Reds" and "Redz" become two teams. The table shows an extra row, which is a clue.

## Questions people ask

**Do home and away matter?** Not for the table here. Each line is a match, and teams can meet any number of times.

**What about fair-play points or play-offs?** Not included. Counting is goals and results only. Add anything extra in a spreadsheet after the CSV download.

**Why are two teams shown with the same position number?** They are level on every rule you chose, so neither is ahead. They are listed alphabetically.
