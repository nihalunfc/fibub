---
name: Pi estimators
num: 3985
shelf: science
code: T1685
section: applied-mathematics
title: "Pi estimators: find pi with darts, Buffon's needle and series, and race the methods (free)"
summary: "Throw random darts or Buffon's needle at pi and watch the error shrink like 1 over the square root of N, then race the series of Leibniz, Wallis, Machin, Ramanujan and Archimedes and find single hex digits of pi with BBP."
seoTitle: "Pi estimator: darts, Buffon needle and series (free)"
status: live
ads: false
order: 3985
icon: curve
works: offline
updated: 2026-12-08
related: [random-walk-diffusion, series-lab, numerical-methods, number-theory-toolkit, distribution-explorer, random-number-generator, monte-carlo-integration]
sources:
  - "Buffon's needle (Buffon, 1777) and the noodle form of the result (Barbier, 1860): any curve of length L crosses lines a distance d apart 2L / (pi d) times on average. The touch-or-not chance for a needle longer than the gap is Uspensky's formula (1937)."
  - "Leibniz and Gregory (1670s), Wallis (1655), Machin (1706), Ramanujan (1914, the series for 1/pi), Archimedes (about 250 BC) and Bailey, Borwein and Plouffe (1995, the digit extraction formula). The first 50 decimals and the BBP value at position 1,000,000 (26C65E52CB4593) are the published ones."
  - "Checked in tests/eqviz2/pi-estimators.mjs against closed forms and the known digits."
flow:
  - { icon: pencil, label: "Pick" }
  - { icon: play, label: "Throw" }
  - { icon: curve, label: "Compare" }
  - { icon: download, label: "PNG" }
---

## What it does

This tool finds pi in the ways people have found it over 2,000 years, and shows how fast each way closes in. Two methods use luck: random darts thrown into a square (the share landing inside a quarter circle is pi / 4), and Buffon's needle, a needle dropped on a floor of parallel lines (the chance it crosses a line involves pi). A third, Buffon's noodle, bends the needle into a curve and still gets pi. The other methods use no luck at all: the series of Leibniz and Wallis, Machin's formula, Ramanujan's series, and Archimedes' polygons, plus a digit finder (BBP) that reads one hexadecimal digit of pi far out without computing the ones before it.

For the random methods you see the darts or needles land and a chart of the error against the number of throws, with the typical error drawn as a dashed line. For the series you see how many digits are right after each step and a chart that compares all of them. Everything runs on your device with a seeded random generator, so the same seed gives the same run. To see the series as functions in their own right, open [[series-lab]]; to see random processes build up, try [[random-walk-diffusion]] or [[distribution-explorer]].

## How to use it

1. Pick an example from the first list, or choose a method yourself.
2. For darts and needles press Run to throw continuously, or +100 and +10,000 to throw in bursts. Speed sets how many throws happen on each frame. Start again clears everything and uses the seed in the box.
3. For a series, drag the slider (or type the number of terms) and watch the digits that are right turn bold.
4. For BBP, type a position and press Find the digits.
5. Use Copy result for the numbers or PNG for the chart.

## What each setting does

- **Needle length**: how long the needle or noodle is, with the gap between the lines fixed at 1. A longer needle crosses more lines, so the estimate is steadier.
- **Count**: lines crossed adds up every line a needle crosses, which is always right on average. Touched or not only records yes or no, which is right for needles no longer than the gap and wrong for longer ones.
- **Speed**: throws per animation frame, from 1 to 100,000.
- **Random seed**: any whole number. The same seed repeats the same run.
- **Terms, factor pairs, doublings**: how many steps of the series to add up.

## Worked example

With a million random darts (seed 42) the estimate is 3.142432, which is 0.0008 too high. That is normal: the typical error after N darts is 1.642 divided by the square root of N, so about 0.0016 for a million. To gain one more digit you need 100 times more darts. Compare that with Machin's formula: 8 terms already give 11.9 correct digits, and Ramanujan's series gives 23.2 digits after just 3 terms, because each term adds about 8 digits. The slow Leibniz series needs 5,000,000 terms to get 3.1415924536, where only 7 digits are right. And the BBP formula says the hexadecimal digits of pi starting at position one million are 26C65E52CB4593.

## What it cannot do

It is a teaching tool, not a record-setter. The big-number series work with 100 decimals, Archimedes in double precision stops at about 16 digits, and BBP is limited to positions up to a million because the arithmetic uses ordinary double-precision numbers. It runs the random methods with a pseudo-random generator, not true randomness.

## FAQs

**Why does the Buffon estimate wobble even after thousands of throws?** The error only shrinks as 1 over the square root of the number of throws. Ten times more throws give about three times less error, so you need 100 times more for one more digit.

**Is the needle method using pi to find pi?** The tool picks needle directions without using pi (it takes a random point inside a circle and uses its direction), so there is no circular reasoning.

**Why does a long needle give the wrong answer?** The "touched or not" chance for a needle longer than the gap is not 2 l / pi, because the needle can cross two lines and still only count once. Count the lines crossed and the answer is right again.

**Why does the obvious Archimedes formula fall apart?** It subtracts two nearly equal numbers, which loses digits to rounding. A rearranged formula avoids that, and the tool shows both.
