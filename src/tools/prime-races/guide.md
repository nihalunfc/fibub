---
name: Prime races
num: 3943
shelf: science
code: T1644
section: pure-mathematics
title: "Prime races: Chebyshev bias, Goldbach comet, prime gaps and twin primes"
seoTitle: "Prime number races: Chebyshev bias and Goldbach comet"
summary: "Race the primes 3 mod 4 against 1 mod 4 to a billion, then see the Goldbach comet, record prime gaps, twin primes against Hardy-Littlewood, and how far Li(x) overshoots the prime count."
status: live
ads: false
order: 3943
icon: sliders
works: offline
updated: 2026-12-08
related: [number-theory-toolkit, zeta-explorer, number-patterns, benford-law, collatz-dynamics]
sources:
  - "Chebyshev bias: Rubinstein, M. and Sarnak, P. (1994), Chebyshev's bias, Experimental Mathematics 3, 173-197 (99.59% for mod 4 under standard assumptions); Leech (1957), first lead change 26,861; Bays and Hudson (1978), first lead change for mod 3 at 608,981,813,029."
  - "Prime counts and records: OEIS A006880 (pi(10^n)), A002386 and A005250 (record gaps), A007508 (twin pairs below 10^n: 35, 205, 1224, 8169, 58980, 440312, 3424506), A057834 (li(10^n) - pi(10^n)). Twin prime constant 0.6601618158: Hardy and Littlewood (1923). Goldbach: verified to 4 x 10^18 by Oliveira e Silva, Herzog and Pardi (2014). Bounded gaps: Zhang (2013), Maynard (2015), Polymath8b (2014: 246)."
  - "Checked in tests/eqviz2/prime-races.mjs against pi(10^k), 39,175 and 39,322 primes of the forms 4n+1 and 4n+3 below 10^6, the first lead change 26,861, the twin counts above, the first 22 record gaps, li(10^6) - pi(10^6) = 129.5, and g(100) = 6, g(1000) = 28."
flow:
  - { icon: sliders, label: "Pick race" }
  - { icon: curve, label: "Watch it" }
  - { icon: pointer, label: "Tap to read" }
  - { icon: check, label: "Compare" }
---
## What it does

Primes are not random, but they are not as even as they look either. Every prime above 3 leaves remainder 1 or 3 when divided by 4, and by a deep theorem each class gets half of all primes. Yet if you count them as you go, the primes 3 mod 4 are almost always ahead: this is the **Chebyshev bias**. The tool runs the race to as far as 1 billion with a segmented sieve (a prime sieve done in small blocks, so your browser never runs out of memory) and plots the difference, marking each time the lead changes.

Four more views use the same pass. The **Goldbach comet** counts the ways of writing each even number as a sum of two primes. **Prime gaps** shows the distances between neighbouring primes and the record gaps. **Twins** compares the number of twin primes (pairs two apart) with the Hardy-Littlewood estimate. **Li − π** shows how far the logarithmic integral overshoots the true count. Compare with [[number-theory-toolkit]] to test single numbers, [[zeta-explorer]] to see where the primes' wobble comes from, and [[benford-law]] for another pattern in primes.

## How to use it

1. Choose an example, or a view (Race, Goldbach, Gaps, Twins, Li − π).
2. Set how far to count. A billion takes about 15 seconds and can be stopped.
3. In the race, pick the remainder rule (mod 3, 4, 5, 8, 10 or 12) and two classes A and B, or switch to "Every class" to see all of them against a fair share.
4. Tap the chart to read the values at that point: counts, who leads and by how much.
5. Read the facts and the table below the chart, then download a PNG or CSV.

## What each setting does

- **Count primes up to**: the limit N. Everything is counted in one pass, so changing view is instant.
- **Remainder after dividing by**: the modulus. Only classes with no common factor with it get primes.
- **A minus B**: the line is (primes in class A) − (primes in class B). Dots on the zero line are lead changes.
- **Largest even number** (Goldbach): up to 200,000.

## Worked example

Race 3 mod 4 against 1 mod 4 up to 1,000,000: there are 39,322 primes of the form 4n + 3 and 39,175 of the form 4n + 1 (the prime 2 is in neither), a lead of 147. The first time 1 mod 4 takes the lead is at the prime 26,861, and below one million the lead changes 48 times, but 3 mod 4 is ahead for over 99% of the integers. For the Goldbach comet, 100 has 6 ways (3 + 97, 11 + 89, 17 + 83, 29 + 71, 41 + 59, 47 + 53) and 1000 has 28.

## FAQs

**Does 3 mod 4 always lead?** No. The lead changes hands infinitely often, but extremely rarely on a log scale, so a run to 20,000 (no change at all) looks permanent. For mod 3 the first change is at 608,981,813,029, far beyond this page. A rare change is not a permanent bias.

**Has Goldbach been proved?** No. Every even number up to 4 × 10<sup>18</sup> works; no proof exists. The comet shows why it is believable: the lowest band keeps rising.

**Are there infinitely many twin primes?** Unknown. Pairs of primes at some bounded distance (at most 246) are known to be infinite.

**What can it not do?** It counts exactly only up to a billion, it cannot show the first crossing of Li(x) and π(x) (near 10<sup>316</sup>) and it cannot test the Riemann Hypothesis, which the plots only hint at.
