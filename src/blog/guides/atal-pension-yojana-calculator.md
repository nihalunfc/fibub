---
title: "How Atal Pension Yojana works, and why joining later costs more each month"
seoTitle: "How Atal Pension Yojana works and why age changes the cost"
summary: "Atal Pension Yojana in plain words: a fixed pension from 60, a monthly payment set by joining age, the spouse and nominee rules, and what inflation does."
tools: [atal-pension-yojana-calculator, nps-calculator, ppf-calculator, epf-calculator]
updated: 2026-12-07
sources:
  - "Atal Pension Yojana contribution chart, Pension Fund Regulatory and Development Authority (PFRDA; npstrust.org.in/about-apy), as published by State Bank of India (sbi.bank.in, APY details PDF). Monthly contributions for ages 18 to 40 and the nominee corpus of ₹1.7, 3.4, 5.1, 6.8 and 8.5 lakh were entered by fibub from that chart, checked 2026-12-05. Check the official source before you join."
  - "Eligibility (age 18 to 40, pension from age 60, not open to income-tax payers from 1 October 2022) as published by PFRDA and the Department of Financial Services. Rules can change."
---

The Atal Pension Yojana (APY) is a government-backed pension for people who have no employer pension, such as shop workers, drivers, domestic workers and small traders. You choose a pension of ₹1,000 to ₹5,000 a month from age 60, and the scheme tells you the fixed amount to pay each month until then. This article explains how that deal works, why the price climbs so fast with age, and what the pension will and will not do for you; the Atal Pension Yojana calculator reads the official chart for any age. It is general education, not financial advice. If you pay income tax and cannot join, the [[nps-calculator]] covers the National Pension System, and the [[ppf-calculator]] shows a tax-free savings route you can use alongside.

## What it is

Most savings schemes tell you what you pay and leave the result to interest rates. APY works the other way round: it fixes the result. It is a **defined benefit** scheme. You pick the pension, and the contribution chart published by the Pension Fund Regulatory and Development Authority (PFRDA) sets what you pay.

The deal has three parts:

1. **You pay** a fixed amount every month from the day you join until you turn 60. It is taken automatically from your savings bank account.
2. **From 60 you are paid** the pension you chose, every month for life. The Government of India guarantees that minimum amount.
3. **After you**, your spouse gets the same pension for life, and after both of you have died your nominee gets a lump sum: ₹1.7 lakh for the ₹1,000 pension, rising in steps to ₹8.5 lakh for ₹5,000.

You can join between 18 and 40. Since 1 October 2022, people who pay income tax cannot join.

**Why age matters so much.** Your payments build a fund that must be large enough at 60 to pay the pension. A person who joins at 18 pays for 42 years and their early payments have decades to grow, so each payment can be small. A person who joins at 40 has only 20 years, and every rupee has less time to grow. The monthly amount therefore rises faster than the years fall. The chart is not a formula you can type in; it is a fixed table, so the calculator simply looks up your row.

## How to use it

1. Type your age on the day you would join, as a whole number from 18 to 40.
2. Choose the monthly pension you want from 60: ₹1,000, ₹2,000, ₹3,000, ₹4,000 or ₹5,000.
3. Read the monthly payment, the number of years you pay, the total you pay in, and the nominee's lump sum.
4. Open the table for your chosen pension to see the payment at every joining age, with your row marked.
5. Press **Copy result** to keep the figures, or **Reset** to start again.

## A worked example

Kavya is 30 and wants a pension of ₹3,000 a month.

- The chart says **₹347 a month**, paid for 60 − 30 = **30 years**, which is 360 months.
- Total paid in: ₹347 × 360 = **₹1,24,920**.
- From 60 she gets ₹3,000 a month, or **₹36,000 a year**. She gets back what she paid in after about 3.5 years of pension.
- After Kavya and her husband have both died, their nominee receives **₹5,10,000**.

Now compare joining ages for the same ₹3,000 pension:

| Joins at | Per month | Years | Total paid |
|---|---|---|---|
| 25 | ₹226 | 35 | ₹94,920 |
| 30 | ₹347 | 30 | ₹1,24,920 |
| 35 | ₹543 | 25 | ₹1,62,900 |
| 40 | ₹873 | 20 | ₹2,09,520 |

Waiting five years from 30 to 35 means paying **₹37,980 more in total**, even though she pays for five fewer years.

## Checked with the tools

