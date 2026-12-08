---
name: Collatz dynamics
num: 3623
shelf: science
code: T1399
section: pure-mathematics
title: "Collatz dynamics: 3x+1 orbits of any size, stopping times, the reverse tree, variants and the smooth extension (free)"
summary: "Follow the 3x+1 rule for any whole number, even one with hundreds of digits; plot steps and peaks for every start up to a million, grow the tree of reverse paths, hunt for loops in rules like 5x+1 and 3x-1, and see the smooth complex extension."
seoTitle: "Collatz conjecture calculator and visualiser"
seoDescription: "Free Collatz tool: orbits of any size with big integers, steps and peaks up to 1,000,000, reverse tree, 5x+1 and 3x-1 loops, and the smooth complex extension."
status: live
ads: false
order: 3623
icon: sigma
works: offline
updated: 2026-12-07
related: [number-patterns, sequence-explorer, recurrence-explorer, chaos-explorer, number-theory-toolkit, fractal-explorer]
sources:
  - "Step counts and peaks: OEIS A006577 (steps to reach 1), A006877 (record-setting starts: 27, 97, 871, 6171, 77031, 837799) and A005186 (how many numbers need exactly k steps). 989345275647 needs 1348 steps (Wikipedia, Collatz conjecture)."
  - "Loops of 5x+1 (through 1, 13 and 17) and 3x-1 (through 1, 5 and 17): Lagarias, The 3x+1 problem and its generalizations, American Mathematical Monthly 92 (1985); Wikipedia, Collatz conjecture, generalizations."
  - "Smooth extension f(z) = (2 + 7z - (2 + 5z) cos(pi z)) / 4: Letherman, Schleicher and Wood, The (3n+1)-problem and holomorphic dynamics, Experimental Mathematics 8 (1999)."
  - "The conjecture has been checked by computer for every start up to 2^68 (Barina, 2020), which is not a proof. Everything on the page is computed in your browser with exact big integers."
flow:
  - { icon: pencil, label: "Type n" }
  - { icon: curve, label: "Follow orbit" }
  - { icon: sliders, label: "Change rule" }
  - { icon: check, label: "Spot loops" }
---

## What it does

The Collatz rule is the simplest problem nobody can solve. Take a whole number. If it is even, halve it. If it is odd, triple it and add 1. Repeat. Start at 27 and you climb to 9232 before crashing down to 1 after 111 steps. Every start anyone has tried ends at 1, and nobody has proved that all of them do. This tool lets you explore that rule and its relatives in depth.

Type any whole number (even one with hundreds of digits, since everything is exact big-integer arithmetic) and see the whole orbit, its peak and its length. Switch to **1 to N** for the picture of every start up to a million, **Tree** for the numbers that reach 1, **Cycles** for loops under other rules such as 5n+1 and 3n−1, and **Smooth** for the formula that turns the rule into a function of every real and complex number. For the first look see [[number-patterns]]; for similar sequence rules try [[recurrence-explorer]] and [[sequence-explorer]].

## How to use it

1. Pick an example or type a start n. The facts line gives the number of steps, the peak and how it ends.
2. **a** and **b** change the rule to "halve if even, otherwise a×n + b". The classic problem is a = 3, b = 1.
3. **Orbit** plots the height of each step on a log scale; tap to read a step.
4. **1 to N** plots steps and peaks for every start from 1 to N. Tap to read a start. Other rules check the first 3000 starts and mark in red those that never loop.
5. **Tree** runs the rule backwards from 1: slide to add rows.
6. **Cycles** lists every loop found for starts 1 to a limit you choose.
7. **Smooth** shows the real curve and a complex escape picture; tap to launch an orbit.

## What each setting does

- **Start n**: any whole number from 1 up to 300 digits.
- **a and b**: the odd-step rule a×n + b. Positive a up to 999, b from −999 to 999.
- **N**: how many starts the scatter plots cover (1,000 to 1,000,000 for the classic rule).
- **Reverse steps**: how many rows of the tree to grow.
- **Search limit**: how many starts the cycle finder tries.

## Worked example

Start at 27. The orbit has 111 steps: 70 halvings and 41 odd steps. Its peak is 9232, which is 342 times the start. The first step that falls below 27 is step 96 (the "stopping time"). Among all starts below 10,000 the longest orbit begins at 6171 (261 steps). Now change the rule to 5n+1 and start at 13: instead of reaching 1 the orbit enters a loop of length 10 (13, 66, 33, 166, ...) and stays there. With 3n−1 there are three loops, through 1 (length 2), 5 (length 5) and 17 (length 18).

## FAQs

**Why can't a computer just prove it?** A computer can only check starts one by one, and the conjecture is about all of them. Checking every start to 2^68 shows no counterexample, but a very large start might still escape or loop.

**Why does 5n+1 look different?** An odd step multiplies by 5 but each halving divides only by 2, so orbits tend to grow. A few starts loop, most seem to grow forever, and nobody can prove it for any single start. For 3n+1 the growth balances out on average, which is why the problem is delicate.

**What is the smooth extension for?** It turns the rule into a function that can be iterated on the complex plane, where tools from dynamics (Julia sets, escape pictures) apply.

**What can it not do?** It cannot prove anything: an orbit that grows for 6000 steps is not shown to grow forever, and the tool says so.
