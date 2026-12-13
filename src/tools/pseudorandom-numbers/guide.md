---
name: Pseudorandom numbers
num: 4352
shelf: science
code: T2052
section: computer-science
title: "Pseudorandom number generators: LCG, RANDU, xorshift, PCG and randomness tests"
summary: "See how computers fake randomness. Try middle-square, LCGs with your own a, c and m, RANDU, xorshift32 and PCG32, find periods, and run chi-square, pairs, runs and gap tests with p-values."
status: live
ads: false
order: 4352
icon: sliders
works: offline
updated: 2026-12-08
related: [random-number-generator, float-inspector, monte-carlo-integration, markov-chains, pi-estimators]
sources:
  - "Middle-square method: von Neumann, J. (1951), Various techniques used in connection with random digits, National Bureau of Standards Applied Mathematics Series 12, 36-38. Linear congruential generators, the Hull-Dobell theorem, the spectral test, the gap and runs tests: Knuth, D. E., The Art of Computer Programming, vol. 2, Seminumerical Algorithms, 3rd ed. (1997), chapter 3."
  - "RANDU and the planes theorem: Marsaglia, G. (1968), Random numbers fall mainly in the planes, Proceedings of the National Academy of Sciences 61(1), 25-28. xorshift: Marsaglia, G. (2003), Xorshift RNGs, Journal of Statistical Software 8(14). MINSTD: Park, S. K. and Miller, K. W. (1988), Random number generators: good ones are hard to find, Communications of the ACM 31(10), 1192-1201."
  - "PCG: O'Neill, M. E. (2014), PCG: A family of simple fast space-efficient statistically good algorithms for random number generation, Harvey Mudd College technical report HMC-CS-2014-0905. Reference outputs for seed 42, stream 54 from the PCG C demo. Hull-Dobell: Hull, T. E. and Dobell, A. R. (1962), Random number generators, SIAM Review 4(3), 230-254."
  - "Checked in tests/eqviz2/pseudorandom-numbers.mjs: PCG32 and xorshift32 reference outputs, the 10,000th MINSTD value 1043618065, the middle-square cycle 2100, 4100, 8100, 6100 and the 107-step tail of 6239, Hull-Dobell against brute force on over 500 small cases, 15 RANDU planes with 9x - 6y + z = 0 mod 2^31, chi-square p-values against table values, and the alternating low bits of a power-of-two LCG. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick one" }
  - { icon: chart, label: "Run tests" }
  - { icon: curve, label: "See pairs" }
  - { icon: check, label: "Turn cube" }
---
## What it does

Computers cannot toss a coin. A **pseudorandom number generator** is a formula that turns a number (the state) into the next number, over and over, and the results are supposed to look random. This tool lets you try six of them: von Neumann's **middle-square** method (1946), **linear congruential generators** (x becomes a·x + c mod m) with the a, c and m you type, IBM's notorious **RANDU**, the **MINSTD** generator, Marsaglia's **xorshift32** and the modern **PCG32**.

For each one you can see the first numbers and confirm that the same seed gives the same list, find the **period** (how many numbers before it repeats, with the Hull-Dobell rules that tell you whether an LCG reaches full period), and run four statistical tests with p-values: chi-square on bins, serial pairs, runs and gaps. Two pictures show what the tests miss: each number plotted against the next, where an LCG's points sit on a lattice of lines, and a cube of triples you can turn with your finger. RANDU's triples fall on only 15 planes, which Marsaglia proved in 1968. The broken examples show middle-square collapsing to zero or a short cycle, xorshift stuck at zero, and a power-of-two LCG whose lowest bit just alternates. To use real random choices in practice see [[random-number-generator]], to see how the numbers are stored [[float-inspector]], and for what random numbers are used for [[monte-carlo-integration]].

## How to use it

1. Pick a ready-made example, or choose a generator and a seed.
2. Read the first numbers, then press "New seed from the clock" to see a different list, or the same seed to see the same one.
3. Under Period, press Find the period. For middle-square with 2 or 4 digits you can also try every seed.
4. Read the tests table: a p-value below 0.001 means a truly random list would almost never look like this.
5. Switch "Which bits to test" to the lowest 4 bits or the lowest bit, and watch some generators fail.
6. Turn the cube, then press "Turn to look along the planes".

## What each setting does

- **Seed**: where the sequence starts. Middle-square needs a seed below 10 to the number of digits; xorshift needs a non-zero seed; RANDU wants an odd seed.
- **a, c, m**: the LCG formula x becomes (a x + c) mod m. They are reduced mod m.
- **Numbers to test**: more numbers make the tests stricter.
- **Which bits to test**: the whole number scaled to 0 to 1, or only its lowest bits, which expose weak generators.

## Worked example

Take a = 5, c = 3, m = 16 from seed 0: 3, 2, 13, 4, 7, 6, 1, 8 and so on, visiting all 16 values before it repeats. Hull-Dobell says why: c = 3 and 16 share no factor, a - 1 = 4 is divisible by 2 and by 4. With a = 4, c = 1, m = 16 it fails, and the sequence from seed 1 sticks at 5. For RANDU, 65539 squared is 6 times 65539 minus 9 modulo 2<sup>31</sup>, so every triple obeys 9x - 6y + z = 0 mod 2<sup>31</sup>: in the unit cube that is 15 planes. Marsaglia's bound says an LCG with this modulus can have at most 2,344, so RANDU is extremely poor even though it passes simple tests.

## FAQs

**Is this safe to use for passwords?** No. All of these are predictable from a few outputs. Use the browser's secure random source for secrets.

**Why do broken generators pass the tests?** Each test looks at one aspect. RANDU's pairs are fine and only the triples are bad, so you need the right test, and for LCGs the spectral test is the one that measures it.

**What is a good choice today?** PCG32 and xorshift-style generators with a good output scramble are common in games and simulations. This page checks them with simple tests only, not the full test suites researchers use.
