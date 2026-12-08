---
name: 100 prisoners
num: 4207
shelf: science
code: T1907
section: discrete-maths-and-graph-theory
title: "100 prisoners problem: simulate the loop strategy and random permutations (free)"
summary: "Play the 100 prisoners riddle: guessing wins with chance 1 in 10^30, following loops wins 31%. Draw the cycles of a shuffle, simulate thousands of rooms and see fixed points, loop counts and the Josephus problem."
seoTitle: "100 prisoners problem simulator, loop strategy"
status: live
ads: false
order: 4207
icon: sliders
works: offline
updated: 2026-12-08
related: [combinatorics-calculator, catalan-objects, burnside-counting, probability-paradoxes, random-graphs, agent-based-models, number-patterns]
sources:
  - "Gal and Miltersen, 'The cell probe complexity of succinct data structures', Theoretical Computer Science 379 (2007), for the puzzle and its loop strategy."
  - "Philippe Flajolet and Robert Sedgewick, Analytic Combinatorics (2009), for cycle statistics of random permutations; Golomb 1964 and Dickman 1930 for the constant 0.6243299885."
  - "Josephus problem closed form for k = 2: Graham, Knuth and Patashnik, Concrete Mathematics, section 1.3."
flow:
  - { icon: sliders, label: "Set n and k" }
  - { icon: curve, label: "See loops" }
  - { icon: check, label: "Run rooms" }
---

## What it does

A warden puts the numbers 1 to 100 into 100 closed boxes in random order. Each of 100 prisoners may open at most 50 boxes, one prisoner at a time, and must find their own number. If even one fails, everyone loses. Guessing at random gives every prisoner a one in two chance, so the whole group wins with chance (1/2)^100, about 8 in 10^31. Yet there is a plan that frees everyone with chance 31.18%.

The plan: prisoner *p* opens box *p* first. If it holds number *q*, open box *q* next, and so on. Following the numbers like this always walks round a loop of the shuffle, and the prisoner's own number is in the box just before theirs on that loop. So everyone succeeds exactly when no loop is longer than 50. This tool draws the loops of a shuffle, simulates thousands of rooms and checks the maths. See also [[combinatorics-calculator]], [[probability-paradoxes]] and [[random-graphs]].

## How to use it

1. Pick an example or type the number of prisoners n and the number of boxes k each may open.
2. **One room** draws the shuffle as loops on a circle. Type a prisoner number to follow their search in black. Loops that are too long are red. Press New room for another shuffle.
3. **Many rooms** runs thousands of rooms and compares the share of wins with the exact chance. The bars show how often each longest-loop length turned up; the line is the exact answer.
4. **Permutation facts** compares simulated and exact values for fixed points, loop counts and the longest loop.
5. **Josephus and hats** are two relatives: a circle where every k-th person is removed, and a hat puzzle solved by parity.

## What each setting does

- **Prisoners n**: how many boxes and prisoners (2 to 1000).
- **Boxes each may open**: k. The classic is half of n.
- **Room**: a random shuffle, a warden who knows your plan and builds a loop of k + 1 boxes, a warden who builds one loop through all boxes, or no shuffle at all.
- **Seed**: makes a run repeatable.

## Worked example

With n = 100 and k = 50 the chance everyone wins is 1 − (1/51 + 1/52 + … + 1/100) = 1 − H(100) + H(50) = 0.3118. The exact value is worked out by a recurrence on the longest loop, and it matches 10,000 simulated rooms within about one percentage point. As n grows the chance does not shrink to zero: it tends to 1 − ln 2 = 30.7%.

A shuffle of n things has on average H(n) = 1 + 1/2 + … + 1/n loops (5.187 for n = 100), about ln n + 0.5772. The chance that no number is in its own box tends to 1/e = 36.8%, and the number of fixed points is close to a Poisson distribution with mean 1. The longest loop is on average about 0.6243 n (the Golomb-Dickman constant).

## What it cannot do

The strategy needs the shuffle to be random. If the warden has read your plan, they just build one loop of 51 boxes and nobody can ever win; try the "Warden knows the strategy" example. No plan can beat 1 − ln 2 for large n with half the boxes, which is also known to be optimal for this game (Curtin and Warshauer, 2006).

## FAQs

**Why does one shared plan help when each prisoner still has a 50% chance?** Their successes are not independent. All 100 are decided by the one question "is there a loop longer than 50?", so the chances are tied together instead of multiplied.

**Do the prisoners need to talk?** Only before the game. They agree on the loop rule, then nothing is said.

**Is 31% the best possible?** For 100 prisoners and 50 boxes, yes: the loop strategy is optimal.

**What is the Josephus problem for?** It is the classic example of a loop of people with every k-th removed; for k = 2 the survivor is found by moving the leading binary digit of n to the end.
