---
title: "How federal student loan repayment plans work: RAP, IBR and standard"
seoTitle: "RAP vs IBR vs standard: how federal loan plans work"
summary: "How the new Repayment Assistance Plan, Income-Based Repayment and standard plans set your payment, why a low payment can cost more, and what forgiveness means."
tools: [student-loan-repayment-calculator, loan-payoff-planner, us-paycheck, retirement-planner]
updated: 2026-12-07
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

The chart runs `loanPlans()` for Jordan's loan again with only the starting income changed, from $20,000 to $120,000.

<!-- fig:income -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="At a $42,000 starting income Jordan pays $82,159 on RAP, $25,634 on IBR (the rest forgiven) and $62,143 on the 10-year standard plan. At $100,000, RAP totals $54,502 and IBR $62,143." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Jordan's $45,000 loan: total paid by starting income</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Jordan's $45,000 loan: total paid by starting income</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="203.6" y2="203.6" style="stroke:var(--line)"/><text x="52" y="207.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="165.2" y2="165.2" style="stroke:var(--line)"/><text x="52" y="169.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="126.8" y2="126.8" style="stroke:var(--line)"/><text x="52" y="130.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="88.4" y2="88.4" style="stroke:var(--line)"/><text x="52" y="92.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="155.6" x2="155.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="155.6" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="253.2" x2="253.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="253.2" y="259" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="350.8" x2="350.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="350.8" y="259" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="448.4" x2="448.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="448.4" y="259" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Starting AGI ($ thousand), rising 3% a year</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total paid ($ thousand)</text><line x1="165.4" x2="165.4" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="169.4" y="62" text-anchor="start" style="fill:var(--muted)">$42k</text><path d="M58 217L67.8 207.3L77.5 195.8L87.3 183.2L97 167.5L106.8 151L116.6 133.6L126.3 114.3L136.1 94.5L145.8 88.5L155.6 86.4L165.4 84.3L175.1 83.6L184.9 81.7L194.6 82.6L204.4 83.3L214.2 82.4L223.9 85L233.7 86.6L243.4 89.3L253.2 91.4L263 93.6L272.7 97.2L282.5 102.4L292.2 106.4L302 109.1L311.8 113.6L321.5 116.5L331.3 119.4L341 122.2L350.8 124L360.6 126.2L370.3 127.9L380.1 129.4L389.8 131.2L399.6 132.2L409.4 134.2L419.1 134.7L428.9 135.8L438.6 136.9L448.4 137.4L458.2 138.6L467.9 139L477.7 139.4L487.4 139.7L497.2 140.1L507 140.4L516.7 140.7L526.5 141L536.2 141.4L546 141.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L67.8 242L77.5 242L87.3 242L97 242L106.8 242L116.6 242L126.3 234.1L136.1 223.7L145.8 213.4L155.6 203.1L165.4 192.8L175.1 182.5L184.9 172.2L194.6 161.8L204.4 151.5L214.2 141.2L223.9 130.9L233.7 120.6L243.4 110.2L253.2 99.9L263 89.6L272.7 79.3L282.5 76.8L292.2 85.1L302 91.8L311.8 97.3L321.5 102L331.3 105.9L341 109.3L350.8 112.2L360.6 114.7L370.3 116.9L380.1 118.7L389.8 120.1L399.6 121.3L409.4 122.1L419.1 122.6L428.9 122.7L438.6 122.7L448.4 122.7L458.2 122.7L467.9 122.7L477.7 122.7L487.4 122.7L497.2 122.7L507 122.7L516.7 122.7L526.5 122.7L536.2 122.7L546 122.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 122.7L67.8 122.7L77.5 122.7L87.3 122.7L97 122.7L106.8 122.7L116.6 122.7L126.3 122.7L136.1 122.7L145.8 122.7L155.6 122.7L165.4 122.7L175.1 122.7L184.9 122.7L194.6 122.7L204.4 122.7L214.2 122.7L223.9 122.7L233.7 122.7L243.4 122.7L253.2 122.7L263 122.7L272.7 122.7L282.5 122.7L292.2 122.7L302 122.7L311.8 122.7L321.5 122.7L331.3 122.7L341 122.7L350.8 122.7L360.6 122.7L370.3 122.7L380.1 122.7L389.8 122.7L399.6 122.7L409.4 122.7L419.1 122.7L428.9 122.7L438.6 122.7L448.4 122.7L458.2 122.7L467.9 122.7L477.7 122.7L487.4 122.7L497.2 122.7L507 122.7L516.7 122.7L526.5 122.7L536.2 122.7L546 122.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">RAP</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="121.6" y="40" style="fill:var(--muted)">IBR</text><line x1="153.2" x2="165.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="169.2" y="40" style="fill:var(--muted)">Standard 10 years</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Total paid on $45,000 at 6.8% (household of 2, 1 dependent, income up 3% a year) under RAP, IBR and the 10-year standard plan, from the tool's loanPlans() for starting incomes of $20,000 to $120,000. Where IBR sits low, much of the balance is forgiven instead. Rules are still changing; check the official source (studentaid.gov).</figcaption></figure>
<!-- /fig:income -->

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
