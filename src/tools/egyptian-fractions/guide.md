---
name: Egyptian fractions
num: 4208
shelf: science
code: T1908
section: pure-mathematics
title: "Egyptian fractions: write any fraction as a sum of unit fractions (free)"
summary: "Write a fraction as a sum of different unit fractions with the greedy rule, odd greedy or an exact search for the fewest terms. Also splits of 1/n, the Erdős–Straus 4/n search, the Rhind 2/n table, harmonic numbers and the Stern-Brocot path."
seoTitle: "Egyptian fraction calculator: unit fraction sums"
status: live
ads: false
order: 4208
icon: sliders
works: offline
updated: 2026-12-08
related: [number-theory-toolkit, continued-fractions, series-lab, number-patterns, equation-atlas, big-number-calculator]
sources:
  - "Fibonacci, Liber Abaci (1202), for the greedy method, later shown to always finish by Sylvester (1880)."
  - "Mordell, Diophantine Equations (1969), for the residue classes of n mod 840 that simple identities for 4/n do not cover; the Erdős–Straus conjecture was posed in 1948."
  - "Curtiss (1922) for Sylvester's sequence as the closest sum below 1; Guy, Unsolved Problems in Number Theory, section D11, for odd greedy."
  - "The Rhind papyrus table is described in our own words; every line shown is re-added exactly by the tool."
flow:
  - { icon: sliders, label: "Pick a/b" }
  - { icon: curve, label: "Choose rule" }
  - { icon: check, label: "Check sum" }
---

## What it does

An Egyptian fraction writes a number as a sum of different unit fractions, fractions with 1 on top. The scribes of ancient Egypt wrote 2/3 as 1/2 + 1/6 and never as two thirds. Every positive fraction can be written this way, in many ways, and the questions around it range from easy to unsolved.

This tool expands any fraction a/b (up to 60 digits, using exact big-number arithmetic) with the greedy rule, with odd greedy, or by an exact search for the fewest terms; it lists every way with k terms, splits 1/n in two, searches the Erdős–Straus equation, shows the Rhind papyrus 2/n pattern, adds harmonic numbers and Sylvester's sequence, and walks the Stern-Brocot tree. Next steps: [[continued-fractions]], [[number-theory-toolkit]] and [[series-lab]].

## How to use it

1. Pick an example or type a and b in the Expand tab, then a method.
2. Read the terms, the digit count of the largest denominator and the exact check that they add back to a/b. The bars show the pieces filling the target and how many digits each denominator has.
3. Other tabs: **Splits** (1/n as two unit fractions), **4/n** (Erdős–Straus), **2/n table**, **Harmonic** (with Sylvester's sequence) and **Stern-Brocot**.

## What each setting does

- **Greedy**: take the biggest unit fraction that fits, repeat on the remainder. Always finishes, but denominators can explode.
- **Odd greedy**: the same with odd denominators only (b must be odd). Nobody knows whether it always finishes.
- **Fewest terms**: searches for the smallest number of terms (up to 6), then the answer with the smallest largest denominator. The search has a work limit and says so when it is reached.
- **All ways with k terms**: lists every sum of k different unit fractions.

## Worked example

Greedy on 4/13: the biggest unit fraction below 4/13 is 1/4, leaving 3/52; then 1/18, leaving 1/468. So 4/13 = 1/4 + 1/18 + 1/468. On 4/17 greedy needs four terms with a last denominator of 3039345, but 1/6 + 1/17 + 1/102 uses three. On 5/121 greedy gives five terms and the last denominator has 25 digits, while 1/33 + 1/121 + 1/363 does it in three small ones. On 31/311 greedy takes ten terms and the last denominator has 537 digits. 1 itself can be written as four different unit fractions in exactly six ways.

## What it cannot do

Fractions of 1 or more are only explained, not expanded. The fewest-terms search stops at 6 terms and has a node limit. The 4/n search covers n up to 5000; the conjecture has been checked by others far beyond that but is unproved.

## FAQs

**Why unit fractions?** Ancient Egyptian arithmetic used them (apart from 2/3), as the Rhind papyrus shows.

**Is the expansion unique?** No. Every fraction has infinitely many.

**What is the Erdős–Straus conjecture?** That 4/n = 1/x + 1/y + 1/z has a solution for every n ≥ 2.

**What is the Stern-Brocot path?** The turns L and R that lead to a/b in a tree holding every fraction once; the run lengths are the continued fraction.
