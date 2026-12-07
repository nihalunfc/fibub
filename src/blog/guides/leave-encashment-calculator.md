---
title: "How leave encashment is taxed in India: section 10(10AA) and the four limits explained"
seoTitle: "How leave encashment is taxed in India, explained"
summary: "Why leave encashed at retirement is partly tax-free, how the least of four amounts sets the exempt part, and why leave encashed while in service is fully taxed."
tools: [leave-encashment-calculator, gratuity-calculator, india-income-tax, salary-breakdown]
updated: 2026-12-07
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

The chart runs Anil's case at every 5 days of leave from 0 to 300. Even below the 210-day cap a small part is taxed, because the payout uses his last month's pay (₹85,000) and the tax-free value uses his 10-month average (₹80,000); past 210 days the tax-free part stops growing and each extra day, ₹2,833, is taxed in full.

<!-- fig:days -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="The tax-free part grows by one day of average pay for each day encashed and stops at ₹5.6 lakh at 210 days; a small slice is taxed from the start because the last month's pay is above the average, and after 210 days every extra day is taxed in full." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Anil’s leave pay: tax-free and taxed parts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Anil’s leave pay: tax-free and taxed parts</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="191.6" y2="191.6" style="stroke:var(--line)"/><text x="52" y="195.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="151.1" y2="151.1" style="stroke:var(--line)"/><text x="52" y="155.1" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="110.7" y2="110.7" style="stroke:var(--line)"/><text x="52" y="114.7" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="139.3" y="249" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="220.7" x2="220.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="220.7" y="249" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="383.3" x2="383.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="383.3" y="249" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="464.7" x2="464.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="464.7" y="249" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Leave days encashed</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">₹ lakh</text><line x1="399.6" x2="399.6" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="395.6" y="62" text-anchor="end" style="fill:var(--muted)">210 allowed days</text><path d="M58 232L66.1 229.3L74.3 226.6L82.4 223.9L90.5 221.2L98.7 218.5L106.8 215.8L114.9 213.1L123.1 210.4L131.2 207.7L139.3 205L147.5 202.3L155.6 199.6L163.7 197L171.9 194.2L180 191.6L188.1 188.9L196.3 186.2L204.4 183.5L212.5 180.8L220.7 178.1L228.8 175.4L236.9 172.7L245.1 170L253.2 167.3L261.3 164.6L269.5 161.9L277.6 159.2L285.7 156.5L293.9 153.8L302 151.1L310.1 148.4L318.3 145.7L326.4 143L334.5 140.3L342.7 137.6L350.8 134.9L358.9 132.2L367.1 129.5L375.2 126.8L383.3 124.2L391.5 121.4L399.6 118.8L407.7 118.8L415.9 118.8L424 118.8L432.1 118.8L440.3 118.8L448.4 118.8L456.5 118.8L464.7 118.8L472.8 118.8L480.9 118.8L489.1 118.8L497.2 118.8L505.3 118.8L513.5 118.8L521.6 118.8L529.7 118.8L537.9 118.8L546 118.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 232L66.1 231.8L74.3 231.7L82.4 231.5L90.5 231.3L98.7 231.2L106.8 231L114.9 230.8L123.1 230.6L131.2 230.5L139.3 230.3L147.5 230.1L155.6 230L163.7 229.8L171.9 229.6L180 229.5L188.1 229.3L196.3 229.1L204.4 229L212.5 228.8L220.7 228.6L228.8 228.5L236.9 228.3L245.1 228.1L253.2 228L261.3 227.8L269.5 227.6L277.6 227.5L285.7 227.3L293.9 227.1L302 226.9L310.1 226.8L318.3 226.6L326.4 226.4L334.5 226.3L342.7 226.1L350.8 225.9L358.9 225.8L367.1 225.6L375.2 225.4L383.3 225.3L391.5 225.1L399.6 224.9L407.7 222.1L415.9 219.2L424 216.3L432.1 213.5L440.3 210.6L448.4 207.7L456.5 204.9L464.7 202L472.8 199.1L480.9 196.3L489.1 193.4L497.2 190.5L505.3 187.7L513.5 184.8L521.6 182L529.7 179.1L537.9 176.2L546 173.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Tax-free</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">Taxable</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>leaveEnc() run for Anil (private employer, 12 years, 150 days taken, last pay ₹85,000, 10-month average ₹80,000) at every 5 days of leave from 0 to 300. Rules as entered in the tool; check the official source.</figcaption></figure>
<!-- /fig:days -->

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
