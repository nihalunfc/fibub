---
title: "How Atal Pension Yojana works, and why joining later costs more each month"
seoTitle: "How Atal Pension Yojana works and why age changes the cost"
summary: "Atal Pension Yojana in plain words: a fixed pension from 60, a monthly payment set by joining age, the spouse and nominee rules, and what inflation does."
tools: [atal-pension-yojana-calculator, nps-calculator, ppf-calculator, epf-calculator]
updated: 2026-12-05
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
