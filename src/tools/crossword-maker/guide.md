---
name: Crossword maker
num: 3596
shelf: everyday
code: T1496
section: classroom
title: "Crossword maker: build a printable crossword from your words and clues, free"
summary: "Type words with clues and get a compact crossword with numbered Across and Down clues. Print the blank puzzle or the answer key, or solve it on screen. Words that cannot cross are listed."
status: live
ads: false
order: 3596
icon: table
works: offline
updated: 2026-12-07
related: [word-search-maker, word-finder, quiz-maker]
sources:
  - "Layout is fibub's own: greedy placement where words cross on shared letters, trying many word orders and keeping the one that fits the most words in the smallest grid. Numbering follows the usual crossword rule: left to right, top to bottom (checked 2026-12-07)."
flow:
  - { icon: pencil, label: "Words, clues" }
  - { icon: table, label: "Layout" }
  - { icon: download, label: "Print" }
---

## What it does

Write a list of words with a clue for each and this tool lays them out as a crossword. Words cross where they share a letter, and the layout is kept compact. You get a numbered grid and clue lists for Across and Down, ready to print as a blank puzzle or as an answer key.

The tool tries many different word orders and keeps the arrangement that fits the most words in the smallest space. A word that shares no usable letter cannot cross anything, so it is listed as not fitting rather than dropped silently. You can also tick Solve on screen to fill the grid in the browser and see which letters are right. Everything stays on your device. For related puzzles see [[word-search-maker]], [[word-finder]] and [[quiz-maker]].

## How to use it

1. Type one word per line with its clue after a colon, like planet: World that orbits a star. A comma or dash also works.
2. The puzzle updates as you type. Change the layout number or press New layout to try another arrangement.
3. Read the list of words that did not fit and add a crossing word, or change the clue list.
4. Press Print puzzle for a blank crossword with clues, or Print answer key.
5. Tick Solve on screen to type your answers in the squares.

## What each setting does

- **Words and clues**: letters only; spaces, hyphens and accents are dropped from the answer. The clue is shown with the length in brackets.
- **Layout number**: the same words and number always give the same grid.
- **Solve on screen**: squares turn green for right letters and red for wrong ones.

## Worked example

Use the eight space words in the box: planet, moon, star, comet, orbit, solar, rocket and lunar. They share letters such as A, O, R and T, so they cross into one grid. A word that starts a run gets a number, counted left to right and top to bottom. If one square starts both an Across and a Down word, they share one number.

## FAQs

**Why is a word not placed?** It has no letter in common with the words already in the grid, or every crossing would touch another word. Add a related word or change the layout number.

**Can words touch side by side?** No. The tool avoids it, so every run of letters in the grid is exactly one of your words.

**Can I use phrases?** Use single words or a phrase without spaces, such as the answer ICECREAM.

**Does it work offline?** Yes, after the page has loaded.
