---
title: "Is your pay rise keeping up with prices? Nominal vs real raises"
seoTitle: "Nominal vs real pay rise: is yours keeping up with prices?"
summary: "Why a 7% raise can be worth only 2.4% in real terms, why you cannot just subtract inflation, how raises compound, and how far you are from a target salary."
tools: [salary-hike-calculator, inflation-calculator, job-offer-compare, hourly-salary]
updated: 2026-12-06
sources:
  - "The formulas are plain arithmetic: new = old x (1 + raise), real raise = (1 + raise) / (1 + inflation) - 1. Tax is not included; check the official source of your country for tax rules."
---

A pay rise is a percentage on paper, but what matters is what your pay can buy. This article explains the difference between the raise you are given and the raise you actually feel, why the usual shortcut of "raise minus inflation" is slightly off, and how to see how far you still are from the salary you want. It is for anyone reviewing an appraisal letter, negotiating an offer or planning the year's budget. To get a real figure for price rises, start with the [[inflation-calculator]]; to weigh two offers with different benefits, use [[job-offer-compare]]; and to turn a yearly figure into an hourly one, try [[hourly-salary]].

## What it is

**The nominal raise** is the headline number: your pay goes from old to new, and

> raise % = (new ÷ old − 1) × 100

so 45,000 to 48,150 is a 7% raise. It is the same whether you count monthly or yearly pay, because both sides are multiplied by 12.

**Inflation** is how much the average price of things you buy rose over the same year. If it was 4.5%, a basket that cost 100 now costs 104.50.

**The real raise** compares what the new pay buys with what the old pay bought:

> real raise = (1 + raise) ÷ (1 + inflation) − 1

where the raise and inflation are written as fractions (7% = 0.07). If the answer is below zero, your buying power fell even though your pay went up.

**Why not just subtract?** Raise minus inflation (7 − 4.5 = 2.5%) is a handy guess, but it ignores that inflation also eats into the extra pay. The exact figure is a little smaller, and the gap grows when both numbers are large: a 30% raise in a year of 25% inflation is only 4% real, not 5%.

**Raises compound.** Each year's raise applies to the pay after last year's raise, just as interest earns interest. Ten years of a 2.39% real raise leave you with about 27% more buying power, not 23.9%.

**The raise needed for a target** is worked out from today's pay: target ÷ old − 1. After this year's raise, what is left is target ÷ new − 1, which is smaller than the simple difference between the two percentages.

## How to use it

1. Pick the **Currency** and whether **Your pay is a** monthly or yearly figure.
2. Type your **Current salary**.
3. Type the **Raise (%)**, or type the new salary in **or new salary**: the other box fills in by itself.
4. Type the **Inflation a year (%)** you expect or have seen.
5. If you have a figure in mind, type it in **Salary I am aiming for**.
6. Read the table of old and new pay, the real raise line and the working, then press **Copy result** if you want to share it.

## A worked example

You earn 45,000 a month. Your appraisal gives a 7% raise, and prices rose 4.5% over the year. You would like to earn 55,000 a month.

- **New pay:** 45,000 × 1.07 = **48,150 a month**, which is **577,800 a year** instead of 540,000. That is **3,150 more a month**, before tax.
- **Real raise:** 1.07 ÷ 1.045 − 1 = 0.02392, so **2.39%**. The quick guess of 7 − 4.5 = 2.5% is slightly too generous.
- **Pay that would only keep up with prices:** 45,000 × 1.045 = **47,025 a month**. Anything above that is a real gain; here you are 1,125 a month ahead.
- **Target:** 55,000 ÷ 45,000 − 1 = **22.22%** from today's pay. After this raise, 55,000 ÷ 48,150 − 1 = **14.23%** is still missing, not 22.22 − 7 = 15.22%.

## Checked with the tools

The salary hike maths lives inside the tool's page script (`src/tools/salary-hike-calculator/Tool.astro`), so a script (`scripts/blog-figures/salary-hike-calculator-guide.mjs`) copies its three formulas line for line and runs the example. It gave 48,150, a real raise of 2.3923%, 47,025 to keep up, 22.2222% to reach the target and 14.2264% still short. Ten years at the same real raise gave a buying power index of 126.67, the "about 27%" above.

<!-- fig:real -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 3 percent raise turns into a real cut once inflation passes 3 percent; a 7 percent raise does so past 7 percent and a 10 percent raise past 10 percent. Each line falls a little less than one point per point of inflation." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Real raise for three offers as inflation changes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Real raise for three offers as inflation changes</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">-10</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">-5</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Inflation over the year (%)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Real raise (%)</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="146" text-anchor="end" style="fill:var(--muted)">pay keeps up</text><path d="M58 120.7L78.3 125.9L98.7 131L119 136.1L139.3 141.1L159.7 146.1L180 151L200.3 155.9L220.7 160.7L241 165.5L261.3 170.2L281.7 174.9L302 179.6L322.3 184.2L342.7 188.8L363 193.3L383.3 197.8L403.7 202.2L424 206.6L444.3 211L464.7 215.3L485 219.5L505.3 223.8L525.7 228L546 232.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 80.3L78.3 85.7L98.7 91L119 96.3L139.3 101.5L159.7 106.7L180 111.8L200.3 116.8L220.7 121.9L241 126.8L261.3 131.8L281.7 136.6L302 141.5L322.3 146.3L342.7 151L363 155.7L383.3 160.4L403.7 165L424 169.5L444.3 174.1L464.7 178.5L485 183L505.3 187.4L525.7 191.8L546 196.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L78.3 55.5L98.7 61L119 66.4L139.3 71.8L159.7 77.1L180 82.4L200.3 87.6L220.7 92.7L241 97.8L261.3 102.9L281.7 107.9L302 112.9L322.3 117.8L342.7 122.7L363 127.5L383.3 132.3L403.7 137L424 141.7L444.3 146.4L464.7 151L485 155.6L505.3 160.1L525.7 164.6L546 169" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">3 % raise</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">7 % raise</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="255.6" y="40" style="fill:var(--muted)">10 % raise</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Real raise = (1 + raise) / (1 + inflation) - 1, the formula copied from the salary hike calculator, for raises of 3, 7 and 10 percent. Each line crosses zero where inflation equals the raise.</figcaption></figure>
<!-- /fig:real -->

Each line crosses zero exactly where inflation equals the raise. Past that point the raise is a real pay cut.

## Where it is used

- **Appraisals and reviews.** Checking whether a raise beats the official inflation figure for the year.
- **Union and salary negotiations.** Pay claims are often set as "inflation plus a margin", which is the real raise idea in reverse.
- **Job offers.** A switch with a higher headline number may be worth less after a move to a more expensive city.
- **Pensions and benefits.** Many are raised each year in line with prices so their real value stays the same.

## Common mistakes

- **Comparing a monthly raise with a yearly inflation rate for a different period.** Use inflation over the same twelve months as the raise.
- **Forgetting tax.** These figures are before tax. A raise can push part of your pay into a higher band, so check the official source for your country's tax rules.
- **Adding percentages across years.** Three raises of 5% are 15.76%, not 15%.
- **Using the national inflation rate for everything.** Your own costs, such as rent or school fees, may rise faster or slower than the average.

## Questions people ask

**What is a good raise?** One that is above inflation is a real gain; one below it is a real cut. Beyond that it depends on your field, your performance and your country.

**Can my real raise be negative even with a raise?** Yes. A 3% raise in a year with 6% inflation is a real cut of about 2.8%.

**Does a bonus count as a raise?** Not in this sum. A one-off bonus does not change next year's base pay, so the next raise is worked out on the old base.
