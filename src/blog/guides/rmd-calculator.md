---
title: "When do RMDs start, and how is the amount worked out?"
seoTitle: "When do RMDs start and how are they worked out?"
summary: "At what age required minimum distributions start (73 or 75), how the IRS divisor sets the yearly amount, and what the first-year April 1 deadline means."
tools: [rmd-calculator, ira-calculator, 401k-calculator, retirement-planner]
updated: 2026-12-08
sources:
  - "IRS Publication 590-B, https://www.irs.gov/publications/p590b (opened 2026-12-08: Table III age 73 divisor 26.5, age 75 divisor 24.6 in 2026; first RMD may wait until April 1 of the following year). The rest of the Uniform Lifetime Table was not shown in the text fetched: check the official source."
  - "IRS RMD FAQs, https://www.irs.gov/retirement-plans/retirement-plan-and-ira-required-minimum-distributions-faqs (opened 2026-12-08: first RMD for the year you reach 73). The age 75 start for people born in 1960 or later (SECURE 2.0) was not shown there: check the official source."
---

Years of tax-deferred saving in a traditional IRA or a 401(k) end with a rule: the government wants its tax, so from a certain age you must take money out each year. That yearly minimum is the required minimum distribution, or RMD. This guide explains the start age, the divisor behind the amount and the first-year deadline, in general terms and not as tax advice. The [[rmd-calculator]] does the sums for you; earlier in life the [[ira-calculator]] and the [[401k-calculator]] help you build the balance, and the [[retirement-planner]] shows the whole path.

## What it is

An RMD is the smallest amount you must withdraw in a year from most tax-deferred retirement accounts. It is taxed as ordinary income. The formula is short:

**RMD = balance on 31 December of last year / distribution period**

The distribution period comes from the IRS Uniform Lifetime Table (Publication 590-B, Table III) and depends on the age you reach in the year. In 2026 it is 26.5 at 73 and 24.6 at 75, and it keeps shrinking, so the share you must withdraw grows: about 3.8% at 73, 4.1% at 75 and 6.3% at 85.

**When it starts** depends on your birth year. Under SECURE 2.0 the start age is 73 if you were born from 1951 to 1959, and 75 if you were born in 1960 or later. Roth IRAs have no RMD during the owner's life.

**The first-year delay.** For your first RMD year you may wait until April 1 of the next year. Then your second RMD is also due by December 31 of that year, so two land in one tax year.

## How to use it

1. Type the year you were born.
2. Pick the year of the withdrawal.
3. Type your balance on 31 December of the year before.
4. Type a growth guess and an end age for the table.
5. Read the RMD and the divisor, then scan the table for later years.

## A worked example

A saver born in 1957 turns 73 in 2030. Her IRA balance on 31 December 2029 is $820,000. The divisor for 73 is 26.5, so the 2030 RMD is $820,000 / 26.5 = **$30,943.40**. If the account grows 5% a year after the withdrawal, the balance at the end of 2030 is ($820,000 - $30,943.40) x 1.05 = $828,509.43. The 2031 RMD at age 74 uses 25.5: $828,509.43 / 25.5 = **$32,490.57**. If she waited until April 1, 2031 for the first one, the 2030 RMD ($30,943.40) and a 2031 RMD of about $33,765 (on the larger, undrawn balance) would both fall in 2031, about $64,700 of taxable income in one year.

## Checked with the tools

The numbers above were run through the tool's own maths (`src/lib/money/rmd-calculator.ts`) in Node 22 with `rmd()`. The chart reruns it for a person born in 1957 with an $820,000 balance, comparing 0% and 5% yearly growth, and plots the RMD for each age from 73 to 90. With growth, the amount still rises each year because the divisor shrinks faster than the balance grows.

<!-- fig:rmdage -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="RMD by age from 73 to 90 for a balance of $820,000 at 73: $30,943 at age 73, rising with 5% growth and falling later without growth." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>RMD each year, born 1957, $820,000 at 73</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">RMD each year, born 1957, $820,000 at 73</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">$0k</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">$20k</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">$40k</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">$60k</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">73</text><line x1="144.1" x2="144.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="144.1" y="269" text-anchor="middle" style="fill:var(--muted)">76</text><line x1="230.2" x2="230.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="230.2" y="269" text-anchor="middle" style="fill:var(--muted)">79</text><line x1="316.4" x2="316.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="316.4" y="269" text-anchor="middle" style="fill:var(--muted)">82</text><line x1="402.5" x2="402.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="402.5" y="269" text-anchor="middle" style="fill:var(--muted)">85</text><line x1="488.6" x2="488.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="488.6" y="269" text-anchor="middle" style="fill:var(--muted)">88</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Age in the year</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">RMD ($)</text><path d="M58 147.8L86.7 142.6L115.4 137.6L144.1 132.4L172.8 127.5L201.5 121.9L230.2 116L258.9 109.9L287.6 104.4L316.4 97.8L345.1 91.9L373.8 84.9L402.5 78.8L431.2 72.5L459.9 66.2L488.6 61.1L517.3 54.7L546 49.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 147.8L86.7 147.8L115.4 148.2L144.1 148.7L172.8 149.6L201.5 150.1L230.2 150.5L258.9 151L287.6 152.1L316.4 152.6L345.1 153.7L373.8 154.3L402.5 155.5L431.2 156.8L459.9 158.1L488.6 160.2L517.3 161.6L546 163.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">5% growth</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="164.8" y="40" style="fill:var(--muted)">0% growth</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The RMD for each age from 73 to 90 with an $820,000 balance at 73, from rmd() in the RMD calculator, with 5% and 0% yearly growth. The divisor comes from the Uniform Lifetime Table; check the official source.</figcaption></figure>
<!-- /fig:rmdage -->

## Where it is used

- **Tax planning:** people compare taking more early, in a low bracket, with waiting.
- **Roth conversions:** a lower traditional balance means smaller RMDs later.
- **Giving:** some retirees send their RMD to charity; ask a tax professional how.
- **Income planning:** the RMD is a floor under what you will withdraw.

## Common mistakes

- **Using today's balance.** The balance is the one on 31 December of last year.
- **Missing the first-year double.** Delaying to April 1 can create two taxable RMDs in one year.
- **Treating accounts alike.** IRAs can be added together; workplace plans are worked out one by one.
- **Forgetting the penalty.** An RMD you miss can bring a tax penalty. Check the official source for the current rate.

## Questions people ask

**What if my spouse is much younger?** If your only beneficiary is your spouse and they are more than 10 years younger, a different table applies and gives a smaller amount.

**Can I take more than the RMD?** Yes. The RMD is a minimum.

**Is the table fixed?** The IRS revises it from time to time. Check the official source.
