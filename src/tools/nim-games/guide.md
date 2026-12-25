---
name: Nim games
num: 4107
shelf: science
code: T1807
section: discrete-maths-and-graph-theory
title: "Nim games: play Nim, find the winning move, Sprague-Grundy values (free)"
summary: "Play Nim against the computer with the nim-sum in binary and the winning move shown, then explore misère Nim, subtraction games, Kayles, sums of games and Wythoff's game."
seoTitle: "Nim game with winning strategy and Grundy values"
status: live
ads: false
order: 4107
icon: sliders
works: offline
updated: 2026-12-08
related: [catalan-objects, integer-partitions, number-patterns, recurrence-explorer, graph-colouring, combinatorics-calculator]
sources:
  - "Bouton, Nim, a game with a complete mathematical theory, Annals of Mathematics 3 (1901): the nim-sum strategy."
  - "Sprague (1935) and Grundy (1939) for Grundy values; Wythoff (1907) for the golden-ratio cold positions; Guy and Smith (1956) for the octal games Kayles and Dawson's Kayles; Berlekamp, Conway and Guy, Winning Ways. Values here are computed by the page and checked against the published sequences (OEIS A002186 and A002187). Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick game" }
  - { icon: play, label: "Play" }
  - { icon: check, label: "See strategy" }
  - { icon: curve, label: "Values" }
---

## What it does

Nim is the simplest game with a complete theory. Several heaps of stones; players take turns removing any number of stones from one heap; whoever takes the last stone wins. Charles Bouton solved it in 1901: write each heap size in binary and combine them with "exclusive or" (the nim-sum). If the nim-sum is zero the player to move is losing; otherwise there is always a move that makes it zero. This tool lets you play against a perfect computer or a friend with the binary table in view and the winning move highlighted, and then shows why the same idea solves a whole family of games.

The other modes cover **subtraction games** (take only the amounts in a set you type), **Kayles and Dawson's Kayles** (knocking down pins in a row), **Northcott's game**, **sums of games** (the Sprague–Grundy theorem turns every such game into a Nim heap), and **Wythoff's game** on a grid where the lost squares lie on golden-ratio lines. For counting the shapes involved see [[integer-partitions]] and [[catalan-objects]], and [[number-patterns]] for sequences with period.

## How to use it

1. Choose an example or a mode. In Play Nim, type the heap sizes (for example 3 4 5), choose computer or friend, and who goes first.
2. Tap a stone: it and every stone after it in that heap are taken. The highlighted stone shows the winning move while "Show the winning move" is ticked.
3. In the other modes type a set, a row length, a list of games or move the board slider, and read the table and the one-line verdict.
4. Download the table as CSV or copy the result.

## What each setting does

- **Misère**: taking the last stone loses. The strategy is the same until all heaps are 0 or 1.
- **Subtraction set**: the amounts allowed from one pile. Cells show the Grundy value; blue cells (value 0) are lost for the mover. A period is reported only when the pattern fills a quarter of the table.
- **Sums**: one game per line (`nim 5`, `kayles 7`, `dawson 6`, `northcott 6`, `sub(1,3,4) 12`). The xor of their Grundy values decides the winner.
- **Wythoff board**: tap a square to see if it is cold and the move to a cold square.

## Worked example

Heaps 3, 4, 5 in binary are 011, 100, 101; the nim-sum is 010 = 2. Take 2 from the heap of 3 (3 xor 2 = 1), leaving 1, 4, 5 with nim-sum 0. A sum of Nim 5, Kayles 7 and Dawson's Kayles 6 has values 5, 2 and 3, and 5 xor 2 xor 3 = 4, so the first player wins. In Wythoff's game the first cold squares are (0,0), (1,2), (3,5), (4,7), (6,10).

## Where it breaks

Misère play breaks the simple nim-sum rule only when every heap is 0 or 1: three single stones have nim-sum 1 (a win in normal play) but are a loss in misère play. Kayles looks patternless for 70 positions and only then settles into period 12, so a short table shows nothing. Both are examples in the list.

## FAQs

**Is the computer unbeatable?** From a winning position yes. From a losing one it takes a small bite and waits for a slip.

**What is a Grundy value?** The smallest whole number not among the values of the positions you can move to. A position of value 0 is lost for the player to move.

**Does every game work like Nim?** Every game where the last move wins and positions cannot repeat does, under the Sprague–Grundy theorem.

**Is anything sent anywhere?** No. Everything runs in your browser.
