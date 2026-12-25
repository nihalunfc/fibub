---
name: Dice roller
num: 3275
shelf: everyday
code: T1256
section: random-games
title: "Dice roller: roll d4, d6, d8, d10, d12, d20 and d100, or type 2d6+3"
summary: "Roll 1 to 10 dice of any common size, add a modifier or type dice notation like 2d6+3, see each face and the total, keep a history, or flip coins. For board games and lessons."
status: live
ads: false
order: 3275
icon: target
works: offline
updated: 2026-12-05
related: [random-number-generator, group-maker, classroom-timer, bowling-score, darts-scorer]
sources:
  - "Each face is chosen with the browser's secure random generator, so every face is equally likely. Dice notation (NdS+M) is the standard way tabletop games write rolls."
flow:
  - { icon: target, label: "Pick dice" }
  - { icon: play, label: "Roll" }
  - { icon: table, label: "Total" }
  - { icon: copy, label: "Copy" }
---

## What it does

Roll up to ten dice at once, pick the kind of die (d4, d6, d8, d10, d12, d20 or d100), add or take off a fixed number, and see every face plus the total. You can also type dice notation: **2d6+3** means roll two six-sided dice and add 3. Parts can be combined, such as 1d20-1d4+2. A history list keeps your recent rolls, and a coin tab flips up to ten coins.

It is made for board games, role-playing tables, classroom probability lessons and settling who goes first, where you have lost the dice or need an unusual one. Every face has the same chance because the numbers come from your browser's secure random generator. For a plain random number in a range use the [[random-number-generator]], to split a class into teams the [[group-maker]], and to time a turn the [[classroom-timer]].

## How to use it

1. Choose a die, such as d6.
2. Set how many dice (1 to 10) and a number to add or subtract.
3. Press **Roll**. The big number is the total; the boxes are the individual faces.
4. Or type notation in the box, like 2d8+1d4, and press Roll.
5. Open the history to see earlier rolls, and use **Copy result** to paste a roll into a chat.

## What each setting does

- **Die buttons**: change the number of sides and fill in the notation for you.
- **Add or take off**: a fixed modifier added to the total.
- **Dice notation**: NdS means N dice with S sides; a plus or minus joins parts. Up to 10 dice in a part and 20 in all.
- **Coin flip**: heads or tails for 1 to 10 coins, with a count of each.
- **Clear history**: empties the list. Nothing is stored after you close the page.

## Worked example

Roll 2d6+3. The two dice give 2 to 12, so the total runs from 5 to 15. The average of two dice is 7, so the average total is 10. The most likely sum of two dice is 7, which can be made 6 ways out of 36 combinations, a chance of about 16.7 percent. In a class you can roll it 100 times and compare the counts to this number.

## FAQs

**Is it fair?** Yes. Each roll is a fresh secure random choice, with no pattern or memory.

**Why a d100?** A d100 gives 1 to 100 for percentages, as some games use.

**Can I roll a d3 or d7?** Notation accepts any die from 2 to 100 sides, such as 1d7.

**Is this for gambling?** No, it is for games and lessons only. It keeps no money or odds features.
