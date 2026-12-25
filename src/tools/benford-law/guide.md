---
name: Benford's law
num: 3931
shelf: science
code: T1607
section: applied-mathematics
title: "Benford's law test: first-digit and second-digit frequencies (free)"
summary: "Check whether numbers follow Benford's law: first-digit, second-digit and first-two-digit frequencies against log10(1 + 1/d), with chi-square and MAD conformity, built-in sequences, paste your own data, and a unit-change animation."
status: live
ads: false
order: 3931
icon: chart
works: offline
updated: 2026-12-08
related: [descriptive-stats, distribution-explorer, sig-fig-checker, number-patterns, stats-auditor, power-laws]
sources:
  - "Benford, F. (1938), The law of anomalous numbers, Proceedings of the American Philosophical Society 78, 551-572; Newcomb, S. (1881), Note on the frequency of use of the different digits in natural numbers, American Journal of Mathematics 4, 39-40."
  - "Nigrini, M. J. (2012), Benford's Law: Applications for Forensic Accounting, Auditing, and Fraud Detection (Wiley): the second-digit and first-two-digit tables and the mean absolute deviation conformity bands (first digit: 0.006, 0.012, 0.015; second digit: 0.008, 0.010, 0.012; first two digits: 0.0012, 0.0018, 0.0022). Check the official source or your auditing standard before relying on a threshold."
  - "Berger, A. and Hill, T. P. (2015), An Introduction to Benford's Law (Princeton University Press): scale invariance, uniform distribution of log10 modulo 1, why 2^n and Fibonacci numbers conform."
  - "Physical constants: CODATA 2018 recommended values (NIST, physics.nist.gov/constants); astronomical values from IAU 2015 nominal values and the usual reference figures."
  - "Checked in tests/eqviz2/benford-law.mjs: P(1) = 0.30103, P(9) = 0.04576, the second-digit table (0.11968 ... 0.08500), chi-square critical values 15.507 and 20.090 for 8 degrees of freedom, 30 of the first 100 powers of 2 starting with 1, and 78,498 primes below one million."
flow:
  - { icon: table, label: "Pick numbers" }
  - { icon: chart, label: "Digit bars" }
  - { icon: check, label: "Fits?" }
  - { icon: download, label: "Save" }
---
## What it does

In many real collections of numbers, the first digit is not equally likely to be 1 to 9. About 30% start with 1, 17.6% with 2, and only 4.6% with 9. This is **Benford's law**: the share of numbers starting with digit d is log10(1 + 1/d). There are matching laws for the second digit (0 is a little more common than 9, 12.0% to 8.5%) and for the first two digits together.

The tool counts the leading digits of a set of numbers and draws them against the law. It then tests the fit two ways: a **chi-square test** (could the gaps be luck?) and the **mean absolute deviation (MAD)**, the average size of the gaps, with Nigrini's conformity bands from close to nonconformity. Pick a ready-made set (powers of 2, Fibonacci numbers, factorials, constants of nature, primes, heights), or paste your own numbers. It all runs in your browser. Use [[descriptive-stats]] to summarise the same numbers, [[distribution-explorer]] for the distributions behind the data, and [[number-patterns]] for more number sequences.

## How to use it

1. Choose a set of numbers, or "Paste your own numbers" and paste a column from a spreadsheet.
2. Choose First digit, Second digit or First two digits. Tap a bar to read it.
3. Read the verdict and the facts under "Does it fit?".
4. Drag the multiplier k to change the units, or press Play, and watch whether the shape moves.
5. The histogram of the fractional part of log10 shows why: when those parts are spread evenly, the law holds.

## What each setting does

- **How many**: how many terms or random numbers to generate (the primes and constants are fixed).
- **Chi-square and p-value**: a small p means the gaps are unlikely to be luck. With thousands of numbers even tiny gaps are rejected, so the MAD is the better guide there.
- **MAD**: for the first digit, under 0.006 is close conformity, up to 0.012 acceptable, up to 0.015 marginal, above that nonconformity. The bands for second and two digits are different and are applied automatically.
- **Powers of ten spanned**: Benford data spread over several powers of ten.

## Worked example

Take the first 1,000 powers of 2: 2, 4, 8, … The tool shows chi-square 0.1585 (8 degrees of freedom, p = 1) and MAD 0.0007, close conformity, with the digit 1 at 30.1%. Multiply every number by k = 2.512: the verdict does not change, because the numbers only slide along the log scale. Now choose adult heights in cm: 99.9% start with 1, chi-square 2315 and MAD 0.155, nonconformity. The primes below 1,000,000 (78,498 of them) put only 12.2% on the digit 1, so primes fail too.

## FAQs

**Why do some numbers follow it?** Data that grow by multiplication or span many powers of ten, such as populations, river lengths and amounts of money, have log10 values spread widely; the first digit depends only on the part after the decimal point of log10, which is close to evenly spread. That also makes the law independent of units.

**Why do heights not follow it?** Their range is fixed: nearly everyone is between 150 and 200 cm, all starting with 1. The same happens for prices under a limit, ages, or telephone numbers. Uniform numbers 1 to 999 give about 11% to each digit.

**Does failing prove fraud?** No. It is only a flag, and data with a built-in range fail for innocent reasons. Auditors use it to decide where to look.

**How many numbers do I need?** At least about 100, and ideally thousands, spread across 3 or more powers of ten. The 39 constants of nature pass chi-square (p = 0.21) but the MAD band is too strict for so few numbers.
