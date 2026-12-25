---
title: "How rounding works: half up, half to even and significant figures"
seoTitle: "How rounding works: half up, half even, sig figs"
summary: "The rules behind rounding: places, decimal places, significant figures, what to do with exact halves, and why a total can drift when you round many values."
tools: [rounding-calculator, sig-fig-checker, fraction-calculator, scientific-calculator]
updated: 2026-12-08
sources:
  - "Standard rounding rules: half up, half down, half to even (round-half-even, also called banker's rounding), ceiling, floor and truncation. Exact decimal arithmetic, no outside rates."
---

Rounding looks simple until you meet an exact half, a negative number or a long list that has to add up. Different rules exist because different jobs need different answers. This guide explains each rule and where it fits. To count the significant figures in a measurement first, use the [[sig-fig-checker]]; when your numbers start as fractions, convert them with the [[fraction-calculator]]; and for roots and powers that need rounding at the end, use the [[scientific-calculator]].

## What it is

Rounding replaces a number with a nearby, simpler one. First you choose the **place** to keep. That can be a power of ten (the nearest 10, 100 or 1000), a number of **decimal places** (digits after the point), or a number of **significant figures** (digits counted from the first non-zero one, so 0.0045678 has five).

Then you look at everything after that place:

- **Less than half**: the kept digits stay. 3.141 from 3.14159 loses 59, which is under half of 1000, so it stays.
- **More than half**: the last kept digit goes up by one.
- **Exactly half**: this is a tie, and the rule decides.

The common rules for a tie:

- **Half up** (the school rule): ties go away from zero, so 2.5 becomes 3 and -2.5 becomes -3.
- **Half down**: ties go toward zero.
- **Half to even**, also called banker's rounding: ties go to the even neighbour, so 2.5 becomes 2 and 3.5 becomes 4.

Three more rules ignore the size of the leftover and always go one way: **ceiling** (toward the bigger number), **floor** (toward the smaller), and **truncation** (just cut off the digits).

## How to use it

1. Type the number. Spaces and thousands commas are ignored.
2. Choose the place from the list, or choose decimal places or significant figures and enter how many.
3. Pick the rule for ties and direction. Half up is the default.
4. Read the rounded number and the working: what was kept, what was cut off and why it went up or stayed.
5. Look at the comparison table to see what each of the seven rules would give.
6. Copy the result.

## A worked example

A restaurant bill has a service line of 2.675 pounds. Rounding to pence means 2 decimal places. The cut-off digit is 5 with nothing after it, so it is an exact tie. Half up gives **2.68**. Half to even also gives 2.68, because the kept digit 7 is odd and moves to the even 8. A different bill line of 2.665 is also a tie, but half to even gives **2.66**, since 6 is already even; half up gives 2.67.

Larger places work the same way. 1250 to the nearest 100 is a tie: half up gives **1300**, half to even gives **1200**. For significant figures, 0.0045678 to 2 figures starts at the 4, so it keeps 4 and 5 and the leftover 678 is more than half: **0.0046**. And 9.96 to 2 figures carries into a new digit and becomes **10**.

Negative numbers show why the direction rules matter: -2.1 rounded **up** (ceiling) to a whole number is -2, rounded **down** (floor) it is -3, and cut off it is -2.

## Checked with the tools

The numbers above came from the calculator's own code (`src/lib/everyday/rounding-calculator.ts`), which works on the exact digits you type instead of binary floating-point values: `roundNumber('2.675', dp 2)` gave 2.68 for half up and half to even, `'2.665'` gave 2.66 for half to even, `'1250'` to the nearest 100 gave 1300 and 1200, and `'0.0045678'` to 2 significant figures gave 0.0046. Many programs print 2.67 for 2.675 because they store it as a binary number just below 2.675.

The chart rounds 0.5, 1.5, 2.5 up to 19.5 to whole numbers and keeps a running total of the error.

<!-- fig:bias -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Rounding 0.5, 1.5, ..., 19.5 to whole numbers: half up adds 0.5 each time, reaching +10; half to even ends at 0." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Rounding halves: total error grows with half up</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Rounding halves: total error grows with half up</text><line x1="58" x2="546" y1="232.6" y2="232.6" style="stroke:var(--line)"/><text x="52" y="236.6" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="189.6" y2="189.6" style="stroke:var(--line)"/><text x="52" y="193.6" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="146.7" y2="146.7" style="stroke:var(--line)"/><text x="52" y="150.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="103.8" y2="103.8" style="stroke:var(--line)"/><text x="52" y="107.8" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="60.8" y2="60.8" style="stroke:var(--line)"/><text x="52" y="64.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="160.7" x2="160.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="160.7" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="289.2" x2="289.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="289.2" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="417.6" x2="417.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="417.6" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">How many halves have been rounded (0.5, 1.5, 2.5, ...)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total error after rounding</text><path d="M58 224L83.7 215.4L109.4 206.8L135.1 198.2L160.7 189.6L186.4 181.1L212.1 172.5L237.8 163.9L263.5 155.3L289.2 146.7L314.8 138.1L340.5 129.5L366.2 120.9L391.9 112.4L417.6 103.8L443.3 95.2L468.9 86.6L494.6 78L520.3 69.4L546 60.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 241.2L83.7 232.6L109.4 241.2L135.1 232.6L160.7 241.2L186.4 232.6L212.1 241.2L237.8 232.6L263.5 241.2L289.2 232.6L314.8 241.2L340.5 232.6L366.2 241.2L391.9 232.6L417.6 241.2L443.3 232.6L468.9 241.2L494.6 232.6L520.3 241.2L546 232.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Half up</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Half to even</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Each value is exactly half way between two whole numbers. Half up always goes up, so the total error climbs by 0.5 each time; half to even alternates up and down, so the total stays within 0.5 of zero.</figcaption></figure>
<!-- /fig:bias -->

Half up adds 0.5 every time, so after 20 values the total is 10 too high. Half to even goes up and down in turn, so the total never strays more than 0.5 from the truth. That is why it is used for long columns of money and for statistics software.

## Where it is used

- **Money.** Prices, tax and interest are rounded to the smallest coin. Tax forms often say which rule to use, so check the official instructions.
- **Science and engineering.** Results are rounded to the significant figures the measurement supports, never more.
- **Measurement and building.** Quantities are rounded up to whole packs or boards, a case for always-up rounding.
- **Computing.** Many languages use half to even by default when rounding to whole numbers.
- **Everyday sums.** Estimating a total by rounding each price to the nearest pound first.

## Common mistakes

- **Rounding twice.** 1.449 to 1 decimal place is 1.4. Rounding to 2 places first gives 1.45, then 1.5, which is wrong. Always round from the original number.
- **Rounding in the middle of a calculation.** Keep extra digits and round the final answer.
- **Counting leading zeros as significant.** In 0.0045678 the zeros before the 4 only show the size.
- **Dropping trailing zeros.** 3.10 to 3 significant figures keeps the 0, because it shows precision.
- **Assuming negatives mirror positives for every rule.** Ceiling and floor do not.

## Questions people ask

**Is 0.5 always rounded up?** Only under half up. Under half to even, 0.5 rounds to 0 and 1.5 rounds to 2.

**Does rounding to the nearest 10 change the decimals?** Yes, the result has no decimals at all: 1234.5678 to the nearest 10 is 1230.

**How do I round to a fraction?** Convert the answer to a fraction first with the [[fraction-calculator]], or round to the nearest 0.125 by multiplying by 8, rounding to a whole number and dividing by 8.
