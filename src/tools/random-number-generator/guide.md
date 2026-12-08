---
name: Random number generator
num: 3274
shelf: everyday
code: T1255
section: random-games
title: "Random number generator: whole or decimal numbers, no repeats, or pick from a list"
summary: "Pick random whole or decimal numbers in any range, with or without repeats, sorted if you like, with the sum shown. Or pick and shuffle names from your own list. Copy or download as CSV."
status: live
ads: false
order: 3274
icon: sliders
works: offline
updated: 2026-12-05
related: [group-maker, classroom-timer, number-base-converter, dice-roller, golf-handicap, pseudorandom-numbers]
sources:
  - "Numbers come from the browser's secure random generator (crypto.getRandomValues). Rejection sampling removes the slight bias that simple remainders cause, so every value is equally likely."
flow:
  - { icon: sliders, label: "Set range" }
  - { icon: play, label: "Pick" }
  - { icon: table, label: "Review" }
  - { icon: copy, label: "Copy" }
---

## What it does

This tool picks numbers at random. Give it the lowest and highest number, how many you want, and whether repeats are allowed, and it shows the picks with their sum, smallest, largest and average. Use decimal places for numbers such as 0.25 or 3.14. A second tab picks or shuffles items from a list you type, one per line, which is handy for choosing who goes first, who reads next or which prize number wins.

The randomness comes from the secure generator built into your browser, the same one used to make passwords, and the code removes bias so that every value in the range has exactly the same chance. Everything runs on your device. For random teams use the [[group-maker]], for rolling dice for a game the [[dice-roller]], and to see a number in another base the [[number-base-converter]].

## How to use it

1. On the **Numbers** tab, type the lowest and highest values.
2. Choose how many numbers you want, and how many decimal places (0 for whole numbers).
3. Tick **No repeats** if each value may appear only once, and **Sort** to list them smallest first.
4. The result updates as you type. Press **Pick again** for a new set.
5. Use **Copy result** or **Download CSV** to keep the picks.

For names, open **From my list**, type one item per line, then set how many to pick or tick **Shuffle the whole list**.

## What each setting does

- **No repeats**: once a value is picked it is taken out, like drawing slips from a hat. You cannot ask for more numbers than the range holds.
- **Decimal places**: the numbers are spread evenly over steps of that size, for example 0.01.
- **Sort smallest first**: orders the answer. The draw itself is unchanged.
- **Shuffle the whole list**: returns every item in a new random order.

## Worked example

A teacher wants 3 students out of 30, each at most once. Set lowest 1, highest 30, how many 3, tick No repeats and Sort. You might see 4, 17, 25 (yours will differ). Each student has a 3 in 30 chance, which is 10 percent. For a check, 10 numbers from 1 to 10 with no repeats and sorted always give 1 to 10 with a sum of 55.

## FAQs

**Is it truly random?** It uses your browser's cryptographic generator, which is far better than the simple one in many tools. It is fine for games, classrooms and sampling. For anything legal, ask the rules of that process.

**Why does it say too few values?** With no repeats you cannot pick 11 numbers from 1 to 10. Widen the range or ask for fewer.

**Can it do negative numbers?** Yes, from -1,000,000,000 to 1,000,000,000.

**Is anything saved?** No. The picks are only on this page.
