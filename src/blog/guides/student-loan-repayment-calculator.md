---
title: "How federal student loan repayment plans work: RAP, IBR and standard"
seoTitle: "RAP vs IBR vs standard: how federal loan plans work"
summary: "How the new Repayment Assistance Plan, Income-Based Repayment and standard plans set your payment, why a low payment can cost more, and what forgiveness means."
tools: [student-loan-repayment-calculator, loan-payoff-planner, us-paycheck, retirement-planner]
updated: 2026-12-05
sources:
  - "Repayment Assistance Plan (up to 10% of adjusted gross income divided by 12, $50 off per dependent, minimum $10 a month, forgiveness after 30 years), Income-Based Repayment (10% or 15% of discretionary income, 20 or 25 years, never more than the 10-year standard payment) and plan changes after 1 July 2026: Federal Student Aid, https://studentaid.gov/announcements-events/one-big-beautiful-bill-act and https://edfinancial.studentaid.gov/Lower-Payment-Options (checked 2026-12-05)"
  - "RAP percentage bands (1% for each $10,000 of income above $10,000, up to 10%) and the principal match of up to $50 a month: Congressional Research Service, The Repayment Assistance Plan in P.L. 119-21, https://www.everycrsreport.com/files/2025-07-31_IF13075_d08bd35bed70265ba5facbc55c4135b864a1f534.html (checked 2026-12-05). The match is modelled as CRS describes it: when a payment cuts the principal by less than $50, the government makes up the difference to $50, never more than the payment. Check the official source."
  - "2026 poverty guideline ($15,960 for one person, $5,680 for each more): HHS ASPE, https://aspe.hhs.gov/topics/poverty-economic-mobility/poverty-guidelines (checked 2026-12-05)"
  - "Standard plan length for new loans by balance (10, 15, 20 and 25 years at $25,000, $50,000 and $100,000) comes from the 2025 law; studentaid.gov says only that terms vary by balance, so these lengths are not confirmed there. Graduated and extended plans are estimates. Rules are changing, so check studentaid.gov."
---

US federal student loans can be repaid in very different ways: a fixed payment that clears the loan on a schedule, or a payment tied to your income that may leave a balance to be forgiven. A 2025 law reshaped the choices for loans made from 1 July 2026, adding the Repayment Assistance Plan (RAP) and phasing older income-driven plans out for new borrowers. This article explains how each plan sets the payment, using the maths behind the student loan repayment plan comparison. It is general education, not financial advice; rules are still changing, so check the official source (studentaid.gov). To test extra payments once you have chosen a plan, use the [[loan-payoff-planner]]; to see the payment against your take-home pay, try [[us-paycheck]]; and to balance loans against saving, open the [[retirement-planner]].

## What it is

**Fixed plans** use the ordinary loan payment formula, payment = B × r ÷ (1 − (1 + r)^−n), where B is the balance, r the yearly rate ÷ 1,200 and n the number of months.

- **Standard, 10 years**: the classic plan; the highest payment and the least interest.
- **Standard for new loans**: the length depends on what you owe: 10 years under $25,000, 15 under $50,000, 20 under $100,000, then 25.
- **Graduated**: starts low and rises every two years, still clearing the loan in 10 years.
- **Extended**: 25 years of lower fixed payments.

**Income-driven plans** look at your **adjusted gross income (AGI)**, the income figure on your federal tax return.

- **Income-Based Repayment (IBR)**: first work out **discretionary income** = AGI − 150% of the poverty guideline for your household size. The payment is 10% of that a year (15% if you borrowed before 1 July 2014), divided by 12, and never more than the 10-year standard payment. What is left after 20 years (25 for older borrowers) is forgiven.
- **Repayment Assistance Plan (RAP)**: the payment is a percent of your whole AGI: 1% for each $10,000 above $10,000, up to 10% above $100,000. Divide by 12 and take off $50 for each dependent; the minimum is $10 a month. Two features protect the balance: interest your payment does not cover is **not charged**, and if your payment cuts the principal by less than $50, the government makes up the difference. What is left after 30 years is forgiven.

Forgiven balances may count as taxable income.

## How to use it

1. Type your total federal loan balance and the interest rate (a weighted average if you have several loans).
2. Type your AGI, the number of people in your household and the dependents you claim.
3. Set how fast you expect your income to grow each year.
4. Tick the box if you borrowed before 1 July 2014, which moves IBR to 15% and 25 years.
5. Compare the plans in the table: first and last monthly payment, time, total paid and anything forgiven.
6. Read the working (the IBR income line and the RAP percent), then copy the summary or download a CSV.

## A worked example

Jordan owes **$45,000** at **6.8%**. Jordan's AGI is **$42,000**, the household is 2 people with 1 dependent, and income is expected to grow 3% a year.

**Fixed plans:**

- Standard, 10 years: **$517.86** a month, **$62,143.38** in total.
- New standard (15 years at this balance): **$399.46**, **$71,902.40** in total.
- Extended, 25 years: **$312.33**, **$93,699.73** in total.

**IBR:** the poverty guideline for 2 people is $15,960 + $5,680 = $21,640, and 150% of it is $32,460. Discretionary income is $42,000 − $32,460 = $9,540, so the payment is 10% × $9,540 ÷ 12 = **$79.50**. Monthly interest is about $255, so the balance grows; Jordan pays $25,634.34 over 20 years and about **$123,796** is left to be forgiven.

**RAP:** $42,000 falls in the 4% band: 4% × $42,000 ÷ 12 = $140, minus $50 for the dependent = **$90**. That covers only part of the $255 of interest; the rest is not charged, and because no principal was paid, the government cuts the balance by $50. With income rising 3% a year, the payment climbs to **$156.29**, the loan is cleared after **313 months (26.1 years)** and Jordan pays **$82,158.79**, with nothing forgiven.

The lowest payment (IBR) pays the least in total only because so much is forgiven; RAP clears the loan; the 10-year plan has the least interest.

## Checked with the tools

All numbers were run through the tool's own maths (`src/lib/money/student-loan.ts`) in Node with `loanPlans()`, `poverty()` and `rapPercent()`. While checking, we found the RAP principal match was applied every month, up to $50, even when the payment already cut the principal by more than $50; the CRS summary of the law gives the match only when the principal paid is under $50. The tool now follows that rule, and a check was added to its tests.

## Where it is used

- **Choosing a plan after graduating.** Compare a low payment now with the total cost later.
- **Public service careers.** People expecting forgiveness look at income-driven plans first; check the rules for your programme.
- **Budgeting a lower income year.** RAP's percent bands show what a pay cut does to the payment.

## Common mistakes

- **Choosing only by the first payment.** Look at the total paid and the time as well.
- **Ignoring income growth.** Income-driven payments rise with pay; a flat income understates them.
- **Forgetting tax on forgiveness.** A large forgiven balance may be taxed. Check the official source.
- **Mixing private and federal loans.** These plans are for federal loans only.

## Questions people ask

**Can I switch plans later?** Often yes, but the options after 1 July 2026 depend on when your loans were made. Ask your servicer.

**Does marriage change my payment?** It can, because AGI and household size change. Check how your servicer counts a spouse's income.

**Why is my servicer's figure different?** Servicers use exact dates, your certified income and their own rounding.
