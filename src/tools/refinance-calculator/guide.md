---
name: Refinance calculator
num: 4302
shelf: money
code: T2002
section: mortgages
title: "Refinance calculator: new payment, interest saved and break-even month"
summary: "See your new mortgage payment, the interest you could save and the month a refinance pays for its own closing costs and penalty, with a Canada note."
seoDescription: "Refinance calculator: new payment, interest saved, closing costs and prepayment penalty, and the month you break even. Canada mode included. Free, private."
status: live
ads: false
order: 4302
icon: calculator
works: offline
updated: 2026-12-08
related: [mortgage-calculator, home-loan-prepayment-calculator, rent-vs-buy, land-transfer-tax-calculator]
sources:
  - "Payment: the standard level-payment formula. Canada mode compounds the rate twice a year, as Canadian fixed mortgages do."
  - "Penalty note for Canada (three months of interest or the interest rate differential, whichever the lender uses): a general description; the FCAC page on this was not re-opened on 2026-12-08, so check the official source (Financial Consumer Agency of Canada) and your mortgage contract."
  - "Closing costs, fees, penalty and rates are your own inputs; ask your lender for a written quote."
flow:
  - { icon: bank, label: "Old loan" }
  - { icon: percent, label: "New loan" }
  - { icon: calculator, label: "Compare" }
  - { icon: clock, label: "Break-even" }
---

## What it does

Enter the balance, rate and years left on your current mortgage, then the rate and term of the new one, plus the closing costs and any penalty for ending the old loan. The calculator shows the new payment, how much lower (or higher) it is, how much you pay in total either way, and the month the saving has paid back what you spent.

You can add the costs to the new loan instead of paying cash, and switch on Canada mode for semi-annual compounding and a note about prepayment penalties. Nothing you type leaves your browser. To start from the payment you have now, use the [[mortgage-calculator]]; to see what extra payments alone would do, try the [[home-loan-prepayment-calculator]]; and to compare buying and renting, the [[rent-vs-buy]] tool.

## How to use it

1. Type the balance you owe, your current rate and the years left.
2. Type the new rate, the new term and the closing costs. If your old loan charges a penalty, type that too.
3. Tick **add the costs to the new loan** if you will borrow them instead of paying cash.
4. Read the new payment, the break-even month and the total over the whole loan. Open **Show the working** to see the formula.

## What each setting does

- **New term**: a longer term lowers the payment but usually raises total interest. The tool warns you when the new term is longer than what you have left.
- **Penalty**: what your lender charges to end the old loan early. Fixed-rate loans in Canada often charge the larger of three months' interest or an interest rate differential; ask for the exact figure.
- **Add the costs to the loan**: nothing is paid in cash, but you pay interest on the costs for the whole term.
- **Canada**: compounds the rate twice a year.

## Worked example

You owe 300,000 at 7% with 25 years left (payment 2,120.34). A new 25-year loan at 5.5% has a payment of 1,842.26, which is 278.08 less per month. With 4,000 of costs paid in cash, break-even is 4,000 / 278.08 = 14.4, so month 15. Over the whole loan you pay about 79,400 less after costs. If the new loan is 30 years instead, the payment falls to 1,703.37 but the total saved shrinks to about 18,900.

## FAQs

**What is the break-even month?** The month when your monthly savings have added up to the cash you spent. If you plan to move or refinance again before then, the refinance loses money.

**Is a lower rate always worth it?** Not when fees and penalties are large, or when you stretch the term. Check the total as well as the payment.

**Is the penalty included?** Only if you type it. The tool gives a rough three-months'-interest figure in Canada mode, but your lender's number is the one that counts.

**Does the lender's payment match exactly?** It can differ by a few dollars because of rounding and payment dates.
