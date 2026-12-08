---
name: Integer partitions
num: 3915
shelf: science
code: T1628
section: pure-mathematics
title: "Integer partitions: Ferrers diagrams, p(n) and Ramanujan congruences (free)"
summary: "Draw the Ferrers diagram of any integer partition, flip it to its conjugate, watch Euler and Glaisher turn odd parts into different parts, count p(n) exactly up to n = 5000, and test Ramanujan's congruences."
status: live
ads: false
order: 3915
icon: sliders
works: offline
updated: 2026-12-08
related: [combinatorics-calculator, number-theory-toolkit, sequence-explorer, number-patterns, series-lab, recurrence-explorer, burnside-counting]
sources:
  - "Euler's pentagonal number theorem (1741) and the recurrence for p(n); the Hardy-Ramanujan asymptotic (1918) and the first term of the Rademacher series (1937); Glaisher's bijection (1883); Ramanujan's congruences (1919 and 1938). Standard results, see Andrews, The Theory of Partitions (Cambridge University Press, 1976)."
  - "Checked against OEIS A000041 (p(n)), A000009 (partitions into different parts) and the known values p(100) = 190569292, p(200) = 3972999029388 and p(1000) = 24061467864032622473692149727991. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick n" }
  - { icon: curve, label: "Draw it" }
  - { icon: check, label: "Count p(n)" }
---

## What it does

A partition of a whole number n is a way of writing it as a sum of positive whole numbers where the order does not matter. The number 4 has five: 4, 3 + 1, 2 + 2, 2 + 1 + 1 and 1 + 1 + 1 + 1. Each one can be drawn as a **Ferrers diagram**: a row of squares for every part, longest on top. This tool draws the diagram of any partition, flips it into its conjugate, shows the largest square that fits in a corner (the Durfee square), and then answers the counting questions: how many partitions does n have, how many follow a rule such as "all parts different", and why do the counts for 5k + 4, 7k + 5 and 11k + 6 always come out as multiples of 5, 7 and 11.

The numbers grow fast: p(10) = 42, p(100) = 190,569,292 and p(1000) has 32 digits. The tool works them out exactly with big integers, then sets them beside the famous Hardy-Ramanujan formula so you can see how well (and how badly) an asymptotic formula fits. Use it with [[combinatorics-calculator]] for ordinary counting, [[number-theory-toolkit]] for congruences, and [[sequence-explorer]] to look at p(n) as a sequence.

## How to use it

1. Type n, or pick an example from the list. The five buttons choose what to look at: Diagrams, Glaisher, Count p(n), Restricted and Congruences.
2. **Diagrams**: step through all partitions of n (up to n = 40) with Back and Next, press Random, or type your own such as `6 3 3 1`. Press **Flip to the conjugate** to watch every square slide across the diagonal.
3. **Glaisher**: pick odd to distinct or distinct to odd, then press Play to watch parts merge (3 + 3 becomes 6) or split.
4. **Count p(n)**: the exact number, Euler's recurrence written out, the Hardy-Ramanujan estimate and its error, and a chart of how that error shrinks.
5. **Restricted**: choose a rule and read the count and the generating function.
6. **Congruences**: choose a pattern and see all remainders, with the first failure if there is one.
7. Copy result puts a one-line summary on your clipboard; PNG saves the picture; CSV saves the table.

## What each setting does

- **n**: the number being split, 0 to 5000. Diagrams are drawn up to 400 and listed one by one up to 40.
- **Durfee square**: the biggest k by k square that fits inside the diagram; k is the most parts that are each at least k long. It is marked in colour.
- **Conjugate**: the diagram flipped over its diagonal. A partition equal to its own conjugate is self-conjugate.
- **Odd to distinct / Distinct to odd**: the two directions of Glaisher's bijection. Both give a partition of the same n.
- **Rule and k**: at most k parts, exactly k parts, every part at most k, only odd parts, only different parts, or parts from your own list (like making change from coins).
- **Pattern**: the arithmetic progression of n tested in the Congruences tab.

## Worked example

Take n = 10 and the partition 5 + 3 + 1 + 1. It has 4 parts and a Durfee square of 2 by 2 (two rows are at least 2 long, but the third is not at least 3). Its conjugate is 4 + 2 + 2 + 1 + 1. Under Count p(n), the tool writes Euler's recurrence: p(10) = p(9) + p(8) - p(5) - p(3) = 30 + 22 - 7 - 3 = 42. The Hardy-Ramanujan formula gives about 48.1, which is 14.5% too big. In Glaisher, 3 + 3 + 3 + 1 + 1 (n = 11) merges 1 + 1 into 2, then 3 + 3 into 6, ending at 6 + 3 + 2: all different, and the same total.

## Where the method breaks

- **The asymptotic is only a limit.** exp(pi sqrt(2n/3)) / (4 n sqrt 3) is 27.7% too big at n = 5, 14.5% at n = 10, 4.6% at n = 100 and still 1.4% at n = 1000. Adding the first term of Rademacher's series cures it almost completely.
- **Congruences are rare.** p(5k + 4), p(7k + 5) and p(11k + 6) are always multiples of 5, 7 and 11, but the same pattern with p(5k + 3) fails at once (p(3) = 3), and so does p(13k + 6) (p(6) = 11). Try them in the Congruences tab.
- **Repeat a part to colour it.** In the part-set count, listing a part twice lets that part come in two colours, so a general coloured-partition counter falls out: with parts {1, 2} the counts for n = 0 to 8 are 1, 1, 2, 2, 3, 3, 4, 4, 5, with {1, 1, 2} they are 1, 2, 4, 6, 9, 12, 16, 20, 25, and with {1, 1} (two kinds of 1) they are 1, 2, 3, 4, 5, 6, 7, 8, 9.
- **Lists stop at n = 40.** There are 37,338 partitions of 40 and about 190 million of 100, so only the count, not the list, is shown beyond that.

## FAQs

**Is p(n) exact for large n?** Yes. It uses Euler's pentagonal recurrence with big integers, so p(1000) = 24061467864032622473692149727991 is exact. The estimates beside it are labelled as estimates.

**What does it not cover?** Partitions of sets (Bell numbers), plane partitions, partitions of vectors, and the full Rademacher series. Nothing leaves your browser and it works offline once the page has loaded.

**Why do different parts and odd parts give the same count?** Euler showed it, and Glaisher's bijection proves it by merging equal parts: the Glaisher tab shows it step by step.

**Who found the congruences?** Srinivasa Ramanujan noticed p(5k + 4) = 0 mod 5 in 1918 from a table of values and proved it in 1919. The cases 7 and 11 followed; for moduli such as 13 only far sparser patterns exist.
