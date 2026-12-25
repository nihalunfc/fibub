---
name: Central limit
num: 4100
shelf: science
code: T1800
section: statistics
title: "Central limit theorem simulator: watch sample means turn normal"
summary: "Pick any distribution, draw thousands of samples of size n, and watch the histogram of sample means turn into a bell. Q-Q plot, standard error against n, Berry-Esseen bound, a Galton board, and the Cauchy and Pareto cases where it fails."
status: live
ads: false
order: 4100
icon: sliders
works: offline
updated: 2026-12-08
related: [distribution-explorer, binomial-distribution-lab, random-variable, pi-estimators, entropy-calculator]
sources:
  - "Berry-Esseen bound with constant 0.4748: Shevtsova, I. (2011), On the absolute constants in the Berry-Esseen type inequalities for identically distributed summands, arXiv:1111.6554."
  - "Stable laws and the generalised central limit theorem: Nolan, J. P. (2020), Univariate Stable Distributions (Springer); the Cauchy mean of n values is Cauchy again (Feller, An Introduction to Probability Theory and Its Applications, vol. 2)."
  - "Checked in tests/eqviz2/central-limit.mjs: closed-form moments of the uniform, exponential, die and coin, rho = 12/e - 2 for the exponential, the Berry-Esseen bound 0.04748 for 100 coin flips, sigma/sqrt(n) for uniform means, skewness 2/sqrt(n), Cauchy robust spread 1.4826, Pareto spread n^(-1/3), and the binomial row C(10,5)/1024. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick parent" }
  - { icon: chart, label: "Draw samples" }
  - { icon: curve, label: "See the bell" }
  - { icon: check, label: "Check fit" }
---

## What it does

The **central limit theorem** says: take n values from almost any distribution, however lumpy or lopsided, and average them. Repeat that many times and the averages pile up in a bell curve (the normal distribution) centred on the parent's mean μ, with spread σ/√n. This tool lets you see it happen. Choose a parent (a flat uniform, a skewed exponential, a die, a coin, two humps, or your own typed list), choose n, and draw thousands of samples. The bars are your sample means; the curve is the bell the theorem predicts. Switch to sums and the bell moves to nμ with spread σ√n.

It also checks how close to a bell you really are: a Q-Q plot, the largest gap from the normal curve, the skewness that falls like 1/√n, the guaranteed Berry-Esseen limit on that gap, and a log-log plot of the standard error against n. A Galton board drops balls through rows of pegs, which is a sum of coin flips. And two **broken** parents show where the theorem fails: the Cauchy, whose means never settle, and the Pareto with a heavy tail. Look at the shape of one run with [[distribution-explorer]], count successes with [[binomial-distribution-lab]], or see averages converge in [[pi-estimators]].

## How to use it

1. Pick a parent distribution. Read the one-line note under it.
2. Slide n from 1 to 1,000. At n = 1 you see the parent itself; watch the bars grow into the bell.
3. Tap a bar to read its share and the share the bell predicts.
4. Check "Is it normal yet?": the gap from the bell is compared with what chance alone would give for that many samples.
5. Read the Q-Q plot, the standard error plot and the table, then drop balls on the Galton board.

## What each setting does

- **Parent distribution**: where each single value comes from. "Your own list" draws from the numbers you type (repeats make a value likelier).
- **Sample size n**: how many values go into each mean or sum.
- **Samples drawn**: how many means to collect. More samples give a smoother histogram, not a more normal one; n is what makes it normal.
- **Mean or Sum**: the same theorem for the average or the total.
- **Draw again**: a new random run (the default run is repeatable).
- **Tail index α** (Pareto only): below 2 the variance is infinite and the theorem breaks; above 2 it holds but slowly.

## Worked example

The exponential parent has mean 1, standard deviation 1 and skewness 2. For n = 30 the theorem predicts means centred on 1 with standard error 1/√30 = 0.1826 and skewness 2/√30 = 0.365; a run of 5,000 samples gives sd 0.183 and skewness 0.35. At n = 5 the skewness is still 0.89 and the gap from the bell is 0.06, so it looks lopsided. The Berry-Esseen bound at n = 30 is 0.4748 × (12/e − 2) / √30 = 0.209: the gap can never be bigger than that, and in practice it is 0.02. Now try the Cauchy parent: at n = 100 the typical spread is still about 1.5, no smaller than at n = 1.

## FAQs

**Does the theorem always work?** No. It needs a finite variance. The Cauchy has no mean at all, and the mean of n Cauchy values has exactly the same distribution as one value (a "stable law"). The Pareto with α below 2 has a mean but infinite variance, so sums converge to a skewed stable law, not a normal, and the spread falls like n^(1/α−1) rather than n^(−1/2).

**How big must n be?** There is no magic number such as 30. The more skewed or heavy-tailed the parent, the larger. The Berry-Esseen bound shows it: the guaranteed gap shrinks like 1/√n and grows with the parent's third moment ρ/σ³. A log-normal parent with skewness 2.7 needs n in the hundreds; a coin or uniform needs 10 or less.

**Why does the Galton board give a bell?** Each ball's slot is the sum of one 0 or 1 per peg row, so the heap is the binomial distribution, the same theorem with the coin parent and n = number of rows.

**Is anything sent anywhere?** No. Everything is drawn in your browser and works offline once the page has loaded.
