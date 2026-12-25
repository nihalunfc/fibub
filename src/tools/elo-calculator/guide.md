---
name: Elo calculator
num: 3737
shelf: everyday
code: T1537
section: sports-scores
title: "Elo calculator: expected score and new rating after a game"
summary: "Work out the Elo expected score and your new rating after one game or several, with a win, draw or loss, and a K-factor choice including the FIDE chess values."
status: live
ads: false
order: 3737
icon: sliders
works: offline
updated: 2026-12-08
related: [probability-tree, percentage-calculator, dice-roller, baseball-stats, cricket-calculator, reinforcement-learning]
sources:
  - "Elo expected score and update formula: Arpad Elo, The Rating of Chessplayers, Past and Present (1978). FIDE itself reads the expected score from a table (table 8.1.2) that rounds this formula, so its numbers can differ by about 0.01 per game. Check the official source for the current rules."
  - "FIDE Rating Regulations effective from 1 March 2024 (handbook.fide.com/chapter/B022024), checked 2026-12-08: K = 40 for a player new to the list until 30 games, and for all players until the end of the year of their 18th birthday while rated under 2300; 20 while under 2400; 10 once a published rating has reached 2400. If games in a rating period times K exceeds 700, K is cut so that K x games is at most 700 (not applied here). A gap over 400 counts as 400 for players rated below 2650; from 1 October 2025 players rated 2650 and above use the full gap. Other values (32, 24, 16) are common choices of clubs and games, not FIDE rules."
flow:
  - { icon: pencil, label: "Ratings" }
  - { icon: sliders, label: "Pick K" }
  - { icon: calculator, label: "Work out" }
  - { icon: check, label: "New rating" }
---

## What it does

The Elo system gives each player a number. Before a game, the difference between two ratings tells you how likely each side is to win: that is the expected score, where a win counts 1, a draw 0.5 and a loss 0. After the game, your rating moves by K times the gap between what you scored and what was expected. Beat someone much stronger and you gain a lot; beat someone much weaker and you gain very little.

This calculator does that for one game or a whole event, with wins, draws and losses. You choose K, including the FIDE chess values, and whether several games are counted from your starting rating (the FIDE way for a tournament) or one after another (how many online rating lists work). To see the odds as a chance, [[probability-tree]] and [[percentage-calculator]] help with the next step.

## How to use it

1. Type your rating and pick a K-factor. For FIDE-rated chess, use 40, 20 or 10 as the note on each option says.
2. Fill in each game: the opponent's rating and the result (Win, Draw or Loss). Use "Add a game" for more.
3. Read the new rating, the change, your score against the expected score, and the table of games.
4. Press "Copy result" to paste the working, or download the games as a CSV.

## What each setting does

- **K-factor**: the most a game can move your rating. Bigger K means faster changes. FIDE uses 40, 20 or 10 depending on rating and experience; casual lists often use 32 or 16.
- **How to count several games**: "All against my starting rating" works out every game from your rating at the start and adds the changes, as FIDE does for a tournament. "One after another" updates your rating after each game.
- **Treat gaps over 400 as 400**: the FIDE rule, which stops a huge rating gap from making the expected score extreme. Since 1 October 2025 FIDE applies it only to players rated below 2650, and so does this box.

## Worked example

You are rated 1500 and play three games with K = 20: a win against 1700, a draw against 1500 and a loss against 1400, all counted from your starting rating.

- Against 1700 the expected score is 1 ÷ (1 + 10^(200 ÷ 400)) = 0.240. A win scores 1, so the change is 20 × (1 − 0.240) = +15.19.
- Against 1500 the expected score is 0.5 and a draw is 0.5, so the change is 0.
- Against 1400 the expected score is 0.640 and a loss scores 0, so the change is 20 × (0 − 0.640) = −12.80.

Total change is +2.39, so your new rating is 1502.4. With K = 32, a single win over a 1700 player from 1500 gives +24.3.

## FAQs

**Does an Elo rating mean the same thing everywhere?** No. A 1500 on one site or club list is not the same as 1500 on another. Only compare numbers from the same list.

**Do Chess.com and Lichess use Elo?** They use related systems (Glicko and Glicko-2), which also track how sure the rating is, so results will differ from this calculator.

**Why does the other player's rating also change?** In a plain two-player Elo game with the same K, their change is exactly the opposite of yours. If their K is different, their change is different.

**Is my data sent anywhere?** No. Everything is worked out in your browser and works offline once the page has loaded.
