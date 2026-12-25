---
title: "How seeding and byes work in a tournament, and how many games each format takes"
seoTitle: "How tournament seeding and byes work, explained"
summary: "Why seed 1 plays the lowest seed, how many byes a bracket needs, how double elimination and round robin work, and how many games each format takes."
tools: [tournament-bracket-maker, group-maker, classroom-timer, printable-paper]
updated: 2026-12-06
sources:
  - "Seeding follows the standard bracket order (1 vs lowest, 1 and 2 meet only in the final). The round robin uses the circle method (Berger tables). Layout is fibub own."
---

Anyone who has run a sports day or a club league has hit the same questions: who plays whom first, what to do with an awkward number of teams, and how long it will all take. The answers come from a few rules about seeding, byes and formats. This article explains them so you can choose a format and defend the draw. If you still need to split people into fair teams, start with the [[group-maker]]; to keep every match the same length, run the [[classroom-timer]]; and for score sheets to hand out, print some [[printable-paper]].

## What it is

**Seeding** ranks the entrants before the start, best first. The standard bracket order is built so the strongest players meet as late as possible: seed 1 plays the lowest seed, seed 2 the second lowest, and so on, and seeds 1 and 2 sit in opposite halves so they can only meet in the final. For 8 entrants the first-round pairs, top to bottom, are 1 v 8, 4 v 5, 2 v 7 and 3 v 6. Each pair adds up to 9.

**Byes.** A knockout bracket halves the field every round, so it works cleanly only with 2, 4, 8, 16, 32 or 64 places. With any other number, the bracket is the next size up and the empty places are **byes**: free passes to round two. The number of byes is the bracket size minus the number of entrants. Byes go to the top seeds, because in the standard order the empty places sit opposite them.

**Single elimination** (a knockout): lose once and you are out. Every game knocks out exactly one entrant, and all but one must go, so the number of games is always **entrants − 1**.

**Double elimination**: you are out after your second loss. Losers drop into a losers bracket, and its winner meets the winners-bracket champion in the final. Everyone except the champion loses twice, and the champion loses at most once, so the total is **2 × entrants − 2**, plus one more game if the losers-bracket team wins the first final and forces a decider.

**Round robin**: everyone plays everyone once. With *n* entrants that is **n × (n − 1) ÷ 2** games. The schedule uses the **circle method**: fix one entrant and rotate the rest one place each round, which gives *n* − 1 rounds when *n* is even. With an odd number, a dummy "rest" entrant is added and whoever meets it sits out that round.

## How to use it

1. Type the teams or players in **Teams or players, one per line**, best seed first. Press **Shuffle seeds** for a random draw.
2. Choose the **Format**: single elimination, double elimination or round robin.
3. In a bracket, tap the winner's name in each match; the winner moves on. Tap again to undo.
4. In a round robin, pick each result (a win or a draw) and watch the standings: 3 points for a win, 1 for a draw.
5. Download a PNG, print the page, or **Copy schedule** to paste into a message.

## A worked example

A youth club has 10 table-tennis players for one evening.

**Knockout.** The next bracket size above 10 is 16, so there are 16 − 10 = **6 byes**. In the 16-place order the first-round pairs are 1 v 16, 8 v 9, 4 v 13, 5 v 12, 2 v 15, 7 v 10, 3 v 14 and 6 v 11. Seeds 11 to 16 do not exist, so seeds 1 to 6 go straight through and only **two real games** are played in round one: 8 v 9 and 7 v 10. After that there are 4 quarterfinals, 2 semifinals and a final, **9 games** in all (10 − 1).

**Double elimination.** 2 × 10 − 2 = **18 games**, or 19 if the final needs a second game.

**Round robin.** 10 × 9 ÷ 2 = **45 games** over 9 rounds of 5 games. With two tables and 15-minute games, that is 23 time slots, nearly 6 hours; the knockout needs about 5 slots, a little over an hour. That usually decides the format.

## Checked with the tools

The game counts came from the bracket maker's own code (`src/lib/everyday/bracket.ts`) run in Node. `buildSingle()` and `buildDouble()` built the brackets, and `resolve()` played them out with the better seed winning, counting only matches with two real entrants (byes left out). For double elimination it was run twice, once with the winners-bracket team taking the final and once with the losers-bracket team winning it. `roundRobin()` built the round-robin schedules and `seedOrder(16)` gave the pairs above.

<!-- fig:games -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For 16 entrants: single elimination 15 games, double elimination up to 31, round robin 120." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Games needed for each format</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Games needed for each format</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">100</text><line x1="127.7" x2="127.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="127.7" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="214.9" x2="214.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="214.9" y="269" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="389.1" x2="389.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="389.1" y="269" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="476.3" x2="476.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="476.3" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Number of entrants</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Games</text><path d="M58 247.7L92.9 243.3L127.7 237.6L162.6 230.4L197.4 221.7L232.3 211.6L267.1 200.1L302 187.1L336.9 172.6L371.7 156.8L406.6 139.5L441.4 120.7L476.3 100.5L511.1 78.9L546 55.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 244.8L92.9 241.9L127.7 239L162.6 236.1L197.4 233.2L232.3 230.4L267.1 227.5L302 224.6L336.9 221.7L371.7 218.8L406.6 215.9L441.4 213L476.3 210.2L511.1 207.3L546 204.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 249.1L92.9 247.7L127.7 246.2L162.6 244.8L197.4 243.3L232.3 241.9L267.1 240.5L302 239L336.9 237.6L371.7 236.1L406.6 234.7L441.4 233.2L476.3 231.8L511.1 230.4L546 228.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Round robin</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">Double elimination (most)</text><line x1="369.2" x2="381.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="385.2" y="40" style="fill:var(--muted)">Single elimination</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Games played for 3 to 17 entrants, counted by playing each bracket out with the maker's own code (byes not counted). Double elimination is shown for the longest case, when the final needs a second game.</figcaption></figure>
<!-- /fig:games -->

The knockout lines are straight: one or two games per extra entrant. The round robin curves upward, because every new entrant adds a game against everyone already there. At 16 entrants it is already 120 games against 15.

## Where it is used

- **School and club sport.** Knockouts for a one-day event, round robins for a term-long league.
- **Esports and board games.** Double elimination, so one bad game does not end your night.
- **Quizzes and debates.** Round-robin groups, then a knockout of the group winners.

## Common mistakes

- **Giving byes at random.** Byes are a reward for seeding; random byes can hand a weak entrant a free semifinal.
- **Putting seeds 1 and 2 in the same half.** They would meet early and the final would be lopsided. The standard order prevents it.
- **Underestimating a round robin.** Count the games before you promise a finish time.

## Questions people ask

**Is it fair that top seeds get byes?** It is the usual reward for ranking, and it means the strongest entrants play one game fewer. If you have no ranking, shuffle the seeds so the byes fall by chance.

**What breaks a tie in round-robin standings?** The maker ranks by points, then by wins, then by list order. Many leagues use the result between the tied teams, or score difference, instead; agree it before you start.
