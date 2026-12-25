---
name: Iterated dilemma
num: 4357
shelf: science
code: T2057
section: complex-systems-and-network-science
title: "Iterated prisoner's dilemma: tournament, tit for tat and noise (free)"
summary: "Play the repeated prisoner's dilemma: strategies like tit for tat and Pavlov, an Axelrod-style tournament, mistakes, evolution of strategies, the shadow of the future, a known last round and the Nowak-May grid."
seoTitle: "Iterated prisoner's dilemma simulator: tit for tat"
status: live
ads: false
order: 4357
icon: sliders
works: offline
updated: 2026-12-08
related: [replicator-dynamics, nim-games, stable-matching, fair-division, genetic-algorithms]
sources:
  - "R. Axelrod, Effective choice in the prisoner's dilemma, Journal of Conflict Resolution 24 (1980), 3-25, and More effective choice in the prisoner's dilemma, same journal, 379-403: the computer tournaments and the payoffs 5, 3, 1, 0."
  - "R. Axelrod and W. D. Hamilton, The evolution of cooperation, Science 211 (1981), 1390-1396: the shadow of the future and the invasion of defectors."
  - "M. A. Nowak and K. Sigmund, Tit for tat in heterogeneous populations, Nature 355 (1992), 250-253 (generous tit for tat), and A strategy of win-stay, lose-shift that outperforms tit-for-tat in the prisoner's dilemma game, Nature 364 (1993), 56-58 (Pavlov)."
  - "M. A. Nowak and R. M. May, Evolutionary games and spatial chaos, Nature 359 (1992), 826-829: the grid game with T = b, R = 1, P = S = 0."
  - "W. H. Press and F. J. Dyson, Iterated prisoner's dilemma contains strategies that dominate any evolutionary opponent, Proceedings of the National Academy of Sciences 109 (2012), 10409-10413: zero-determinant and extortion strategies."
  - "R. D. Luce and H. Raiffa, Games and Decisions (Wiley, 1957): the unravelling of the finitely repeated dilemma by backward induction. Exact results for memory-one strategies, the critical continuation chance and the extortion strategy are checked in the tool's tests. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set payoffs" }
  - { icon: play, label: "Play" }
  - { icon: curve, label: "Rank" }
  - { icon: eye, label: "Compare" }
---

## What it does

In the prisoner's dilemma each of two players chooses to cooperate or defect. Whatever the other does, defecting pays more, yet two cooperators each do better than two defectors. Played once, defection wins. Played again and again, with the same partner, cooperation can pay, and the question becomes what rule to follow. In 1980 Robert Axelrod invited experts to submit programs for a round-robin tournament. The winner, the shortest of all, was tit for tat: cooperate first, then copy what the other did last time.

This tool plays that game and its variations: single matches shown round by round, a tournament with a ranked table and a heatmap of who scores what against whom, mistakes (noise), strategies that evolve, the effect of a game that may end at any moment, a game with a known last round, and a grid version in which neighbours copy each other. For the dynamics of populations see [[replicator-dynamics]], for other games with clear best moves see [[nim-games]], and for fair splits [[fair-division]].

## How to use it

1. Pick an example, or a tab: **Match** (two strategies, round by round), **Tournament** (a round robin of the strategies you tick), **Evolve** (shares grow with success), **Future** (the chance there is another round), **Last round** (a known end) and **Grid** (the spatial game).
2. Set the payoffs, the number of rounds and the chance of mistakes in the box at the top. They apply to every tab.
3. Download a PNG of the chart or a CSV of the numbers.

## What each setting does

- **T, R, P, S**: Temptation (you defect, they cooperate), Reward (both cooperate), Punishment (both defect), Sucker (you cooperate, they defect). A dilemma needs T > R > P > S and 2R > T + S. The classic values are 5, 3, 1, 0.
- **Rounds**: how many rounds a match lasts.
- **Mistakes**: the chance that a chosen move is flipped, so a player who meant to cooperate defects, or the other way round.
- **Chance the game goes on**: if above 0, each round is followed by another with this chance, so the length is random and averages 1 / (1 - w).
- **Strategies**: always cooperate, always defect, tit for tat, tit for two tats (forgive one defection), grim trigger (never forgive), Pavlov (stay if it went well, switch if not), generous tit for tat (forgives defection one time in three at the classic payoffs), random, and your own memory-one strategy: the chance of cooperating after each of the four outcomes of the last round.

## Worked example

With payoffs 5, 3, 1, 0 and 50 rounds, tit for tat against always-defect scores 0 + 49 x 1 = 49 and always-defect scores 5 + 49 x 1 = 54: tit for tat loses the match, but by only one round of temptation. Two tit-for-tat players score 3 x 50 = 150 each. If the game continues after each round with chance w, cooperating with tit for tat is better than defecting against it when w is at least (T - R) / (T - P) = (5 - 3) / (5 - 1) = 1/2; at w = 0.7 two cooperators earn 3 / 0.3 = 10 in total on average, while the defector earns 5 + 0.7 / 0.3 x 1 = 7.33. With a known last round of 5, cooperating to the end earns 15 each, yet the only stable pair of plans is to defect from round 1 (5 each).

## When it breaks

- **Mistakes and echoes.** Two tit-for-tat players who each make a rare mistake fall into endless retaliation; their long-run score drops from 3 to 2.25 per round (the average of 3, 0, 5 and 1). Generous tit for tat and Pavlov recover.
- **A known last round.** Defecting in the last round is best whatever happens, so the round before it is effectively the last, and so on: backward induction makes defection the only equilibrium. A random or unknown end removes this argument.
- **No best strategy.** Which strategy wins depends on who else enters; a field full of soft targets favours the exploiters until they run out of victims.
- **Extortion.** Press and Dyson's zero-determinant strategies can force a fixed ratio of scores against any single opponent. They are shown through the typed strategy; against opponents who change their rules they do not do well.
- **Grid game.** At b = T / R between 1.8 and 2 with P = S = 0 patterns never settle; far above 2, defection takes over. It is a model, not a prediction about people.

## FAQs

**Why is tit for tat so good?** It is nice (never defects first), provokable, forgiving and clear, but it only wins against fields where cooperators meet each other often. It never beats a partner in a match, it just never loses by much.

**What does "Pavlov" mean here?** If the last round went well (both cooperated, or it defected against a cooperator) it repeats its move, otherwise it switches.

**Does anything leave my device?** No. All matches run in your browser.