Every figure above was run through the calculator's own code (`src/lib/india/apy.ts`) in Node: `apy(30, 3000)` returned ₹347 a month, 360 months, ₹1,24,920 paid and a ₹5,10,000 corpus, and the same function gave the 25, 35 and 40 rows of the table. The chart's corner values (₹42 at 18 for ₹1,000, ₹1,454 at 40 for ₹5,000) match the PFRDA chart as published.

The chart below runs `apy()` for every joining age from 18 to 40 at three pension levels. The total paid in more than triples between joining at 18 and joining at 40, for the same pension.

<!-- fig:total -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Joining at 18 versus 40, the total paid in rises from ₹21,168 to ₹69,840 for a ₹1,000 pension, from ₹63,504 to ₹2,09,520 for ₹3,000, and from ₹1,05,840 to ₹3,48,960 for ₹5,000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Total paid in before 60, by joining age</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Total paid in before 60, by joining age</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="181.4" y2="181.4" style="stroke:var(--line)"/><text x="52" y="185.4" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="130.9" y2="130.9" style="stroke:var(--line)"/><text x="52" y="134.9" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">300</text><line x1="102.4" x2="102.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="102.4" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="213.3" x2="213.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="213.3" y="249" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="324.2" x2="324.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="324.2" y="249" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="435.1" x2="435.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="435.1" y="249" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Age when joining</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total paid (₹ thousand)</text><line x1="324.2" x2="324.2" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="328.2" y="62" text-anchor="start" style="fill:var(--muted)">Kavya</text><path d="M58 221.3L80.2 220.6L102.4 219.9L124.5 219.2L146.7 218.4L168.9 217.6L191.1 216.7L213.3 215.9L235.5 215.1L257.6 214L279.8 213.2L302 212.1L324.2 210.9L346.4 209.8L368.5 208.6L390.7 207.3L412.9 206L435.1 204.5L457.3 203.2L479.5 201.6L501.6 200L523.8 198.4L546 196.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 199.9L80.2 197.7L102.4 195.6L124.5 193.7L146.7 191.2L168.9 188.9L191.1 186.6L213.3 184L235.5 181.3L257.6 178.3L279.8 175.3L302 172.2L324.2 168.8L346.4 165.3L368.5 161.7L390.7 157.8L412.9 153.9L435.1 149.6L457.3 145.5L479.5 140.7L501.6 135.9L523.8 131.1L546 126.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 178.5L80.2 175.3L102.4 171.8L124.5 168.4L146.7 164.7L168.9 160.6L191.1 156.4L213.3 152.2L235.5 147.6L257.6 142.7L279.8 137.8L302 132.5L324.2 127L346.4 121.2L368.5 115L390.7 108.8L412.9 102L435.1 95.2L457.3 87.9L479.5 80.3L501.6 72.4L523.8 64.1L546 55.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="74" y="40" style="fill:var(--muted)">₹1,000 pension</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">₹3,000 pension</text><line x1="311.6" x2="323.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="327.6" y="40" style="fill:var(--muted)">₹5,000 pension</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Monthly contribution times months to age 60, for every joining age from 18 to 40, at three pension levels. Worked out with the calculator's apy() function from the PFRDA chart it carries.</figcaption></figure>
<!-- /fig:total -->

## Where it is used

- **Informal workers** who have no provident fund and want a floor under their old age income.
- **Families planning together**: a couple can each join, giving two pensions, and each one's spouse is covered.
- **Bank and post office staff** use the chart to explain the scheme at enrolment.
- **Money lessons**: the table is a clear, real example of how starting early cuts the cost of a goal.

## Common mistakes

- **Forgetting inflation.** The pension is a fixed number of rupees. At 5% a year inflation, ₹3,000 thirty years from now buys about what ₹694 buys today. Treat APY as one layer, and save elsewhere too.
- **Letting the account run dry.** Payments are auto-debited. If the balance is short, the payment is missed and late charges follow; long gaps can close the account.
- **Waiting to join.** As the table shows, each year of delay raises the monthly amount and usually the total.
- **Assuming you can join while paying income tax.** You cannot since October 2022. Check the official source before you apply.

## Questions people ask

**Can I raise or lower my pension later?** Changes are allowed at set times, with the payment adjusted to match. Ask your bank, which handles the account.

**What happens if I die before 60?** Your spouse can keep paying until your 60th birthday and then get the pension, or take the money built up so far. Check the official source for the current options.

**Is APY better than saving on my own?** It gives a guaranteed pension for life, which saving on your own cannot. It does not keep up with prices, so it works best alongside other savings.
