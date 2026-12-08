---
title: "How Elo ratings work: expected score, K-factor and why upsets pay more"
seoTitle: "How Elo ratings work: expected score and K-factor"
summary: "What a rating gap says about who should win, why beating a stronger player earns more points, what K does, and why 400 points is a famous gap."
tools: [elo-calculator, probability-tree, percentage-calculator, baseball-stats]
updated: 2026-12-06
sources:
  - "Elo expected score and update formula: Arpad Elo, The Rating of Chessplayers, Past and Present (1978). FIDE itself reads the expected score from a table (table 8.1.2) that rounds this formula, so its numbers can differ by about 0.01 per game. Check the official source for the current rules."
  - "FIDE Rating Regulations effective from 1 March 2024 (handbook.fide.com/chapter/B022024), checked 2026-12-08: K = 40 for a player new to the list until 30 games, and for all players until the end of the year of their 18th birthday while rated under 2300; 20 while under 2400; 10 once a published rating has reached 2400. If games in a rating period times K exceeds 700, K is cut so that K x games is at most 700 (not applied here). A gap over 400 counts as 400 for players rated below 2650; from 1 October 2025 players rated 2650 and above use the full gap. Other values (32, 24, 16) are common choices of clubs and games, not FIDE rules."
---

A rating is a number that says how strong a player is compared with others, and it moves up and down with results. It is used in chess, many board and video games, and club ladders. This guide explains the idea behind the Elo system in plain words: what the numbers predict, how they change after a game, and what the K-factor does. It is for chess players, club organisers and game designers. The [[probability-tree]] helps with the odds of several results in a row, [[percentage-calculator]] turns an expected score into a percent, and the [[baseball-stats]] tool measures a different sport's players by counts instead of ratings.

## What it is

The system rests on two formulas.

**Expected score.** For you rated R against an opponent rated O, the expected score is **E = 1 / (1 + 10^((O - R) / 400))**. A win counts 1, a draw 0.5 and a loss 0, so E is the average result you would get over many games. Equal ratings give 0.5. If you are 400 points higher, E is about 0.91; 400 lower, about 0.09. The 400 in the formula sets the scale: each 400 points multiplies the odds by ten.

**Rating change.** After the game, **new rating = R + K x (S - E)**, where S is the real score. If you scored more than expected, you gain; less, you lose. Beating a much stronger player (small E) pays nearly K, while beating a much weaker one (E near 1) pays almost nothing.

**K** is the most a single game can move you. A high K reacts fast, which suits new players. A low K is steadier, which suits established ones. FIDE uses 40, 20 or 10 depending on age, rating and experience; other lists use 32, 24 or 16.

In a normal two-player game with the same K, the opponent's change is exactly the opposite of yours.

## How to use it

1. Type your rating and pick a **K-factor**.
2. For each game, type the opponent's rating and choose **Win**, **Draw** or **Loss**. Press **Add a game** for more.
3. Pick **how to count several games**: all against your starting rating (the FIDE way for a tournament) or one after another.
4. Tick **Treat gaps over 400 as 400** if your list uses that rule.
5. Read the new rating, the change and your score against the expected score. **Copy result** pastes the working.

## A worked example

A player rated 1620 uses K = 32 and plays two games: a win against a 1600 player, then a loss to a 1700 player (made-up numbers).

**One after another.**
- Game 1: E = 1 / (1 + 10^(-20/400)) = 0.529. A win scores 1, so the change is 32 x (1 - 0.529) = **+15.08**, giving 1635.08.
- Game 2 from 1635.08: E against 1700 is 0.408. A loss scores 0, so the change is 32 x (0 - 0.408) = **-13.04**, giving **1622.04**.

**Both from the starting rating (the FIDE tournament way).** E for the second game is 0.387 from 1620, and the total change is 32 x (1 + 0 - 0.529 - 0.387) = **+2.70**, giving **1622.70**.

The two methods differ by about 0.7 points. Neither is wrong: they follow different list rules, so use the one your list uses.

## Checked with the tools

Every number came from the tool's code (`src/lib/sports/elo-calculator.ts`): `play()` in one-after-another mode gave 1635.08 then 1622.04, and in start-rating mode gave +2.70 and 1622.70; `expected()` gave 0.529, 0.408 and, for a 400-point gap, 0.0909 whether or not the gap is capped.

The first chart plots `expected()` for a player rated 1500 against opponents from 800 below to 800 above. The plain line goes smoothly from 0.99 to 0.01; the dashed line caps the gap at 400, so it flattens at 0.91 and 0.09. The second chart plots the rating points `play()` gives for a single win, for K = 10, 20 and 40. Against an equal player a win pays half of K. Against someone 800 stronger, it pays nearly all of K (19.8 for K = 20).

