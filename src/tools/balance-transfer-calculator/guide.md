---
name: Balance transfer
num: 3186
shelf: money
code: T1167
section: debt
title: "Balance transfer calculator: is moving my credit card debt worth it?"
summary: "Compare keeping your credit card balance with moving it to a card with a promo rate and a transfer fee. See months to pay off, interest, break-even and what is left when the promo ends."
status: live
ads: false
order: 3186
icon: bank
works: offline
updated: 2026-12-05
related: [credit-card-payoff, debt-snowball, loan-comparison, statement-analyser]
sources:
  - "Fibub's own arithmetic: each month interest = balance × APR ÷ 12, then the payment is taken off. The transfer fee is a percentage added to the moved balance. Real card terms (fee, promo length, rate after the promo, how late payments are treated) are in the card company's offer: check the official source."
flow:
  - { icon: wallet, label: "Balance" }
  - { icon: percent, label: "Offer" }
  - { icon: calculator, label: "Compare" }
  - { icon: check, label: "Break-even" }
---

## What it does

A balance transfer moves what you owe on one credit card to another card, usually for a one-off fee and a low or 0% promotional rate for some months. This calculator plays both futures side by side: keep paying the current card at its APR, or pay a bigger balance (the fee is added on) at the promo rate, then at the go-to rate once the promo ends.

For each it shows the months to pay off, the interest, the total cost including the fee, the month when the transfer starts to win (break-even) and how much you still owe when the promo ends. Nothing you type leaves your browser. To plan the payoff in more detail, use [[credit-card-payoff]]; to pay several debts in order, try [[debt-snowball]].

## How to use it

1. Type the balance you want to move, your current card's APR and what you can pay each month.
2. Type the offer: the transfer fee in percent, the promo APR, the promo length in months and the rate after the promo.
3. Read the headline (what the transfer saves or costs), the table and the break-even line. Download the month-by-month schedule as a CSV or copy the summary.

## What each setting does

- **Balance to move**: the amount that moves; the fee is worked out on it.
- **Monthly payment**: the same fixed amount is paid in both cases so the comparison is fair.
- **Transfer fee**: charged once and added to the new balance (3% to 5% is common).
- **Promo APR and length**: the rate for the first months. Use 0 for a 0% offer.
- **Rate after the promo**: applies to whatever is left from the month after the promo.

## Worked example

You owe 5,000 at 22.9% and pay 200 a month. Keeping the card takes 35 months and costs 1,859.78 in interest. A transfer with a 3% fee (150) at 0% for 12 months starts at 5,150; after 12 payments you owe 2,750, then 24.9% applies and the rest takes 29 months in total with 521.63 interest. Total cost 671.63, so the transfer saves about 1,188.15, and it pulls ahead in month 2 because the fee is about a month and a half of interest.

## FAQs

**What if I buy more on the card?** This assumes no new spending. New purchases often cost more than the promo rate and can change how payments are applied.

**What if I pay late?** Many offers end the promo rate after a late payment. The calculator assumes you never miss one.

**Is the fee ever worth it?** Mostly when the promo is long enough to pay most of the balance off. Try different promo lengths and compare the break-even month.

**Why "never at this payment"?** Your payment is less than a month's interest, so the balance never falls.
