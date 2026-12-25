---
name: Branching processes
num: 3976
shelf: science
code: T1676
section: applied-mathematics
title: "Branching processes: Galton-Watson trees, extinction probability and survival curves (free)"
summary: "Grow random family trees from an offspring law (Poisson, geometric, binomial or your own), find the extinction probability as the smallest fixed point of the generating function, and compare survival curves from theory and simulation."
seoTitle: "Branching process simulator and extinction probability"
status: live
ads: false
order: 3976
icon: curve
works: offline
updated: 2026-12-08
related: [distribution-explorer, sde-simulator, random-polynomials, series-lab, equation-atlas, recurrence-explorer, sandpile-model]
sources:
  - "Galton and Watson (1875), On the probability of the extinction of families; Kolmogorov (1938) for the critical decay P(Z_n > 0) ~ 2/(sigma^2 n); Yaglom (1947) for the conditional limit of a subcritical process. Textbook: Athreya and Ney, Branching Processes (1972), chapter 1."
  - "Closed forms used in the checks: Poisson(2) extinction 0.2031878700 (q = -W(-2e^-2)/2), Binomial(3, 1/2) extinction sqrt(5) - 2, geometric offspring (linear fractional) P(Z_n > 0) = m^n (m - 1)/(m^(n+1) - 1), and 1/(n + 1) at m = 1. Checked in tests/eqviz2/branching-processes.mjs."
flow:
  - { icon: sliders, label: "Pick a law" }
  - { icon: curve, label: "Grow trees" }
  - { icon: target, label: "Find q" }
  - { icon: chart, label: "Compare" }
---

## What it does

A **branching process** is the simplest model of a population that can die out. Start with one individual. Each individual, independently, has a random number of children from the same **offspring law**, then is gone. The children do the same, and so on. Francis Galton asked in 1873 whether surnames of Victorian families would die out; Henry Watson solved it with a **generating function**. The same mathematics now describes chain reactions, epidemics at the start of an outbreak, the spread of a mutation, and queues.

This tool lets you pick the offspring law (Poisson, geometric, binomial or probabilities you type), draws one random family tree, and then shows the whole answer: the **extinction probability q** as the smallest solution of s = G(s), a staircase (cobweb) that climbs to it, the size of each generation, and the chance the family is still alive after n generations, from theory and from thousands of simulated trees. Everything runs in your browser. Next, see the same randomness in continuous time with [[sde-simulator]], or the generating-function idea in [[series-lab]] and [[distribution-explorer]].

## How to use it

1. Choose an example or an **offspring law** and set its numbers. The answer box updates as you type.
2. Read the **mean m**: below 1 the family always dies out, above 1 it can survive, exactly 1 is the knife edge.
3. Press **New random tree** to draw another family. Hollow dots are individuals with no children.
4. Drag **Steps** in the cobweb picture (or press Play) to watch the chance of extinction climb to q.
5. In the survival picture, change the number of simulated trees and generations, switch to a log scale, and compare the line (theory) with the dots (simulation).
6. Use **Copy result** for the numbers, or download an image, PDF or Word report, or a CSV of the survival curve.

## What each setting does

- **Poisson (mean m)**: the number of children is Poisson distributed, like random arrivals. Its variance equals its mean.
- **Geometric (mean m)**: many families have no children, a few have a lot. The extinction probability has a neat closed form here.
- **Binomial (n, p)**: each of n possible children is born with probability p.
- **Custom**: type the probabilities of 0, 1, 2, ... children. They must add to 1; the button makes them.
- **Generations** (tree): how many generations to draw. The picture stops early when a generation has more than 150 individuals.
- **Simulated trees**: more trees give smoother dots. Trees that reach 300 individuals are counted as surviving for good, which is almost certainly right when the extinction probability is small.

## Worked example

Take **Poisson with mean 2**: each parent has on average 2 children. G(s) = e^(2(s − 1)). Start at s = 0: the chance a single individual has no children is G(0) = e^(−2) = 0.1353. The chance the line is extinct by generation 2 is G(0.1353) = 0.1774, by generation 3 it is 0.1930, then 0.1991, 0.2015, and it settles at **q = 0.2031878700**. So the family survives for ever with probability 79.68 %, and the average size of generation n is 2^n. With 3000 simulated trees the dots at generation 40 land close to 0.797.

**Binomial(3, 1/2)** has mean 1.5 and G(s) = ((1 + s)/2)³; solving s = G(s) gives (s − 1)(s² + 4s − 1) = 0, so q = √5 − 2 = 0.2360679775.

## Where it breaks

- **Mean exactly 1 (critical).** The family dies out with probability 1, yet the chance it is still alive after n generations is only about 2/(σ²n): a heavy tail. For geometric offspring with mean 1 it is exactly 1/(n + 1), so the expected lifetime is infinite and the simulation keeps a few very long-lived trees. Try the "BROKEN" examples.
- **Mean just above 1** (1.05): the extinction probability is close to 1 (about 0.91), so most trees still die, and the survivors take a long time to show they are different.
- **Nobody is childless**: q = 0, a tree can never die.

## What it cannot do

It treats every individual alike and the law as fixed from generation to generation. Varying environments, several types of individual, immigration and continuous-time versions (Bellman-Harris) are not covered. The exact distributions are cut off at 60 or 90 individuals, enough for the Yaglom note but not for the far tail.

## FAQs

**Why is the extinction probability the smallest fixed point?** Let q be the chance the line dies out. It dies out if and only if each of the first individual's children's lines does, so q = G(q). That equation always has the solution 1; the true q is the smallest solution in [0, 1], because the iteration G(G(...G(0))) climbs up from 0 and cannot overshoot.

**What is the Yaglom limit?** For a subcritical process, the conditional size of generation n given that the family is still alive settles to a fixed distribution as n grows. For Poisson with mean 0.8 its average is about 3.1: survivors are small.

**Does mean above 1 mean the family surely survives?** No. Poisson with mean 2 still dies out one time in five.

**Is any data sent anywhere?** No. Trees are simulated in your browser with a seeded random number generator.
