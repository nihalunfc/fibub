---
name: Coin flip
num: 3720
shelf: everyday
code: T1590
section: random-games
title: "Flip a coin: heads or tails online"
summary: "Flip one coin or up to 1000 at once and see heads or tails with a spinning coin, a running tally, the longest streak and the last 50 results."
status: live
ads: false
order: 3720
icon: coin
works: offline
updated: 2026-12-08
related: [dice-roller, random-number-generator, spin-the-wheel]
sources:
  - "Randomness: the Web Crypto API method crypto.getRandomValues (MDN Web Docs and the W3C Web Cryptography specification, checked 2026-12-08)."
  - "Coin-toss odds: a fair coin gives heads with probability 1/2 on every flip, and flips do not affect each other (any introductory probability text, for example Khan Academy's probability unit, checked 2026-12-08). Drawings are fibub's own."
flow:
  - { icon: coin, label: "Pick" }
  - { icon: pointer, label: "Flip" }
  - { icon: chart, label: "Tally" }
---

## What it does

This coin flip gives you a fair heads or tails in one tap. A big coin spins in 3D and lands on the result. You can also flip many coins at once, up to 1000, to see how heads and tails split. A tally counts both sides, shows the percentages, tracks the longest streak of the same side and keeps the last 50 results in a row of small circles.

Each flip uses your browser's secure random numbers, so heads and tails each have a 50% chance, and nothing is saved or sent anywhere. If you need more than two outcomes, try [[dice-roller]], [[random-number-generator]] or [[spin-the-wheel]].

## How to use it

1. Leave "How many coins" at 1 for a single flip, or type a number up to 1000.
2. Press Flip, tap the coin, or press the space bar on a computer.
3. Read the result under the coin. With many coins you see the heads and tails split.
4. Watch the tally, the longest streak and the last 50 flips. Press Clear tally to start again.

## What each setting does

- **How many coins**: how many flips happen with each press. The big coin shows the last one.
- **Flip**: runs the flips and adds them to the tally.
- **Clear tally**: sets the counts, streak and history back to zero.
- **Longest streak**: the longest run of the same side in a row across everything since the last clear.
- **Reduced motion**: if your device is set to reduce motion, the coin changes sides without spinning.

## Worked example

Say you flip 1 coin six times and get heads, heads, heads, tails, tails, heads. The tally shows 4 heads and 2 tails, so heads are 66.7%. The longest streak is 3 heads. With only six flips the split can be far from 50-50. Flip 1000 coins and the share of heads usually lands close to 50%, typically between about 47% and 53%.

## FAQs

**Is this coin fair?** Yes. Each flip takes a random number from your browser's secure generator and calls it heads if it is below one half. Both sides have a 50% chance.

**Why do I sometimes get five heads in a row?** Streaks are normal in random flips. Any given run of five has a 1 in 32 chance, and over many flips long streaks are expected. A coin has no memory, so a streak does not make the other side "due".

**Can I use it to make a decision?** Yes, for light choices. Call heads or tails before you flip. For something with more than two options, use the wheel or dice linked above.

**Does it work offline?** Yes. Once the page has loaded, flipping needs no internet.

**Is the history saved?** No. It lives only on this page and disappears when you close or reload it.
