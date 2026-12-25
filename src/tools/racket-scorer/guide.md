---
name: Racket scorer
num: 3759
shelf: everyday
code: T1562
section: sports-scores
title: "Racket scorer: tennis, badminton, table tennis, pickleball and squash"
summary: "Keep score for tennis, badminton, table tennis, pickleball or squash. It knows deuce, tie-breaks, win-by-2, the badminton 30 cap, table tennis serve changes and pickleball side-out calls."
status: live
ads: false
order: 3759
icon: target
works: offline
updated: 2026-12-08
related: [scoreboard, darts-scorer, bowling-score, tournament-bracket-maker]
sources:
  - "Tennis: ITF Rules of Tennis (itftennis.com, rules and regulations page): points 15-30-40, deuce and advantage, set to 6 games by 2, 7-point tie-break at 6-6. Page link recorded 2026-12-08; the page could not be opened by the builder that day, so check the official source."
  - "Badminton: BWF Laws of Badminton (bwfbadminton.com, laws and regulations): rally scoring, 21 points, 2-point lead, 30 is the cap. Page link recorded 2026-12-08, not re-read that day; check the official source."
  - "Table tennis: ITTF Laws of Table Tennis (ittf.com, rules): game to 11, 2-point lead, serve changes every 2 points and every point from 10-10. Page link recorded 2026-12-08, not re-read that day; check the official source."
  - "Pickleball: USA Pickleball Official Rulebook (usapickleball.org): side-out scoring, server number 1 and 2, start 0-0-2, game to 11 by 2. Rally scoring and games to 15 or 21 are offered for casual and tournament variants. Page link recorded 2026-12-08, not re-read that day; check the official source."
  - "Squash: World Squash Rules of Singles Squash (worldsquash.com): point-a-rally to 11 with a 2-point lead, best of 5 games. Page link recorded 2026-12-08, not re-read that day; check the official source."
flow:
  - { icon: flag, label: "Pick sport" }
  - { icon: pointer, label: "Tap points" }
  - { icon: eye, label: "See call" }
  - { icon: check, label: "Winner" }
---

## What it does

This is a scoreboard for five racket sports that applies the real counting rules for you, so nobody argues about whose serve it is. Tap the button of the side that won the rally. For tennis it shows 15, 30, 40, deuce and advantage, counts games, plays a 7-point tie-break at 6-6 and moves the serve. For badminton, table tennis, pickleball and squash it counts to the target, makes you win by two, applies the badminton cap of 30 and tells you who serves.

Everything runs in your browser and nothing is saved or sent. For plain counting games without rules use [[scoreboard]], and for a tournament draw try [[tournament-bracket-maker]] or keep a darts game with [[darts-scorer]].

## How to use it

1. Choose the sport and whether the match is one set or game, best of 3 or best of 5.
2. Type the two names or team names if you like.
3. After each rally press the button for the side that won it. The big numbers, the serve marker and the spoken call update straight away.
4. "Undo last point" takes back a mistake as many times as you need. "New match" starts again.

## What each setting does

- **Best of**: how many sets (tennis) or games (the other sports) make a match. Best of 3 needs 2, best of 5 needs 3.
- **Doubles** (pickleball): the serving team has a server number 1 and 2, and the call is server score, receiver score, server number.
- **Scoring** (pickleball): side-out means only the serving side can score; rally means every rally scores a point for the winner.
- **Game to** (pickleball): 11 is standard, 15 and 21 are common in leagues and rally scoring.
- **Tie-break at 6-6 in the last set too** (tennis): turn it off to play the last set until one player is 2 games clear.

## The rules in short

- **Tennis**: a game needs 4 points and a 2-point lead. A set is 6 games with a 2-game lead. At 6-6 a tie-break is played to 7 points with a 2-point lead; the first server serves one point, then each player serves two.
- **Badminton**: every rally scores. 21 points with a 2-point lead; at 29-29 the next point wins, so the highest score is 30-29.
- **Table tennis**: 11 points with a 2-point lead. Each player serves 2 points in turn, and from 10-10 the serve changes after every point. The player who served first in a game receives first in the next.
- **Pickleball**: a doubles team starts at 0-0-2, so the first team has only one serve. When the server loses a rally the partner serves; when both have lost, the serve passes (side-out) and the new team starts with server 1.
- **Squash**: point-a-rally scoring to 11 with a 2-point lead, and whoever wins the rally serves next.

## Worked example

Badminton, best of 3. Both players get to 29-29 (you pressed A, B, A, B and so on 29 times each). The next rally ends the game whoever wins it: 30-29. Press A once more and the page records "30-29" as game 1 and A serves first in game 2. In pickleball doubles the call starts 0-0-2; if the other team wins the first rally it becomes 0-0-1 for them, and if their server then wins two rallies the call is 2-0-1.

## FAQs

**Why can't the receiving pickleball team score?** In side-out scoring only the serving side can win a point. Switch to rally scoring if your group plays that way.

**Does it track who is on the left or right court?** No. It tracks points, games, sets and the server. In pickleball the server stands on the right when their own score is even and on the left when it is odd.

**Are these the official rules?** They follow the governing bodies' published rules as listed under sources, but local leagues often change details such as the number of games or tie-breaks. Check the official source for your competition.

**Is anything stored?** No. Close the page and the score is gone.
