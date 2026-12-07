---
title: "How a Sukanya Samriddhi account grows: deposit dates, interest and the 21-year term"
seoTitle: "How Sukanya Samriddhi grows: deposit dates and interest"
summary: "Why Sukanya Samriddhi pays interest on the lowest balance after the 5th, why April deposits earn most, and how the last six years nearly double the balance."
tools: [sukanya-samriddhi-calculator, ppf-calculator, fd-calculator, nps-calculator]
updated: 2026-12-07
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

The chart below plots the year-end balances from `ssy()` for the monthly plan at 8.2% and at 7.5%, with the money paid in. After the last deposit in year 15 the balance keeps growing on interest alone.

<!-- fig:growth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Paying ₹60,000 a year monthly at 8.2%, the balance reaches ₹17.28 lakh after 15 years and ₹27.73 lakh at 21, against ₹9 lakh paid in; at 7.5% it would be ₹25.17 lakh." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>₹60,000 a year at 8.2%, paid monthly</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">₹60,000 a year at 8.2%, paid monthly</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="171.3" y2="171.3" style="stroke:var(--line)"/><text x="52" y="175.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="110.7" y2="110.7" style="stroke:var(--line)"/><text x="52" y="114.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="127.7" x2="127.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="127.7" y="249" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="197.4" x2="197.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="197.4" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="267.1" x2="267.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="267.1" y="249" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="336.9" x2="336.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="336.9" y="249" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="406.6" x2="406.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="406.6" y="249" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="476.3" x2="476.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="476.3" y="249" text-anchor="middle" style="fill:var(--muted)">18</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">21</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Years since opening</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Balance (₹ lakh)</text><line x1="406.6" x2="406.6" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="402.6" y="62" text-anchor="end" style="fill:var(--muted)">Last deposit</text><path d="M58 232L81.2 228.2L104.5 224.1L127.7 219.6L151 214.8L174.2 209.6L197.4 204L220.7 197.8L243.9 191.3L267.1 184.1L290.4 176.4L313.6 168.1L336.9 159L360.1 149.2L383.3 138.6L406.6 127.2L429.8 118.6L453 109.3L476.3 99.2L499.5 88.3L522.8 76.5L546 63.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 232L81.2 228.4L104.5 224.7L127.7 221.1L151 217.4L174.2 213.8L197.4 210.2L220.7 206.5L243.9 202.9L267.1 199.2L290.4 195.6L313.6 192L336.9 188.3L360.1 184.7L383.3 181L406.6 177.4L429.8 177.4L453 177.4L476.3 177.4L499.5 177.4L522.8 177.4L546 177.4" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 232L81.2 228.2L104.5 224.1L127.7 219.7L151 215.1L174.2 210L197.4 204.6L220.7 198.7L243.9 192.4L267.1 185.7L290.4 178.4L313.6 170.6L336.9 162.2L360.1 153.2L383.3 143.5L406.6 133.1L429.8 125.7L453 117.6L476.3 109.1L499.5 99.9L522.8 90L546 79.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Balance</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:6 4"/><text x="150.4" y="40" style="fill:var(--muted)">Paid in</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:2 3"/><text x="226.8" y="40" style="fill:var(--muted)">7.5% instead</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The account balance at the end of each year for ₹60,000 a year paid monthly, at 8.2% and at 7.5%, with the money paid in. Worked out with the calculator's ssy() function; rates change every quarter, so check the official source.</figcaption></figure>
<!-- /fig:growth -->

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

