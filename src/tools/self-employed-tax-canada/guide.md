---
name: Self-employed tax Canada
num: 3201
shelf: money
code: T1182
section: income-tax
title: "Self-employed tax calculator Canada 2026: income tax, CPP and instalments"
summary: "Type your net business income and province to see your 2026 federal and provincial income tax, both halves of CPP and CPP2, and what to pay each quarter."
status: live
ads: false
order: 3201
icon: sliders
works: offline
updated: 2026-12-05
related: [canada-income-tax, rrsp-tfsa, cpp-oas-age, freelance-rate, fhsa-calculator]
seoTitle: "Self-employed tax calculator Canada 2026"
sources:
  - "Self-employed CPP rates for 2026 (11.9% on earnings from $3,500 to $74,600; 8% on the next $10,400 up to $85,000): CRA, Contributions to the Canada Pension Plan, https://www.canada.ca/en/services/benefits/publicpensions/cpp/contributions.html (checked 2026-12-05)"
  - "Federal and provincial brackets, basic personal amounts and surtaxes: the same CRA figures as the Canada tax calculator (T4127, 2026 editions), checked 2026-11-10 and used here unchanged"
  - "Instalment dates (15 March, 15 June, 15 September, 15 December) and the $3,000 rule ($1,800 in Quebec): CRA, Required tax instalments for individuals, https://www.canada.ca/en/revenue-agency/services/payments/payments-cra/individual-payments/income-tax-instalments/who-pays-instalments.html (checked 2026-12-05)"
  - "Quebec is left out because the self-employed there pay into the QPP and file a Quebec return. The CPP2 rate on the CRA page is printed under a 2025 heading; the rate used here follows the CRA payroll figures. Check the official source."
flow:
  - { icon: flag, label: "Province" }
  - { icon: wallet, label: "Net income" }
  - { icon: calculator, label: "Tax + CPP" }
  - { icon: calendar, label: "Instalments" }
---

## What it does

If you run your own business in Canada, nobody takes tax off your income as you earn it. This calculator takes your **net self-employment income** (what is left after business expenses) and works out your 2026 federal and provincial income tax, the Canada Pension Plan (CPP) you pay as both employee and employer, and the four quarterly instalments the CRA expects. It shows the working so you can follow each line.

A self-employed person pays the full CPP rate of 11.9% on income between $3,500 and $74,600, then 8% (CPP2) on income from $74,600 to $85,000. For the base part you get half back as a tax credit and the other half as a deduction, and the whole enhanced part is a deduction. The tool does that for you using the same tax tables as the [[canada-income-tax|Canada tax calculator]].

To plan the year, set aside part of each invoice with the [[freelance-rate]] tool, then see what an RRSP gift does with the [[rrsp-tfsa|RRSP and TFSA calculator]].

## How to use it

1. Choose your **province or territory** (where you live on 31 December). Quebec is not included.
2. Type your **net self-employment income** for 2026: revenue minus allowable expenses.
3. Add **other income** (for example a pension) and your **RRSP deduction** if you have them.
4. Optionally type last year's total tax and CPP to see the prior-year instalment.
5. Read the answer line, the working table and the instalment dates. Use **Copy result** or **Download CSV**.

## What each box does

- **Net self-employment income**: the amount CPP and income tax are worked out on. Business losses show as zero.
- **Other income**: taxed but with no CPP.
- **RRSP deduction**: lowers taxable income.
- **Last year's tax**: gives a second instalment amount (a quarter of last year), which is the safe amount if this year grows.

## Worked example

Ontario, $80,000 net. CPP is $8,460.90 on the first $74,600 (above the $3,500 exemption) plus $432.00 of CPP2, so $8,892.90 in all. Half of the base CPP plus all the enhanced CPP, $5,373.45, comes off your income, leaving $74,626.55 taxable. Federal tax is $8,698.44, Ontario tax $3,785.12 and the $750 Health Premium: $13,233.57 in all. With CPP the total is $22,126.47, so four instalments of about $5,531.62. You keep about $57,873.53.

## FAQs

**Do I have to pay instalments?** Generally if your net tax owing is over $3,000 this year and in 2025 or 2024 (Quebec: $1,800). Check the official source: canada.ca.

**When is the balance due?** 30 April 2027, even though self-employed people can file by 15 June.

**Is GST/HST included?** No. Collected sales tax is not income and is paid separately.

**Why is this an estimate?** Other credits, deductions and benefits change your tax. Use it to plan, then confirm with the CRA or an accountant.
