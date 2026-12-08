---
name: Car lease
num: 4430
shelf: vehicles
code: T2130
section: vehicle-buying
countries: [usa, canada]
title: "Car lease calculator: monthly payment from residual, money factor and fees"
summary: "Work out a car lease payment from the price, residual, money factor or APR, term, down payment, fees and tax. Convert a money factor to APR."
status: live
ads: false
order: 4322
icon: calculator
works: offline
updated: 2026-12-08
related: [lease-vs-buy, car-loan, car-affordability, sales-tax-calculator]
sources:
  - "Lease formula: depreciation = net capitalised cost minus residual; finance charge = (net cap cost + residual) x money factor x term; payment = (depreciation + finance charge) / term; APR = money factor x 2400. MoneyZine, 'Money factors in car leases' (moneyzine.com, checked 2026-12-08)."
  - "Sales tax on leases differs by state, province and country (on each payment, on the whole price, or only on the down payment). This page taxes each monthly payment. Not re-opened for any one place: check the official source and the dealer's written quote. Mileage charges and end-of-lease fees are not included. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Price" }
  - { icon: percent, label: "Residual" }
  - { icon: calculator, label: "Payment" }
  - { icon: coin, label: "Total" }
---

## What it does

A lease is a long rental of a car. You pay for the part of its value that the car loses while you drive it, plus a finance charge, then hand it back. This page works out the monthly payment from the numbers on a lease quote: the price you agree, the residual value (what the lender says the car will be worth at the end), the money factor, the term, your down payment, fees and sales tax.

It also converts a money factor to an APR (multiply by 2400) and back, so you can compare a lease with a loan. To compare buying and leasing over the same years use [[lease-vs-buy]], to check a loan payment use [[car-loan]], and [[car-affordability]] shows whether the payment fits your income.

## How to use it

1. Type the sticker price (MSRP) and the price you agree to pay. If you do not negotiate, use the same number twice.
2. Type the residual value as a percent of the sticker price. It is on the quote.
3. Pick money factor or APR and type the rate. A money factor is a tiny number such as 0.0025.
4. Add the term in months, the cash down, fees and the sales tax percent.
5. Read the monthly payment, what is due at signing and the total cost. The working line shows the sums.

## What each setting does

- **Residual value**: a higher residual means the car loses less, so the payment is lower. It is set by the lender, not by you.
- **Money factor / APR**: the lease's interest. 0.0025 is 6% APR.
- **Cash down**: lowers the amount you lease, so the payment drops, but you lose it if the car is stolen or written off.
- **Roll the fees into the lease**: fees are added to what you lease and earn finance charge; unticked, you pay them at signing.
- **Sales tax**: charged on each monthly payment here.

## Worked example

Sticker price 35,000, agreed price 33,000, residual 60% (21,000), money factor 0.0025 (6% APR), 36 months, 2,000 down, 900 fees rolled in, tax 7%. Net cap cost is 31,900. Depreciation is 10,900, the finance charge is 4,761 over the term, so the payment before tax is 435.03. Tax adds 30.45 for 465.48 a month. At signing you pay 2,465.48, and the total over 36 months is 18,757.27, about 521 a month once the down payment is counted.

## FAQs

**Is a low payment the same as a good deal?** No. Compare the total cost and the average cost per month, not only the payment.

**Can I haggle the money factor?** Often the lender sets a base rate and the dealer may add to it. Ask for the base rate in writing.

**What if my quote says a different payment?** Quotes may include a security deposit, acquisition fee or a different tax rule. Use the quote for the final figure.

**Does it count mileage limits?** No. Going over the limit costs extra per mile; see [[lease-vs-buy]] for that.
