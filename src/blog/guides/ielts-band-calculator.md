---
title: "How IELTS rounds your overall score and what raw scores mean"
seoTitle: "How IELTS Rounds Your Overall Score, Explained"
summary: "How the IELTS overall band is rounded to the half band, why .25 and .75 round up, and how correct answers map to bands, with a chart."
tools: [ielts-band-calculator, clb-converter, crs-calculator, gpa-converter]
updated: 2026-12-08
sources:
  - "ielts.org, 'IELTS scoring in detail' (checked 2026-12-08 through a stored copy of the page): overall band is the average of four skills rounded to the nearest half band, .25 up to the half and .75 up to the whole. The page gives only anchor points for raw scores (about 16, 23, 30 and 35 out of 40 for Listening bands 5 to 8). The full raw tables used by the tool are widely published practice conversions and approximate; check the official source."
---

Your four IELTS skill scores arrive as half bands, but the number that appears on forms is the overall band. This article explains how the overall number is built and what the correct-answers conversion can and cannot tell you. The [[ielts-band-calculator]] does the sums; once you have the bands, the [[clb-converter]] turns them into Canadian levels, the [[crs-calculator]] shows their value in points, and [[gpa-converter]] helps when a program also asks for your grades.

## What it is

IELTS scores Listening, Reading, Writing and Speaking from 0 to 9 in steps of 0.5. The **overall band** is the mean of the four:

overall = (L + R + W + S) / 4, rounded to the nearest half band.

The rounding has a special rule at the halfway points. An average that ends in **.25** is rounded **up** to the next half band, and an average that ends in **.75** is rounded **up** to the next whole band. So 6.25 becomes 6.5 and 6.75 becomes 7. Anything below .25 goes down to the whole band (6.125 becomes 6), and anything from .25 up to but not including .75 lands on the half band (6.375 becomes 6.5).

Listening and Reading are marked by counting correct answers out of 40, and the count is turned into a band. The conversion is a table, and the exact table differs slightly between test versions, so a practice test only gives an approximate band. Writing and Speaking have no raw score: examiners judge them against published descriptors.

## How to use it

1. Type your four bands.
2. Read the overall band and the working line, which shows the sum, the average and the rounded result.
3. For practice tests, type your correct answers for Listening and Reading and choose Academic or General Training for Reading.
4. Press the button to copy those bands into the overall box if you want a full estimate.
5. Use the table under the boxes to see how many correct answers each band needs.

## A worked example

Listening 7, Reading 6.5, Writing 6 and Speaking 6.5 add up to 26. The average is 6.5, which is already a half band, so the overall is 6.5. Change Writing to 6.5 and the sum is 26.5; the average 6.625 rounds to 6.5. Raise Listening to 7.5 as well and the sum is 27, the average 6.75 and the overall 7. A second candidate with 8, 7.5, 6.5 and 7 has an average of 7.25, which rounds up to 7.5.

For raw scores, 33 correct in Listening is about band 7.5. In Academic Reading, 31 correct is about band 7, while in General Training Reading 31 correct is about band 6.

## Checked with the tools

The overall values above were run through `overall()` and the raw values through `rawToBand()` in `src/lib/everyday/ielts-band-calculator.ts`. The chart plots `rawToBand()` for every score from 10 to 40.

<!-- fig:raw -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="At 27 correct, listening is band 6.5, academic reading 6.5 and general reading 5.5." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Correct answers (out of 40) to approximate band</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Correct answers (out of 40) to approximate band</text><line x1="58" x2="546" y1="251.8" y2="251.8" style="stroke:var(--line)"/><text x="52" y="255.8" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="171.1" y2="171.1" style="stroke:var(--line)"/><text x="52" y="175.1" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Correct answers</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Band</text><path d="M58 251.8L74.3 251.8L90.5 251.8L106.8 231.6L123.1 231.6L139.3 231.6L155.6 211.5L171.9 211.5L188.1 191.3L204.4 191.3L220.7 191.3L236.9 191.3L253.2 191.3L269.5 171.1L285.7 171.1L302 171.1L318.3 150.9L334.5 150.9L350.8 150.9L367.1 150.9L383.3 130.7L399.6 130.7L415.9 110.5L432.1 110.5L448.4 110.5L464.7 90.4L480.9 90.4L497.2 70.2L513.5 70.2L529.7 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 251.8L74.3 251.8L90.5 251.8L106.8 231.6L123.1 231.6L139.3 211.5L155.6 211.5L171.9 211.5L188.1 211.5L204.4 191.3L220.7 191.3L236.9 191.3L253.2 191.3L269.5 171.1L285.7 171.1L302 171.1L318.3 171.1L334.5 150.9L350.8 150.9L367.1 150.9L383.3 130.7L399.6 130.7L415.9 130.7L432.1 110.5L448.4 110.5L464.7 90.4L480.9 90.4L497.2 70.2L513.5 70.2L529.7 50L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L74.3 272L90.5 272L106.8 272L123.1 272L139.3 251.8L155.6 251.8L171.9 251.8L188.1 251.8L204.4 231.6L220.7 231.6L236.9 231.6L253.2 231.6L269.5 211.5L285.7 211.5L302 211.5L318.3 211.5L334.5 191.3L350.8 191.3L367.1 191.3L383.3 171.1L399.6 171.1L415.9 150.9L432.1 150.9L448.4 130.7L464.7 130.7L480.9 110.5L497.2 90.4L513.5 90.4L529.7 70.2L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Listening</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">Academic reading</text><line x1="290" x2="302" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="306" y="40" style="fill:var(--muted)">General reading</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From rawToBand() in the IELTS band calculator. The curves are the approximate practice-test conversions, not an official table: below 10 correct the tool shows "3.5 or lower" (drawn here at 3.5). General reading is harsher at the same score.</figcaption></figure>
<!-- /fig:raw -->

General Training Reading is clearly harsher: the same number of correct answers gives a lower band than Academic Reading across the middle of the range. The curves are approximate, and the page is explicit that real conversions vary by test.

## Where it is used

Universities set a minimum overall band and often a minimum per skill. Immigration programs read each skill separately. Employers and professional bodies, nurses and teachers among them, ask for their own minimums. Test takers use the raw conversion to judge practice papers and decide which skill to work on.

## Common mistakes

- **Rounding to the nearest whole number.** The half band exists.
- **Forgetting the .25 and .75 rule.** It always rounds up.
- **Trusting one practice test.** Test versions differ, so expect your real result to shift by half a band.
- **Using the Academic table for General Training Reading.**
- **Checking only the overall.** Many programs set a minimum for each skill.

## Questions people ask

**Can a high average still fail a requirement?** Yes. If a program wants 6.0 in every skill, one 5.5 fails it, whatever the overall.

**Is the raw table official?** No. The official page gives only anchor points and notes variation between versions. Check the official source.

**Do Writing and Speaking have raw marks?** Not publicly; they are marked against descriptors.
