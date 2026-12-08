---
name: Number patterns
num: 3301
shelf: science
code: T1282
section: pure-mathematics
title: "Number patterns: Ulam spiral, times-table circles, Collatz, Pascal mod m, Gaussian primes and more"
summary: "See number theory: Ulam and Sacks spirals, cardioids from times tables, Collatz paths and trees, Pascal's triangle mod m, Gaussian primes, prime counting, prime gaps, Farey fractions, totients and digits of π."
seoTitle: "Number patterns: Ulam spiral, Collatz, Gaussian primes"
status: live
ads: true
order: 3301
icon: table
works: offline
updated: 2026-12-06
related: [number-theory-toolkit, sequence-explorer, fractal-explorer, function-grapher, series-lab, complex-plotter, equation-atlas, collatz-dynamics]
sources:
  - "Standard definitions and published values: π(10^6) = 78,498; Collatz 27 takes 111 steps and peaks at 9,232; φ(36) = 12; sum of φ(n) up to 1,000 = 304,192; li(10^6) = 78,627.549; largest prime gap below 10^6 is 114 after 492,113; digits of π, e and √2 from exact big-integer arithmetic."
  - "Prime gaps, Gaussian primes and the Sacks spiral follow their usual definitions. Drawings are fibub's own."
flow:
  - { icon: table, label: "Pick" }
  - { icon: sliders, label: "Adjust" }
  - { icon: target, label: "Tap" }
  - { icon: download, label: "Save" }
---

## What it does

Number patterns draws twelve famous pictures from number theory, one at a time, so you can see structure that a list of numbers hides. Pick a pattern from the list, change its sliders, and tap the picture to read the exact value under your finger.

- **Ulam and Sacks spirals**: the integers written in a spiral with the primes marked. Primes collect on diagonals (Ulam) or curved arms (Sacks). You can mark the values of Euler's n² + n + 41, which is prime for n = 0 to 39 and then fails at n = 40 (1,681 = 41²).
- **Times-table circle**: point i joined to point k × i mod N. k = 2 gives a cardioid, k = 3 a nephroid. Press Animate to sweep k.
- **Collatz**: stopping times up to a million, the path of one number (exact for huge numbers) and the tree of numbers grown backwards from 1. For variants such as 5n+1 and 3n−1, loop hunting and the smooth complex extension, go deeper with [[collatz-dynamics]].
- **Pascal's triangle mod m**: the Sierpiński triangle at m = 2, other lace at other m.
- **Gaussian primes** in the complex plane, **π(x)** against x / ln x and li(x), the sizes of **gaps between primes**, **Farey fractions with Ford circles**, **Euler's totient** φ(n), and the **digits of π, e and √2** as a random walk.

Everything is exact integer arithmetic (the digits use big integers). Nothing is sent anywhere, and it works offline. For calculations on one number, such as factors or modular inverses, open the [[number-theory-toolkit]]; for other sequences use [[sequence-explorer]], and for pictures of iteration see [[fractal-explorer]].

## How to use it

1. Choose a pattern. A short paragraph explains what you are looking at.
2. Set its controls (how many numbers, which polynomial, the multiplier k ...). The picture redraws at once.
3. Tap or click the picture to read a value, such as "n = 41, prime" or "φ(36) = 12".
4. Download a PNG, or a CSV of the data where it makes sense (Collatz times, totients, prime gaps, Farey fractions, digits).

## What each pattern shows, and what it cannot

Spirals and times tables are pictures, not proofs: seeing lines of primes suggests which polynomials make many primes, but proving it is hard. The Collatz pictures show every number tried reaching 1, but nobody has proved that all numbers do; the path view stops after 200,000 steps in case you find a counterexample. The digit walk of π looks like a random walk, but whether π, e or √2 is "normal" is unproven. The random-digit option is there so you can compare with a real random walk.

## Worked example

Open Collatz: one number's path and type 27. The tool reports 111 steps to reach 1, and a highest value of 9,232 at step 77. Switch to Counting primes with x up to 1,000,000: π(x) = 78,498, while x / ln x = 72,382 is 7.8 % too low and li(x) = 78,628 is only 0.17 % too high. In Euler's totient view, φ(36) = 12 and the sum of φ(n) for n up to 1,000 is 304,192.

## FAQs

**Why do primes line up in the Ulam spiral?** Numbers on a diagonal come from a quadratic n² + bn + c, and some quadratics avoid small factors, so they produce many primes.

**Why does the times-table circle make a cardioid?** The chords from i to 2i envelope a curve with one cusp. With k they envelope a curve with k − 1 cusps.

**Is the Collatz conjecture true?** Checked for every start up to about 2^68, but unproven.

**How big can I go?** Up to 10 million for primes, a million for Collatz and 20,000 digits for the walk, which all run on your device.
