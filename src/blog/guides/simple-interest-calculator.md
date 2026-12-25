---
title: "Simple interest explained: the formula, the four unknowns, and how it differs from compound"
seoTitle: "Simple interest explained, and how it differs from compound"
summary: "What simple interest is, how I = PRT/100 works backwards for principal, rate or time, how days and months are counted, and why compound interest pulls ahead."
tools: [simple-interest-calculator, compound-interest, fd-calculator, loan-comparison]
updated: 2026-12-07
sources:
  - "Simple interest formula I = P × R × T ÷ 100 (R a yearly percentage, T in years) and the compound formula A = P(1 + r/n)^(nT) are standard; the arithmetic is fibub's own. Days are counted as 365 to a year. Banks and lenders may count days differently: check the official source or your own loan or deposit terms."
---

Simple interest is the first kind of interest most people learn, and it still turns up in real life: short personal loans, some car loans, money lent between family members, and a lot of exam questions. It grows by the same amount every year, which makes it easy to reason about once you see the formula. This guide explains the idea, shows how to solve for any one of its four parts, and compares it with compound interest using the same money. The simple interest calculator does the arithmetic and shows the working. When interest is added to the balance, switch to [[compound-interest]]; for bank deposits use the [[fd-calculator]]; and to weigh two loan offers, try [[loan-comparison]].

## What it is

Simple interest is worked out only on the original amount, never on interest already earned:

**I = P × R × T ÷ 100**

- **I** is the interest, in money.
- **P** is the principal: the amount lent or borrowed at the start.
- **R** is the rate, in percent per year.
- **T** is the time, in years. Months count as T = months ÷ 12, and days as T = days ÷ 365 in this tool.

The amount at the end is A = P + I.

Because the formula is a plain product, you can turn it round to find any one part from the other three:

- P = I × 100 ÷ (R × T)
- R = I × 100 ÷ (P × T)
- T = I × 100 ÷ (P × R)

**Compound interest** adds each period's interest to the balance, so the next period earns interest on it too: A = P(1 + r/n)^(nT), where r = R ÷ 100 and n is how many times a year interest is added. Over a short time the two are almost the same. Over years, compound interest pulls ahead, and the gap grows faster each year.

## How to use it

1. In "Work out", pick the unknown: the interest, the principal, the rate or the time.
2. Fill the other three boxes. The box you are solving for is dashed and fills itself in.
3. For time, choose years, months or days next to the number.
4. Read the main answer, the total at the end and the line that shows the working.
5. Under "Compared with compound interest", pick how often interest would be added and see how much more compounding earns.

## A worked example

Priya lends her brother 25,000 at 7.5% a year simple interest for 3 years.

- I = 25,000 × 7.5 × 3 ÷ 100 = **5,625**.
- He pays back 25,000 + 5,625 = **30,625**.

If the money had been in a deposit compounded quarterly at the same rate: A = 25,000 × (1 + 0.075 ÷ 4)^12 = **31,242.91**, so compounding earns 617.91 more. Compounded yearly it would be 31,057.42; monthly, 31,286.15.

Working backwards:

- Interest of 5,625 on 25,000 over 3 years means R = 5,625 × 100 ÷ (25,000 × 3) = **7.5%**.
- How long until 25,000 at 7.5% earns 1,000? T = 1,000 × 100 ÷ (25,000 × 7.5) = **0.5333 years**, which is about 194.67 days, or 6 months and 12 days.
- For a 90-day loan of the same amount at the same rate: I = 25,000 × 7.5 × (90 ÷ 365) ÷ 100 = **462.33**.

## Checked with the tools

All of these were run through the tool's own code (`src/lib/money3/simple.ts`) with Node. Solving for interest gave 5,625; solving for rate gave 7.5; solving for time gave 0.5333 years (194.67 days, which the tool's years-months-days line reads as 6 months 12 days); 90 days gave 462.33. The compound function gave 31,242.91 quarterly, 31,057.42 yearly and 31,286.15 monthly.

The chart carries Priya's loan on for 20 years with the same functions. Over 3 years the lines are close together; by 20 years simple interest has reached 62,500 while yearly compounding has reached 106,196.28, because compound interest also earns on the interest already added.

