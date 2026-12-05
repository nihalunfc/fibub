---
title: "How a Sukanya Samriddhi account grows: deposit dates, interest and the 21-year term"
seoTitle: "How Sukanya Samriddhi grows: deposit dates and interest"
summary: "Why Sukanya Samriddhi pays interest on the lowest balance after the 5th, why April deposits earn most, and how the last six years nearly double the balance."
tools: [sukanya-samriddhi-calculator, ppf-calculator, fd-calculator, nps-calculator]
updated: 2026-12-05
sources:
  - "Interest rate 8.2% a year, reset every quarter: Department of Economic Affairs, Ministry of Finance, small savings notifications, https://dea.gov.in/budget-division/475 (checked 2026-12-05). The latest notification listed on that page when we looked was for Q4 FY 2025-26 (31 December 2025); press reports (Business Today, 30 September 2026) say all small-savings rates were left unchanged for October to December 2026. We could not open the October 2026 notification itself, so check the official source."
  - "Rules (Rs 250 minimum and Rs 1,50,000 maximum a financial year; deposits for 15 years; maturity 21 years after opening; account for a girl up to 10 years old; interest worked monthly on the lowest balance between the 5th and month end and added on 31 March): Sukanya Samriddhi Account Rules, 2016, India Post, https://www.indiapost.gov.in (checked 2026-12-05). Check the official source."
---

The Sukanya Samriddhi account is a government small-savings account that parents or guardians open for a girl, up to her tenth birthday, at a post office or bank. Money goes in for 15 years, and the account keeps earning interest until it matures 21 years after it was opened. This article explains the rules that decide how much it grows to: the rate, the "lowest balance after the 5th" rule, and the six quiet years at the end. The Sukanya Samriddhi calculator applies the same rules to your own numbers. It is general education, not financial advice. To compare it with other long-term savings, see the [[ppf-calculator]] for a Public Provident Fund and the [[fd-calculator]] for a bank fixed deposit.

## What it is

Three rules shape everything:

1. **Deposits**: at least Rs 250 and at most Rs 1,50,000 in each financial year (April to March), for the first 15 years only.
2. **Term**: the account matures 21 years after the day it was opened, whatever the girl's age then. Opened when she is 3, it matures when she is 24.
3. **Interest**: the government sets the rate each quarter. It was 8.2% a year when we checked, though we could not open the latest notification itself, so check the official source.

**How interest is counted.** Each month earns one twelfth of the yearly rate on the **lowest balance between the 5th and the last day of that month**. The twelve monthly amounts are added together and credited once, on 31 March. So:

**Interest for the year = (rate ÷ 12) × (sum of the lowest balance in each month)**

Money in by the 5th counts for that month; money on the 6th waits a month. Interest is credited only at the end of March, so it compounds once a year.

That is why **when** you pay matters. A single deposit by 5 April earns for all twelve months of its first year. Monthly deposits by the 5th earn for 12, 11, 10 ... down to 1 month. A single deposit at the end of March earns nothing that year.

In years 16 to 21 nothing is paid in, but the balance keeps compounding at the full rate, and that is where much of the final sum comes from.

## How to use it

1. Type the deposit for each year, or press one of the quick amounts (the maximum, 10,000 or 5,000 or 1,000 a month, or the minimum).
2. Check the interest rate and change it if a newer one has been announced.
3. Choose when you pay: once by 5 April, monthly by the 5th, or once at the year end.
4. If you like, type the girl's age at opening and the financial year it was opened, to see her age and the year at maturity.
5. Read the maturity value, what you paid in, the interest and the balance at year 15. Open **If the rate changes** for other rates and **Year by year** for the table.
6. Press **Copy result** or **Download the table (CSV)**.

## A worked example

Anil and Sara open an account for their daughter, aged 3, and save **Rs 5,000 a month**, which is **Rs 60,000 a year**, at 8.2%.

**Year 1, paid monthly by the 5th.** The lowest balances are Rs 5,000, Rs 10,000 ... up to Rs 60,000, which add up to 5,000 × (1 + 2 + ... + 12) = 5,000 × 78 = Rs 3,90,000. Interest = 0.082 ÷ 12 × 3,90,000 = **Rs 2,665**, credited on 31 March.

**Over the whole term**, paying monthly:

- Paid in over 15 years: 15 × 60,000 = **Rs 9,00,000**.
- Balance after year 15: **about Rs 17,28,206**.
- At maturity after 21 years, when she is 24: **about Rs 27,73,059**, of which Rs 18,73,059 is interest.

The six years with no deposits take the balance from Rs 17.3 lakh to Rs 27.7 lakh: 17,28,206 × 1.082⁶ ≈ 27,73,059.

**Timing matters.** The same Rs 60,000 paid once by 5 April each year gives **about Rs 28,72,848**, almost **Rs 1 lakh more**. Paid once at the end of March it gives about Rs 26,55,127. And if the rate averaged 7.5% instead of 8.2% (paying monthly), maturity would be about Rs 25,16,763.

## Checked with the tools

The figures were run through the calculator's own maths (`src/lib/money/sukanya.ts`) in Node: `ssy()` with a Rs 60,000 deposit at 8.2% gave year-1 interest of Rs 2,665 and the year-15 and year-21 balances above for each of the three timings, and Rs 25,16,763 at 7.5%. The six-year growth from year 15 to 21 was checked separately as 17,28,206 × 1.082⁶, which matches the tool to the rupee.

## Where it is used

- **Saving for higher education**: the rules allow a partial withdrawal for her studies once she is 18. Check the official source for the conditions.
- **Tax planning in the old regime**: deposits count under section 80C, and the interest and maturity amount are tax-free.
- **Comparing safe options**: set the same yearly amount here and in a PPF or fixed deposit calculator to see the difference the rate and term make.

## Common mistakes

- **Paying on the 6th or later.** That month's interest is lost on the new money. Set a standing instruction for the 1st to 4th.
- **Missing the yearly minimum.** Below Rs 250 in a year the account is treated as in default and a penalty applies to revive it.
- **Going over Rs 1,50,000 in a year.** The extra earns nothing. Spread large gifts across financial years.
- **Treating 8.2% as fixed.** The rate is reviewed every quarter. Use the "If the rate changes" table to see a range.

## Questions people ask

**Can two daughters each have an account?** Yes, usually up to two per family, with exceptions for twins or triplets. Check the official source.

**Why does my passbook interest differ slightly?** Deposits made after the 5th, or different dates each month, change the lowest balances. The method is the same.

