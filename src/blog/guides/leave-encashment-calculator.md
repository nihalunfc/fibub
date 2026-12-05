---
title: "How leave encashment is taxed in India: section 10(10AA) and the four limits explained"
seoTitle: "How leave encashment is taxed in India, explained"
summary: "Why leave encashed at retirement is partly tax-free, how the least of four amounts sets the exempt part, and why leave encashed while in service is fully taxed."
tools: [leave-encashment-calculator, gratuity-calculator, india-income-tax, salary-breakdown]
updated: 2026-12-05
sources:
  - "CBDT Notification No. 31/2023 dated 24 May 2023 (S.O. 2276(E)): the cash equivalent of leave salary exempt under section 10(10AA)(ii) of the Income-tax Act, 1961 is ₹25,00,000 for non-government employees, from 1 April 2023. incometaxindia.gov.in, checked 2026-12-05. Check the official source."
  - "Section 10(10AA): government employees, whole amount exempt; others, the least of the amount received, 10 months' average salary, the cash equivalent of unused leave (up to 30 days per year of service) and the limit. Salary means basic pay plus dearness allowance (and commission on fixed turnover). From 1 April 2026 the Income-tax Act, 2025 carries the same rule under different section numbers."
---

Many Indian employers let staff build up earned leave and pay it out in cash when they retire or resign. That payout is called leave encashment, and how much of it is taxed depends on who you work for, when you encash it and how long you have worked. This guide explains the rule in plain words and walks through a private-sector example where the service cap, not the ₹25 lakh limit, decides the answer. The leave encashment calculator applies the rule to your own numbers. It is general information, not tax advice: check the official source or ask a tax professional. The other lump sum at exit is covered by the [[gratuity-calculator]], and to see what the taxable part does to your yearly tax, use [[india-income-tax]].

## What it is

Leave encashment is salary for leave you did not take. The tax rule, section 10(10AA) of the Income-tax Act, 1961 (carried into the Income-tax Act, 2025 from 1 April 2026), splits people into three cases:

1. **Encashed while still in service.** Fully taxable as salary in that year, for everyone.
2. **Central or state government employees, at retirement or leaving.** Fully exempt.
3. **Everyone else, at retirement or leaving.** Exempt up to the **least** of four amounts:
   - **A**: the leave encashment actually received.
   - **B**: 10 months of average salary.
   - **C**: the cash value of the leave you are allowed, counting no more than 30 days for each completed year of service, minus leave already taken or encashed.
   - **D**: the lifetime limit, ₹25,00,000 since 1 April 2023, less any exemption used with earlier employers.

Here **salary** means basic pay plus dearness allowance (DA), averaged over the 10 months before you leave. The per-day value is the monthly salary ÷ 30. Whatever is left after the exemption is added to your salary income and taxed at your slab rate.

## How to use it

1. Pick your employer type and whether you are encashing on leaving or while still working.
2. Type your average monthly basic + DA for the last 10 months and the days of leave being encashed.
3. If your payslip shows the actual amount, type it under "Amount actually received". If your last month's pay was higher than the average, type it too: it sets the amount received when you leave that box blank.
4. Add your years of service and the leave already taken, so the 30-days-a-year cap is applied.
5. If you used part of the ₹25 lakh limit in an earlier job, type that amount. Read the tax-free and taxable parts, and the line naming all four amounts.

## A worked example

Anil retires from a private company after 12 years. His average basic + DA over the last 10 months is ₹80,000 a month; his last month's was ₹85,000. He has 240 days of leave to encash, and over his career he took 150 days of earned leave.

- **Received (A)**: ₹85,000 ÷ 30 × 240 = **₹6,80,000**.
- **10 months' salary (B)**: 10 × ₹80,000 = **₹8,00,000**.
- **Allowed leave (C)**: 30 × 12 = 360 days, minus 150 taken = 210 days, fewer than his 240. At ₹80,000 ÷ 30 a day, 210 days = **₹5,60,000**.
- **Limit (D)**: **₹25,00,000**.

The least is C, so **₹5,60,000 is tax-free** and **₹1,20,000 is taxable**.

Two changes show how sensitive the answer is. Without the service details, the cap is not applied and C becomes 240 days, ₹6,40,000, leaving only ₹40,000 taxable. And if Anil had already used ₹21,00,000 of exemption in an earlier job, D shrinks to ₹4,00,000, so only ₹4,00,000 is tax-free and ₹2,80,000 is taxed. Had he been a government employee, all ₹6,80,000 would be exempt; had he encashed it while still working, all of it would be taxed.

## Checked with the tools

The example was run through the calculator's own code (`src/lib/india/leaveenc.ts`) with Node. It returned received ₹6,80,000, the four amounts ₹6,80,000, ₹8,00,000, ₹5,60,000 and ₹25,00,000 with 210 eligible days, exempt ₹5,60,000 and taxable ₹1,20,000. With no years of service it gave exempt ₹6,40,000; with ₹21,00,000 used earlier, exempt ₹4,00,000 and taxable ₹2,80,000; the government case gave ₹6,80,000 exempt and the in-service case ₹0 exempt.

## Where it is used

- **Retirement planning.** Knowing the tax-free part helps decide whether to take leave before retiring or encash it.
- **Resignation and job changes.** The exemption also applies when you resign, but it is a lifetime total across employers.
- **Payroll and HR.** Payroll teams work out the exempt part to set tax deducted at source on the final settlement.
- **Tax returns.** The exempt and taxable split goes into the salary schedule of the return.
- **Full and final settlement checks.** Employees compare the employer's figure with their own estimate.

## Common mistakes

- **Using gross salary.** Only basic + DA (and commission on a fixed share of turnover) counts as salary here, not HRA or other allowances.
- **Ignoring the 30-days-a-year rule.** Your company may allow more leave than the tax rule counts; the extra is taxed.
- **Forgetting earlier exemptions.** The ₹25 lakh is a lifetime limit, not per employer.
- **Claiming the exemption for yearly encashment.** Leave encashed while working gets no exemption.
- **Using an old limit.** Before 1 April 2023 the limit was much lower. Check the official source for the year you left.

## Questions people ask

**Does the new tax regime change this?** The exemption is in the salary section, so check the official source for the regime and year you file under.

**Is leave encashment paid after death taxed?** Payments to legal heirs are treated differently from salary; check with a tax professional.

**Does gratuity share the ₹25 lakh limit?** No. Gratuity has its own separate limit and rules.
