---
name: Random team generator
num: 3723
shelf: everyday
code: T1593
section: random-games
title: "Random team generator: split names into fair random teams"
summary: "Paste a list of names and split them into random, balanced teams. Add skill scores, keep friends or rivals apart, then copy or print the teams."
status: live
ads: false
order: 3723
icon: flag
works: offline
updated: 2026-12-08
related: [spin-the-wheel, secret-santa, tournament-bracket-maker]
sources:
  - "Randomness comes from the browser's crypto.getRandomValues, the same source used for secure random numbers. Checked 2026-12-07."
flow:
  - { icon: file, label: "Paste names" }
  - { icon: sliders, label: "Pick teams" }
  - { icon: target, label: "Make teams" }
  - { icon: copy, label: "Copy" }
---

## What it does

The random team generator splits a list of names into teams. You choose how many teams you want, or how many players should be in each. Team sizes never differ by more than one person. Press Reshuffle for a fresh draw as often as you like.

You can add a skill number after a name, such as "Asha, 4", so the strongest players are spread across teams. You can also list people to keep apart. Everything runs in your browser and the names are never sent anywhere. For a lucky draw one at a time, try [[spin-the-wheel]], for gift swaps use [[secret-santa]], and once the teams are ready, [[tournament-bracket-maker]] can set up the matches.

## How to use it

1. Type or paste names, one per line. Add ", 4" after a name to give a skill score (optional).
2. Choose "Number of teams" or "Players per team" and the number.
3. Pick plain names (Team 1, Team 2) or fun names.
4. Optionally list people to keep apart, one group per line, such as "Asha, Ben".
5. Press Make teams. Press Reshuffle for another draw.
6. Use Copy as text or Print.

## What each setting does

- **Skill number**: each next player goes to the team with the lowest skill total so far, strongest players first. Teams end up with similar totals. With no numbers, teams are fully random.
- **Number of teams**: you get exactly this many teams (never more than there are people).
- **Players per team**: the tool makes as many teams as needed. With 10 people and 4 per team you get 3 teams of 4, 3 and 3, so nobody is left alone.
- **Keep apart**: people on the same line are put in different teams. If there are too few teams to do that, the tool tells you.
- **Fun names**: random names such as Red Rockets and Blue Jays.

## Worked example

Four players: Asha 4, Ben 3, Chen 2, Dev 1, split into 2 teams. The strongest go first: Asha starts one team (4), Ben starts the other (3), Chen joins the lower team (3 + 2 = 5), and Dev joins the other (4 + 1 = 5). Both teams total 5, whichever way the shuffle falls.

## FAQs

**Is it really random?** Yes. It uses your browser's secure random number source, and ties are broken at random each time.

**What if the teams do not divide evenly?** Some teams get one extra player. Which teams get the extra person is chosen at random.

**Are my names saved?** No. Nothing is stored or uploaded. Close the page and they are gone.

**Why did it say it could not keep two people apart?** That happens when there are too few teams for all the rules, for example one team only. Add more teams or remove a rule.

**Can I print the teams?** Yes. Press Print and only the teams are printed.
