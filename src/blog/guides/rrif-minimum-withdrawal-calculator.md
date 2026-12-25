---
title: "How RRIF minimum withdrawals work: CRA factors, a younger spouse's age and tax held back"
seoTitle: "How RRIF minimum withdrawals work: factors and tax"
summary: "Why the RRIF minimum is a percentage that climbs with age, how a younger spouse's age lowers it, and when tax is held back on what you take out."
tools: [rrif-minimum-withdrawal-calculator, retirement-planner, rrsp-tfsa, canada-income-tax, cpp-oas-age]
updated: 2026-12-07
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

The chart follows the balance year by year from the same schedule() runs. Using Anne's younger age keeps more money in the fund at every age, and the gap widens every year: about $17,000 at 75, $24,600 at 80 and $44,900 at 90, as the factors for his own age climb past 10% from 88.

<!-- fig:balance -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Starting from $320,000 at 68: on the minimum with his own age the balance is about $260,325 at 80; with Anne's age about $284,900; taking $8,000 more each year it runs out in the year he turns 95." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Gord’s RRIF balance at 4 % growth</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Gord’s RRIF balance at 4 % growth</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="187.1" y2="187.1" style="stroke:var(--line)"/><text x="52" y="191.1" text-anchor="end" style="fill:var(--muted)">100k</text><line x1="58" x2="546" y1="132.3" y2="132.3" style="stroke:var(--line)"/><text x="52" y="136.3" text-anchor="end" style="fill:var(--muted)">200k</text><line x1="58" x2="546" y1="77.4" y2="77.4" style="stroke:var(--line)"/><text x="52" y="81.4" text-anchor="end" style="fill:var(--muted)">300k</text><line x1="94.1" x2="94.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="94.1" y="259" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="184.5" x2="184.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="184.5" y="259" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="274.9" x2="274.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="274.9" y="259" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="365.3" x2="365.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="365.3" y="259" text-anchor="middle" style="fill:var(--muted)">85</text><line x1="455.6" x2="455.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="455.6" y="259" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">95</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Gord’s age on 1 January</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Balance at start of year ($)</text><path d="M58 66.5L76.1 67.6L94.1 69.1L112.2 71L130.3 73.3L148.4 75.9L166.4 78.6L184.5 81.5L202.6 84.6L220.7 87.9L238.7 91.5L256.8 95.2L274.9 99.2L293 103.4L311 107.9L329.1 112.6L347.2 117.6L365.3 122.9L383.3 128.5L401.4 134.3L419.5 140.5L437.6 147L455.6 153.9L473.7 161.1L491.8 168.6L509.9 176.5L527.9 184.8L546 193.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 66.5L76.1 66.3L94.1 66.5L112.2 66.9L130.3 67.7L148.4 68.8L166.4 70.3L184.5 72.1L202.6 74.5L220.7 77L238.7 79.7L256.8 82.6L274.9 85.7L293 89L311 92.5L329.1 96.2L347.2 100.2L365.3 104.4L383.3 108.8L401.4 113.5L419.5 118.5L437.6 123.7L455.6 129.2L473.7 135.1L491.8 141.2L509.9 147.7L527.9 154.5L546 161.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 66.5L76.1 72.1L94.1 78L112.2 84.3L130.3 90.9L148.4 97.7L166.4 104.5L184.5 111.5L202.6 118.5L220.7 125.5L238.7 132.7L256.8 139.9L274.9 147.1L293 154.4L311 161.7L329.1 169L347.2 176.3L365.3 183.6L383.3 190.8L401.4 197.9L419.5 204.9L437.6 211.8L455.6 218.4L473.7 224.8L491.8 230.9L509.9 236.6L527.9 241.7L546 242" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Minimum, his age</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Minimum, Anne’s age</text><line x1="362" x2="374" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="378" y="40" style="fill:var(--muted)">Minimum + $8,000</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>schedule() run from age 68 to 95 for Gord's $320,000 at 4 % growth, with growth worked on the balance less half the year's withdrawal. Factors as entered in the tool; check the official source.</figcaption></figure>
<!-- /fig:balance -->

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
