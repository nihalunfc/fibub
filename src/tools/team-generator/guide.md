---
name: Team generator
num: 3739
shelf: everyday
code: T1539
section: random-games
title: "Team generator: split names into random or balanced teams"
summary: "Paste a list of names and split them into a number of teams or teams of a set size, fully random or balanced by a 1 to 5 skill score, with pairs you can keep apart. Copy or print the teams."
status: live
ads: false
order: 3739
icon: sliders
works: offline
updated: 2026-12-08
related: [group-maker, spin-the-wheel, random-number-generator, tournament-bracket-maker, league-table]
sources:
  - "Random choices use the browser's crypto.getRandomValues (Web Crypto API, MDN, checked 2026-12-08) with rejection sampling, so every arrangement is equally likely. Balancing is fibub's own method: people are placed strongest first, each on the team with the lowest average skill so far."
flow:
  - { icon: pencil, label: "Add names" }
  - { icon: sliders, label: "Choose split" }
  - { icon: play, label: "Shuffle" }
  - { icon: copy, label: "Copy, print" }
---

## What it does

Paste your names, say how many teams you want (or how many people per team), and the tool deals them out. You can leave it fully random, or give each person a skill from 1 to 5 so the teams come out about equal. You can also list pairs who should be on different teams, such as two friends who always win together, or a coach's child.

Team sizes never differ by more than one person. For a quick split into classroom groups or to pick one name at a time, [[group-maker]] is simpler; to run a tournament between the teams afterwards, use [[tournament-bracket-maker]] or [[league-table]].

## How to use it

1. Type or paste names, one per line. A single line with commas also works.
2. For balanced teams, add a colon and a skill after a name: `Ann: 5`, `Ben: 2`. A name with no number counts as 3.
3. Choose "this many teams" or "teams of this size", and the number.
4. Choose Balanced by skill or Fully random.
5. Under Keep apart, write one group per line, like `Ann + Fay`.
6. Press Shuffle again as often as you like, then Copy or Print.

## What each setting does

- **This many teams / teams of this size**: with 10 people and "teams of 4" you get three teams of 4, 3 and 3, so no one is left alone.
- **Balanced by skill**: players are placed from strongest to weakest, each onto the team with the lowest average so far. Ties are shuffled, so you still get a different split each time.
- **Fully random**: skill numbers are ignored and every possible split is equally likely.
- **Keep apart**: people on the same line never share a team. If that is impossible (three people kept apart but only two teams) the tool says so.

## Worked example

Eight players: Ann 5, Ben 4, Cy 3, Dee 2, Eve 1, Fay 5, Gus 4, Hal 2. Their skills add up to 26, so two balanced teams of four should each total 13. Add the pair `Ann + Fay` and the two 5s always land on different teams. Every shuffle gives totals of 13 and 13 in this example.

## FAQs

**Is it really random?** Yes. It uses your browser's secure random generator, not a simple pseudo-random formula, and avoids the small bias that comes from the usual shortcut.

**Can I have two people with the same name?** Yes, they are treated as two people. In keep-apart lines, a name applies to everyone with that name.

**Are my names saved?** No. They stay on the page and disappear when you close it.

**Why do teams of 3 and 4 appear?** Names rarely divide exactly. Spreading the extra people keeps the teams as fair as possible.
