---
name: Spin the wheel
num: 3267
shelf: everyday
code: T1248
section: random-games
title: "Spin the wheel: a name picker wheel for class, team or choosing who goes first"
summary: "Type a list of names or choices, spin the wheel and get one at random. Remove the winner so nobody is picked twice, and keep a history of picks. Works offline and respects reduced motion."
status: live
ads: false
order: 3267
icon: target
works: offline
updated: 2026-12-05
related: [group-maker, classroom-timer, times-tables-practice, flashcards]
flow:
  - { icon: pencil, label: "Type names" }
  - { icon: target, label: "Spin" }
  - { icon: check, label: "See pick" }
  - { icon: scissors, label: "Remove it" }
---

## What it does

This is a plain name picker wheel. Type one name or choice per line, press Spin, and the wheel turns and slows down until it lands on one. Use it to choose who answers next in class, who goes first in a game, which task to do, or where to eat. Every slice has the same size, so every name has the same chance.

The pick is made by your browser's random number generator before the wheel starts to turn, and the wheel is then drawn to stop on that slice. If your device is set to reduce motion, the wheel does not spin and shows the pick straight away. It is a simple chooser for fair turns, not a game of chance, and nothing you type leaves your device. To make teams instead of one pick, use the [[group-maker]]; to time each turn, use the [[classroom-timer]].

## How to use it

1. Type or paste names, one per line. The wheel updates as you type.
2. Press Spin (or tap the wheel).
3. Read the pick under the wheel. It is also added to the history.
4. Tick "Remove the winner after each spin" if nobody should be picked twice. Press "Put everyone back" to start over.

## What each setting does

- **Remove the winner after each spin**: takes the picked name off the list, so a class can be called one by one until everyone has had a turn.
- **History**: the picks so far, newest first. Press Clear history to empty it.
- **Put everyone back**: brings back every name you removed.

## Worked example

Type five names: Asha, Ben, Chen, Dana, Eli. Each slice covers 360 / 5 = 72 degrees and each name has a 1 in 5 chance, or 20%. Spin once and say Chen wins. With "Remove the winner" ticked, four names are left, each with 90 degrees and a 25% chance. After four more spins everyone has had a turn and the wheel is empty.

## FAQs

**Is it really random?** The pick comes from the browser's cryptographic random generator, with no bias towards slices near the top. The spin animation only shows the result.

**Can I use the same name twice?** Yes. A name typed twice gets two slices and so twice the chance.

**Is there a limit?** The wheel draws up to 60 names clearly. More than that still works, but the labels get small.

**Does it work for decisions like yes or no?** Yes, type "Yes" and "No" on two lines.
