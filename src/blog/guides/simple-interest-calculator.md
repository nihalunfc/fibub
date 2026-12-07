---
title: "Simple interest explained: the formula, the four unknowns, and how it differs from compound"
seoTitle: "Simple interest explained, and how it differs from compound"
summary: "What simple interest is, how I = PRT/100 works backwards for principal, rate or time, how days and months are counted, and why compound interest pulls ahead."
tools: [simple-interest-calculator, compound-interest, fd-calculator, loan-comparison]
updated: 2026-12-05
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