<!-- fig:expected -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Expected score falls from 0.99 when you are 800 points stronger to 0.01 when 800 weaker; capping the gap at 400 flattens the two ends at 0.91 and 0.09." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Expected score against a player 1500 vs ...</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Expected score against a player 1500 vs ...</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">0.8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1</text><line x1="149.5" x2="149.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="149.5" y="279" text-anchor="middle" style="fill:var(--muted)">-500</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="454.5" x2="454.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="454.5" y="279" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Opponent rating minus yours</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Expected score (0 to 1)</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="151" text-anchor="end" style="fill:var(--muted)">equal: 0.5</text><path d="M58 52.1L70.2 52.6L82.4 53.3L94.6 54.2L106.8 55.2L119 56.5L131.2 58.1L143.4 60.1L155.6 62.6L167.8 65.6L180 69.3L192.2 73.7L204.4 79L216.6 85.3L228.8 92.6L241 100.9L253.2 110.4L265.4 120.8L277.6 132L289.8 143.9L302 156L314.2 168.1L326.4 180L338.6 191.2L350.8 201.6L363 211.1L375.2 219.4L387.4 226.7L399.6 233L411.8 238.3L424 242.7L436.2 246.4L448.4 249.4L460.6 251.9L472.8 253.9L485 255.5L497.2 256.8L509.4 257.8L521.6 258.7L533.8 259.4L546 259.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 69.3L70.2 69.3L82.4 69.3L94.6 69.3L106.8 69.3L119 69.3L131.2 69.3L143.4 69.3L155.6 69.3L167.8 69.3L180 69.3L192.2 73.7L204.4 79L216.6 85.3L228.8 92.6L241 100.9L253.2 110.4L265.4 120.8L277.6 132L289.8 143.9L302 156L314.2 168.1L326.4 180L338.6 191.2L350.8 201.6L363 211.1L375.2 219.4L387.4 226.7L399.6 233L411.8 238.3L424 242.7L436.2 242.7L448.4 242.7L460.6 242.7L472.8 242.7L485 242.7L497.2 242.7L509.4 242.7L521.6 242.7L533.8 242.7L546 242.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Plain formula</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="193.6" y="40" style="fill:var(--muted)">Gap capped at 400</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. expected() for a player rated 1500, without and with the FIDE cap that treats gaps over 400 as 400 (the cap applies below 2650).</figcaption></figure>
<!-- /fig:expected -->

<!-- fig:gain -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="A win over an equal player gains K/2 points; a win over someone 400 stronger gains about 0.91 K; over someone 400 weaker about 0.09 K." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Rating points won for a win</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Rating points won for a win</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="149.5" x2="149.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="149.5" y="279" text-anchor="middle" style="fill:var(--muted)">-500</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="454.5" x2="454.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="454.5" y="279" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Opponent rating minus yours</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Points gained</text><path d="M58 261.5L70.2 261.4L82.4 261.2L94.6 260.9L106.8 260.7L119 260.4L131.2 260L143.4 259.5L155.6 258.9L167.8 258.1L180 257.2L192.2 256.1L204.4 254.7L216.6 253.2L228.8 251.3L241 249.3L253.2 246.9L265.4 244.3L277.6 241.5L289.8 238.5L302 235.5L314.2 232.5L326.4 229.5L338.6 226.7L350.8 224.1L363 221.7L375.2 219.7L387.4 217.8L399.6 216.3L411.8 214.9L424 213.8L436.2 212.9L448.4 212.1L460.6 211.5L472.8 211L485 210.6L497.2 210.3L509.4 210.1L521.6 209.8L533.8 209.6L546 209.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.9L70.2 260.7L82.4 260.4L94.6 259.9L106.8 259.4L119 258.8L131.2 257.9L143.4 257L155.6 255.7L167.8 254.2L180 252.4L192.2 250.1L204.4 247.5L216.6 244.4L228.8 240.7L241 236.5L253.2 231.8L265.4 226.6L277.6 221L289.8 215.1L302 209L314.2 202.9L326.4 197L338.6 191.4L350.8 186.2L363 181.5L375.2 177.3L387.4 173.6L399.6 170.5L411.8 167.9L424 165.6L436.2 163.8L448.4 162.3L460.6 161L472.8 160.1L485 159.2L497.2 158.6L509.4 158.1L521.6 157.6L533.8 157.3L546 157.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 259.9L70.2 259.4L82.4 258.7L94.6 257.9L106.8 256.8L119 255.5L131.2 253.9L143.4 251.9L155.6 249.4L167.8 246.4L180 242.7L192.2 238.3L204.4 233L216.6 226.8L228.8 219.4L241 211.1L253.2 201.6L265.4 191.2L277.6 180L289.8 168.1L302 156L314.2 143.9L326.4 132L338.6 120.8L350.8 110.4L363 100.9L375.2 92.6L387.4 85.2L399.6 79L411.8 73.7L424 69.3L436.2 65.6L448.4 62.6L460.6 60.1L472.8 58.1L485 56.5L497.2 55.2L509.4 54.1L521.6 53.3L533.8 52.6L546 52.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">K = 10</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">K = 20</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="212.4" y="40" style="fill:var(--muted)">K = 40</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. play() for one win from a rating of 1500, for three K-factors. The curve is K times (1 minus the expected score).</figcaption></figure>
<!-- /fig:gain -->

## Where it is used

- **Chess clubs and federations.** Ratings decide pairings, titles and seeding. Check the official source for the current rules.
- **Online games and ladders.** Many use Elo or relatives such as Glicko, which also track how certain the rating is.
- **School and office leagues.** A shared spreadsheet of Elo ratings is a fair ladder for ping-pong or board games.
- **Teaching probability.** The formula is a neat example of turning a gap into a chance.

## Common mistakes

- **Comparing ratings from different lists.** A 1500 on one list is not a 1500 on another.
- **Expecting a rating to predict one game.** E is an average; the underdog still wins sometimes.
- **Using the wrong K.** The change scales with K, so check your list's value.
- **Treating the order of games as unimportant.** One-after-another and start-rating methods give slightly different totals.

## Questions people ask

**Why 400?** It is a scale choice: with 400, a gap of 400 means the stronger player is expected to score about 91%. The number could have been different, and some systems use other scales.

**Does a draw ever change my rating?** Yes. A draw scores 0.5, so if E is above 0.5 you lose points and if below you gain.

**Do ratings keep growing?** Only if there are new points to gain. In a plain two-player game with the same K, one player's gain is the other's loss, so the total stays the same.
