---
title: "How hCG doubling time is worked out, and what two numbers can and cannot tell you"
seoTitle: "How hCG doubling time is worked out from two results"
summary: "How doubling time and percent rise come from two hCG blood results, why the gap in hours matters, and why the arithmetic is never a diagnosis."
tools: [hcg-calculator, due-date-calculator, pregnancy-week-by-week]
updated: 2026-12-08
sources:
  - "Doubling time and percent rise are standard exponential arithmetic (fibub's own working). They assume a steady rate between two points."
  - "No reference ranges or cut-offs are given. Online tables of minimum rises and ranges by week (for example thepregnancyclinic.com, opened 2026-12-08) name no primary study for each figure, and the studies they list (Barnhart et al.) were not opened. Not confirmed; ask a clinician. Estimate only, not medical advice."
---

When early pregnancy blood tests are repeated, the person waiting for the call often has only two numbers and a lot of questions. This guide explains how those two numbers turn into a percent rise and a doubling time, so you understand what the figures mean and what they do not. To place the dates on a calendar, try the [[due-date-calculator]]; for what is happening in each week, see [[pregnancy-week-by-week]]. Everything here is an estimate, not medical advice.

## What it is

hCG (human chorionic gonadotropin) is a hormone that blood tests measure in early pregnancy. A single result is hard to read on its own, so clinicians sometimes repeat the test after a day or two and look at the change.

Two ideas describe that change. The **percent rise** is (second ÷ first − 1) × 100. The **doubling time** is the time the number would take to double if it kept growing at the same steady rate. If the result went up by a factor r over h hours, then doubling time = h × ln 2 ÷ ln r. A rise of exactly 100% in 48 hours gives a doubling time of 48 hours.

Because two draws are rarely exactly 48 hours apart, it helps to convert the change to a common gap. The rise worked out to 48 hours is r raised to the power 48 ÷ h, minus 1.

What this arithmetic cannot do is judge a pregnancy. Rates of change vary with the starting level, with the lab, and with the person. The reading belongs to a clinician who sees the whole picture, including symptoms and scans.

## How to use it

1. Find the two results on your lab reports and note the units (mIU/mL and IU/L give the same number).
2. Work out the hours between the two blood draws, using the sample times if you have them.
3. Type the first and second results and the hours into the hCG calculator.
4. Read the doubling time and the percent rise, and open "Show the working" to see each step.
5. Use "Copy result" if you want to paste the figures into a message for your clinic.
6. Bring your questions about what the numbers mean to the clinician, not to the calculator.

## A worked example

First result 3,400, second result 6,100, drawn 60 hours apart. The ratio is 6,100 ÷ 3,400 = 1.794, a rise of 79.4% over 60 hours. Doubling time = 60 × ln 2 ÷ ln 1.794 = 71.2 hours, about 3.0 days. Worked out to a 48-hour gap, the rise is 1.794^(48 ÷ 60) − 1 = 59.6%.

Notice that a 79% rise over 60 hours looks bigger than a 60% rise over 48 hours, but they are the same rate. Putting both on a 48-hour footing is what makes two pairs of results comparable.

## Checked with the tools

The figures above come from `hcg()` in `src/lib/everyday/hcg-calculator.ts`, the same function the page uses. For 3,400 to 6,100 in 60 hours it returned a ratio of 1.794, a doubling time of 71.15 hours and a 48-hour rise of 59.6%. The chart varies only the rise over 48 hours, from 20% to 150%, and plots the doubling time that follows. It falls fast at first: 30% is 126.8 hours, 50% is 82.1 hours and 100% is exactly 48.0 hours. The chart deliberately shows no "normal" band.

<!-- fig:doubling -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="A 30% rise in 48 hours means a doubling time of 126.8 hours, 50% is 82.1 hours, 100% is 48 hours and 150% is 36.3 hours." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Doubling time against the rise over 48 hours</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Doubling time against the rise over 48 hours</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="183.5" y2="183.5" style="stroke:var(--line)"/><text x="52" y="187.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="133" y2="133" style="stroke:var(--line)"/><text x="52" y="137" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="82.5" y2="82.5" style="stroke:var(--line)"/><text x="52" y="86.5" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">200</text><line x1="76.8" x2="76.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="76.8" y="251" text-anchor="middle" style="fill:var(--muted)">25%</text><line x1="170.6" x2="170.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="170.6" y="251" text-anchor="middle" style="fill:var(--muted)">50%</text><line x1="264.5" x2="264.5" y1="234" y2="238" style="stroke:var(--muted)"/><text x="264.5" y="251" text-anchor="middle" style="fill:var(--muted)">75%</text><line x1="358.3" x2="358.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="358.3" y="251" text-anchor="middle" style="fill:var(--muted)">100%</text><line x1="452.2" x2="452.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="452.2" y="251" text-anchor="middle" style="fill:var(--muted)">125%</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">150%</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Rise over 48 hours (%)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Doubling time (hours)</text><path d="M58 49.7L95.5 105.9L133.1 134.1L170.6 151.1L208.2 162.5L245.7 170.7L283.2 176.8L320.8 181.7L358.3 185.5L433.4 191.4L546 197.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From hcg() in the hCG calculator: doubling time = 48 x ln 2 / ln(1 + rise). It is arithmetic on two numbers only. The chart marks no "normal" zone, because this page does not claim to know one.</figcaption></figure>
<!-- /fig:doubling -->

## Where it is used

The same maths describes anything that grows by a steady percentage: how fast bacteria multiply, how a savings balance compounds, how a viral post spreads. The doubling-time idea and its shortcut, the rule of 70 (doubling time is about 70 divided by the percent growth per period), appear in finance, microbiology and epidemiology. In early pregnancy care the same arithmetic is one small input a clinician may look at alongside other information, which is why a calculator is only a way to tidy the numbers.

## Common mistakes

- **Treating the answer as a verdict.** The page does the arithmetic only. Ask your clinician what your pair of results means.
- **Using the wrong hours.** "About two days" can be 44 or 52 hours. Use the real draw times if you can.
- **Mixing labs.** Different labs can report slightly different numbers for the same blood. Compare results from the same lab.
- **Assuming steady growth.** Real results do not follow a perfect curve between two points, so the doubling time is an average over that gap.
- **Comparing with online charts.** Tables on websites are not tied to a source you can check, and they vary by lab.

## Questions people ask

**Why does the gap in hours matter so much?** A 50% rise over 24 hours is a much faster rate than 50% over 72 hours. Doubling time and the 48-hour figure keep the rate comparable.

**What if the second number is lower?** The tool shows the fall in percent and a halving time and asks you to talk to your clinician or lab. A lower number can have several explanations that only a professional can sort out.

**Can I use three or more results?** Work out each neighbouring pair separately, and let your clinician look at the trend.
