---
title: "How RRIF minimum withdrawals work: CRA factors, a younger spouse's age and tax held back"
seoTitle: "How RRIF minimum withdrawals work: factors and tax"
summary: "Why the RRIF minimum is a percentage that climbs with age, how a younger spouse's age lowers it, and when tax is held back on what you take out."
tools: [rrif-minimum-withdrawal-calculator, retirement-planner, rrsp-tfsa, canada-income-tax, cpp-oas-age]
updated: 2026-12-05
sources:
  - "Minimum percentage factors by age (1 / (90 minus age) under 71; 5.28% at 71 up to 20% at 95 and over): Canada Revenue Agency, Chart of prescribed factors, https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/completing-slips-summaries/t4rsp-t4rif-information-returns/payments/chart-prescribed-factors.html (checked 2026-12-05)"
  - "Tax held back on withdrawals (10% up to $5,000, 20% to $15,000, 30% above; 5%, 10%, 15% federal in Quebec): Canada Revenue Agency, Tax rates on withdrawals, https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/making-withdrawals/tax-rates-on-withdrawals.html (checked 2026-12-05). That page covers RRSP withdrawals; for RRIFs the same bands apply to the part above the minimum, so check the official source or your bank."
---

A registered retirement income fund (RRIF) is the account most Canadians move their RRSP into by the end of the year they turn 71. The RRSP let money grow untaxed; the RRIF is how it comes out, and the law sets a minimum that must come out every year. This article explains where that minimum comes from, why it climbs with age, how using a younger spouse's age changes it, and what tax the bank holds back; the RRIF minimum withdrawal calculator applies the same rules to your balance. It is general information, not financial or tax advice. For the bigger picture of retirement income, see the [[retirement-planner]] and [[cpp-oas-age|when to start CPP and OAS]].

## What it is

**The minimum is a percentage of the balance on 1 January.** The Canada Revenue Agency (CRA) publishes a factor for each age:

**Minimum for the year = balance on 1 January × factor for your age on 1 January**

- **Before 71**, the factor is **1 ÷ (90 − age)**. At 65 that is 1/25 = 4%; at 68 it is 1/22 ≈ 4.55%. The idea is simple: spread what is there evenly over the years left until 90.
- **From 71**, the CRA sets the factor in a table: **5.28%** at 71, 6.82% at 80, 11.92% at 90, and **20%** from 95 on.

The table rises slowly at first and steeply in the late 80s. With growth of a few per cent a year, the money can last for decades: the factor is designed so that the minimum alone does not empty the fund.

**There is no minimum in the year the RRIF is opened.** The first one is due the following year.

**A younger spouse's age.** When the RRIF is set up, you can choose to base the factor on your spouse's or common-law partner's age instead of yours. If they are younger, the factor is lower, so less must come out and more stays sheltered. You make this choice when the RRIF is set up, and it cannot be changed later.

**Tax held back.** The minimum has **no tax held back** when it is paid, but it is still taxable income on your return. Anything **above** the minimum has tax held back at **10%** if the extra is up to $5,000, **20%** up to $15,000 and **30%** above that (in Quebec the federal part is 5%, 10% and 15%, plus Quebec's own tax). Withholding is only a prepayment; your return settles the real tax.

## How to use it

1. Type the RRIF balance on 1 January and your age on that day.
2. If your spouse is younger, type their age and choose to use it.
3. Set the yearly growth you assume, and any extra you plan to take above the minimum.
4. Set the first year to show, and choose whether you live in Quebec.
5. Read the minimum for the year, the factor, the amount a month, and the age the money lasts to.
6. Scroll the year-by-year schedule, then copy the result or download it as CSV.

## A worked example

Gord opened his RRIF in 2026 and is 68 on 1 January 2027, when it holds **$320,000** on 1 January 2027. He assumes **4%** growth a year. His wife Anne is 64.

**Using his own age:** factor = 1 ÷ (90 − 68) = 1/22 = **4.545%**. Minimum = $320,000 × 0.04545 = **$14,545.45** for 2027, about $1,212 a month.

**Using Anne's age:** factor = 1 ÷ (90 − 64) = 1/26 = **3.846%**. Minimum = **$12,307.69**, which is $2,237.76 less.

Following the schedule forward (growth worked on the balance less half the year's withdrawal):

| | His age | Anne's age |
|---|---|---|
| Balance when he is 80 | $260,325 | $284,900 |
| Minimum that year | $17,754 (6.82%) | $17,037 (5.98%) |
| Left after the year he turns 95 | $73,936 | $132,875 |

**Taking more.** If Gord takes $8,000 a year above the minimum (on his own age), the bank holds back **20%**, or **$1,600**, on each extra payment, because it is between $5,000 and $15,000. At 4% growth the fund then runs dry in the year he turns 95.

## Checked with the tools

All figures were run through the calculator's own maths (`src/lib/money/rrif.ts`) in Node: `factor()` gave the factors, `schedule()` the balances, minimums and the run-out year for each case, and `withholding(8000)` the $1,600. Year one was checked by hand: $320,000 − $14,545.45 + 4% × ($320,000 − $7,272.73) = $317,963.64, the same as the tool's end balance.

## Where it is used

- **Turning 71**: planning the switch from RRSP to RRIF, and whether to use a spouse's age.
- **Smoothing tax**: taking a little more than the minimum in lower-income years can avoid larger, higher-taxed withdrawals later. [[canada-income-tax]] shows the tax on each level.
- **OAS planning**: RRIF income counts towards the OAS recovery tax threshold, so the minimum matters for high balances.
- **Comparing accounts**: [[rrsp-tfsa]] shows how money that comes out of a TFSA is treated differently.

## Common mistakes

- **Using the age at the time of the withdrawal.** The factor uses your age on 1 January of the year.
- **Treating no withholding as no tax.** The minimum is taxable; set money aside or ask the bank to hold back more.
- **Taking one large extra payment.** A $20,000 extra in one go has 30% held back; several smaller payments may each have less held, though the final tax is the same.
- **Assuming steady growth.** Markets do not give 4% every year. Try a lower rate to see the risk.

## Questions people ask

**Can I take the minimum monthly?** Yes. Most plans let you choose monthly, quarterly or yearly payments; the yearly total must reach the minimum.


**What happens at death?** A spouse can usually take over the RRIF. Otherwise it is generally taxed on the final return. Check the official source.
