---
name: Rounding calculator
num: 4172
shelf: everyday
code: T1872
section: maths-calcs
status: live
ads: false
order: 4172
works: offline
updated: 2026-12-08
related: [sig-fig-checker, fraction-calculator, scientific-calculator, percentage-calculator]
title: "Rounding calculator: nearest 10, decimal places and significant figures"
summary: "Round any number to the nearest 10, 100 or 0.1, to decimal places or to significant figures, with the working and seven rounding rules compared side by side."
seoTitle: "Rounding calculator: places, decimals, sig figs"
icon: ruler
sources:
  - "Standard rounding rules: half up, half down, half to even (IEEE 754 round-half-even, also called banker's rounding), ceiling, floor and truncation. Exact decimal arithmetic, no outside rates; checked against hand examples 2026-12-08."
flow:
  - { icon: pencil, label: "Number" }
  - { icon: ruler, label: "Pick place" }
  - { icon: check, label: "Steps" }
  - { icon: table, label: "Compare" }
---

## What it does

Type a number, choose where to round it (the nearest 1000, 100, 10, whole number, 0.1, 0.01 or 0.001, or a set number of decimal places or significant figures) and the rounded answer appears at once, with the working written out. A table underneath shows the same number rounded seven ways so you can see exactly where the rules differ.

The rounding is done with exact decimal digits, not floating-point numbers, so 2.675 to 2 decimal places gives 2.68 as a person would write it, not the 2.67 that many programs print. To count significant figures in a measurement first, try the [[sig-fig-checker]]; for sums with fractions use the [[fraction-calculator]], and for percent answers the [[percentage-calculator]].

## How to use it

1. Type the number. Spaces and thousands commas are ignored.
2. Under "Round to", choose a place, or decimal places or significant figures, then type how many.
3. Pick a rule. Half up is the school rule and is already selected.
4. Read the answer and open the working. Press Copy result to take it with you.

## What each setting does

- **Half up (school rule)**: a tie goes away from zero, so 2.5 becomes 3 and -2.5 becomes -3.
- **Half down**: a tie goes toward zero.
- **Half to even (banker's)**: a tie goes to the even neighbour, so 2.5 becomes 2 and 3.5 becomes 4. This removes a small upward bias when you round many numbers.
- **Always up / always down**: toward the bigger or smaller number (ceiling and floor), which is how negatives can surprise you.
- **Cut off**: drops the extra digits, toward zero.
- **Away from zero**: always to the farther number.
- **Significant figures**: count from the first non-zero digit, so 0.0045678 to 2 figures is 0.0046.

## Worked example

Round 2.675 to 2 decimal places. The cut-off digit is 5 with nothing after it, an exact tie. Half up gives 2.68, and half to even also gives 2.68 because 7 is odd, so it moves to 8. But 2.665 under half to even gives 2.66, because 6 is already even. Rounding 1250 to the nearest 100 gives 1300 (half up) or 1200 (half to even). To 2 significant figures, 0.0045678 becomes 0.0046 and 9.96 becomes 10.

## FAQs

**Why do some programs give 2.67 for 2.675?** They store 2.675 as a binary number slightly below it. This page keeps the digits you typed, so it rounds what you see.

**Which rule should I use?** Half up for school and everyday work. Half to even for accounting or science when you round long lists. Check the rule your teacher, bank or tax form asks for.

**Does rounding negative numbers work the same?** Half up rounds away from zero, so -2.5 becomes -3. "Always up" rounds toward the bigger number, so -2.9 becomes -2.

**Why did 9.96 to 2 significant figures become 10?** Rounding carried over to a new digit. The answer keeps two significant figures: 1 and 0.

**Is anything uploaded?** No. It all runs in your browser, offline once loaded.