<!-- fig:growth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="After 3 years simple interest gives 30,625 and quarterly compounding 31,242.91; after 20 years simple interest gives 62,500 and quarterly compounding 110,497." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>25,000 at 7.5 % a year: simple v. compound</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">25,000 at 7.5 % a year: simple v. compound</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="202" y2="202" style="stroke:var(--line)"/><text x="52" y="206" text-anchor="end" style="fill:var(--muted)">2.5e+4</text><line x1="58" x2="546" y1="162" y2="162" style="stroke:var(--line)"/><text x="52" y="166" text-anchor="end" style="fill:var(--muted)">5e+4</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">7.5e+4</text><line x1="58" x2="546" y1="82" y2="82" style="stroke:var(--line)"/><text x="52" y="86" text-anchor="end" style="fill:var(--muted)">1e+5</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="242" y2="246" style="stroke:var(--muted)"/><text x="180" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="242" y2="246" style="stroke:var(--muted)"/><text x="424" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Years</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Amount owed or held</text><line x1="131.2" x2="131.2" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="135.2" y="62" text-anchor="start" style="fill:var(--muted)">3 years</text><path d="M58 202L82.4 199L106.8 196L131.2 193L155.6 190L180 187L204.4 184L228.8 181L253.2 178L277.6 175L302 172L326.4 169L350.8 166L375.2 163L399.6 160L424 157L448.4 154L472.8 151L497.2 148L521.6 145L546 142" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 202L82.4 199L106.8 195.8L131.2 192.3L155.6 188.6L180 184.6L204.4 180.3L228.8 175.6L253.2 170.7L277.6 165.3L302 159.6L326.4 153.4L350.8 146.7L375.2 139.6L399.6 131.9L424 123.6L448.4 114.8L472.8 105.2L497.2 95L521.6 83.9L546 72.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 202L82.4 198.9L106.8 195.6L131.2 192L155.6 188.2L180 184L204.4 179.5L228.8 174.7L253.2 169.5L277.6 163.9L302 157.9L326.4 151.4L350.8 144.4L375.2 136.9L399.6 128.8L424 120.1L448.4 110.7L472.8 100.5L497.2 89.6L521.6 77.9L546 65.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Simple interest</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">Compounded yearly</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="356.4" y="40" style="fill:var(--muted)">Compounded quarterly</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>solve() for interest and compound() run for each whole year from 0 to 20 on 25,000 at 7.5 %. Any currency.</figcaption></figure>
<!-- /fig:growth -->

## Where it is used

- **Short loans.** Some personal, payday and car loans charge simple interest on the amount borrowed. The loan papers say which method applies.
- **Family and informal loans.** A simple, fixed sum is easy to agree and easy to check.
- **Bonds and treasury bills.** Interest between coupon dates (accrued interest) is worked out on a simple, day-count basis.
- **Late-payment interest.** Invoices and court awards often add simple interest per day.
- **Teaching.** Simple interest is the step before percentages over time, growth rates and compounding.

## Common mistakes

- **Typing months as years.** 18 months is T = 1.5, not 18. Use the unit switch.
- **Using a monthly rate as a yearly one.** 1% a month is 12% a year in simple interest. R here is always per year.
- **Assuming every lender counts 365 days.** Some use 360 days or the actual days in each month, which changes the answer a little. Check your terms.
- **Comparing a simple rate with a compound rate directly.** A 7.5% simple rate and a 7.5% compound rate are not the same deal over several years.
- **Forgetting fees.** A loan with low simple interest and a large set-up fee can cost more overall.

## Questions people ask

**Why is simple interest called "flat"?** Because the interest is the same each year: 1,875 a year in the example, every year.

**Does simple interest ever beat compound for a borrower?** Yes. For the borrower, simple interest costs less over the same rate and time, since interest is never charged on interest.

**How do I turn simple interest into an equivalent yearly compound rate?** Work out the end amount, then find the compound rate that reaches it: (A ÷ P)^(1/T) − 1. In the example, (30,625 ÷ 25,000)^(1/3) − 1 is about 7.0% a year.
