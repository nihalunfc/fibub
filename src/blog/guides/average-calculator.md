---
title: "Mean, median or mode: which average should you use?"
seoTitle: "Mean, median or mode: which average to use"
summary: "What the mean, median, mode and range each tell you, when one beats the others, and why averaging percentages without weights gives the wrong answer."
tools: [average-calculator, descriptive-stats, percentage-calculator, fraction-calculator]
updated: 2026-12-08
sources:
  - "Standard arithmetic and statistics definitions (mean, median, mode, range, weighted mean). No outside rates or rules."
---

People say "the average" as if it were one thing, but there are three common averages and they can give very different answers for the same list. This guide explains what each one means and when to trust it. If you want the full spread of a data set, use [[descriptive-stats]]; to turn an average into a percent change, go to the [[percentage-calculator]]; and for averages of fractions try the [[fraction-calculator]].

## What it is

An average is a single number chosen to stand for a whole list. The three usual choices answer three different questions.

- **Mean**: if everyone had an equal share, how much would each get? Add the values and divide by how many there are. The mean uses every number, so it is sensitive to very large or very small ones.
- **Median**: what is the value in the middle? Sort the list and take the middle number, or the mean of the two middle numbers when the count is even. Half the values are below it and half above.
- **Mode**: what is the most common value? It is the only average that also works for categories, such as the most popular shoe size. A list can have one mode, several, or none.

The **range** (biggest minus smallest) is not an average but tells you how spread out the values are, which helps you judge how much to trust any of the three.

A **weighted mean** is the mean when some values count for more. Multiply each value by its weight, add those products, and divide by the total weight. A plain mean is just the special case where every weight is 1.

## How to use it

1. Paste your numbers into the box, separated by spaces, commas or new lines. Anything that is not a number is skipped and listed.
2. Read the mean, median, mode, range, sum and count.
3. Open the working if you need the steps for homework or a report.
4. For a weighted average, put the values in one box and their weights in the other, in the same order, and read the weighted result.
5. Compare the weighted and plain answers. If they differ, the page says so.
6. Copy the result to paste it into a document.

## A worked example

A shop sells seven items at these prices in pounds: 4, 8, 8, 15, 16, 23 and 42. The numbers add up to 116, so the **mean** is 116 ÷ 7 = 16.57. Sorted, the middle (fourth) price is 15, so the **median** is 15. The price 8 appears twice, so the **mode** is 8. The **range** is 42 − 4 = 38.

All three are close here except the mode, which tells a different story: the most common price is low, but a few dear items push the mean up. Now suppose one price is a typo and reads 400 instead of 42. The sum becomes 474, so the mean jumps to 67.71, yet the median is still 15. This is why a median is used for house prices and wages, where a few huge values would distort a mean.

For a weighted example, a school reports 90% passes among 200 students in one group and 60% among 800 students in another. The plain average of 90 and 60 is 75%, which is wrong for the whole school. The weighted average is (90 × 200 + 60 × 800) ÷ 1000 = 66%.

## Checked with the tools

Every number above was run through the calculator's own code (`src/lib/everyday/average-calculator.ts`): `stats()` gave sum 116, mean 16.571429, median 15, mode 8 and range 38, and `weightedMean()` gave 66 against a plain mean of 75. The chart keeps six values fixed at 4, 8, 8, 15, 16 and 23, lets a seventh value grow from 20 to 200, and records the mean and median from `stats()` each time.

<!-- fig:outlier -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With 4, 8, 8, 15, 16, 23 and a seventh value from 20 to 200, the mean rises from 13.4 to 39.1 while the median stays at 15 and then 15." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>One big value pulls the mean, not the median</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">One big value pulls the mean, not the median</text><line x1="58" x2="546" y1="195.1" y2="195.1" style="stroke:var(--line)"/><text x="52" y="199.1" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="124.9" y2="124.9" style="stroke:var(--line)"/><text x="52" y="128.9" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="54.8" y2="54.8" style="stroke:var(--line)"/><text x="52" y="58.8" text-anchor="end" style="fill:var(--muted)">40</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="410.4" x2="410.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="410.4" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">The seventh value</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Average of the seven values</text><path d="M58 241.2L85.1 231.2L112.2 221.1L139.3 211.1L166.4 201.1L193.6 191.1L220.7 181.1L247.8 171L274.9 161L302 151L329.1 141L356.2 131L383.3 120.9L410.4 110.9L437.6 100.9L464.7 90.9L491.8 80.9L518.9 70.8L546 60.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 230.2L85.1 230.2L112.2 230.2L139.3 230.2L166.4 230.2L193.6 230.2L220.7 230.2L247.8 230.2L274.9 230.2L302 230.2L329.1 230.2L356.2 230.2L383.3 230.2L410.4 230.2L437.6 230.2L464.7 230.2L491.8 230.2L518.9 230.2L546 230.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Mean</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">Median</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Six fixed numbers plus a seventh value that grows from 20 to 200, run through stats(). The mean climbs steadily; the median is the middle number once sorted, so it stays at 15 for every seventh value above 16.</figcaption></figure>
<!-- /fig:outlier -->

The mean climbs in a straight line with the seventh value, from 13.43 to 39.14, because each extra unit adds one seventh to the total. The median sits at 15 the whole way: once the seventh value is above 16 it is simply the largest number, and the middle one is unchanged.

## Where it is used

- **School marks.** Course grades are weighted means: coursework might count for 30% and the exam 70%.
- **Prices and wages.** Reports use the median so a few very high values do not make things look better than they are for most people.
- **Science.** Repeated measurements are averaged to reduce random error, with the range showing how much they vary.
- **Money.** An average cost per unit across several purchases must be weighted by quantity.

## Common mistakes

- **Using the mean on lopsided data.** If a few values are far from the rest, report the median too.
- **Averaging averages.** The average of two class averages is only right if the classes are the same size. Weight by size.
- **Averaging percentages.** Percentages of different bases need weights, as in the 66% example above.
- **Forgetting that there may be no mode.** If no value repeats, say "no mode" instead of picking one.

## Questions people ask

**Can the mean be a number that is not in the list?** Yes. The mean of 1 and 2 is 1.5. The median and mode of a list can also be a number from the list (or between two for an even count).

**Which average is "the" average?** In everyday talk it means the mean, but a good report says which one it used.

**Why does an even-sized list give a median that is not in the list?** The two middle numbers are averaged, so the median of 1, 2, 3, 10 is 2.5.
