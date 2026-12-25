---
title: "When does refinancing a mortgage actually pay off?"
summary: "How a lower rate, a new term and closing costs combine, why the break-even month matters, and when stretching the loan out costs more in total."
tools: [refinance-calculator, mortgage-calculator, home-loan-prepayment-calculator, rent-vs-buy]
updated: 2026-12-08
sources:
  - "Standard level-payment formula; Canada mode compounds the rate twice a year. No outside rates: all rates and costs are your own inputs."
  - "Canadian prepayment penalties (three months' interest or the interest rate differential): general description; the FCAC page was not re-opened on 2026-12-08. Check the official source and your contract."
---

A lower rate looks like free money, but a refinance has a price: fees, sometimes a penalty, and often a longer loan. This guide explains how to weigh them. The [[refinance-calculator]] does the sums; the [[mortgage-calculator]] shows your current payment; and the [[home-loan-prepayment-calculator]] shows an alternative, paying the existing loan down faster.

## What it is

Refinancing means replacing your mortgage with a new one, usually to get a lower rate, change the term or take cash out. The new loan pays off the old one, so you start again with new terms.

Two numbers decide whether it is worth it.

**The payment.** For a loan L, monthly rate i and n monthly payments, the payment is L × i ÷ (1 − (1 + i)^−n). A lower rate or a longer n lowers it.

**The break-even month.** The costs of refinancing (fees, appraisal, legal, any penalty on the old loan) are paid at the start. The monthly saving pays them back slowly. Break-even is **costs ÷ monthly saving**. Before that month, you are behind; after it, you are ahead, as long as you still have the loan.

A trap is the term. If you have 20 years left and refinance into a new 30-year loan, the payment drops even at the same rate, because you are borrowing for ten extra years. That can cost far more interest in total.

## How to use it

1. Type the balance, current rate and years left.
2. Type the new rate and term.
3. Type closing costs and any penalty for ending the old loan.
4. Choose whether to add the costs to the new loan.
5. Read the new payment, the break-even month and the total over the loan.
6. Try a shorter new term to see the trade-off.

## A worked example

You owe 300,000 at 7% with 25 years left, so you pay 2,120.34 a month. A new 25-year loan at 5.5% costs 1,842.26, which is **278.08 less** each month. Closing costs are 4,000, paid in cash.

- Break-even: 4,000 ÷ 278.08 = 14.4, so **month 15**.
- Total of all payments: 636,101 with the current loan against 552,679 + 4,000 = 556,679 with the new one, so about **79,400 saved** after costs.

Now try a 30-year new loan at the same 5.5%: the payment is 1,703.37, lower again, but the total saved shrinks to about **18,900**, because five extra years of interest eat most of the gain.

## Checked with the tools

Every number above came from the tool's own code (`src/lib/everyday/refinance-calculator.ts`, function `refinance()`) in Node: 2,120.34, 1,842.26, 278.08, month 15, 79,423 and, for the 30-year loan, 1,703.37 and 18,889. The chart plots the running balance of the 25-year refinance: starting 4,000 behind, then rising 278.08 a month.

<!-- fig:breakeven -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The 25-year refinance saves 278.08 a month and breaks even in month 15." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where you stand after refinancing</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where you stand after refinancing</text><line x1="58" x2="546" y1="220.4" y2="220.4" style="stroke:var(--line)"/><text x="52" y="224.4" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="144.7" y2="144.7" style="stroke:var(--line)"/><text x="52" y="148.7" text-anchor="end" style="fill:var(--muted)">1e+4</text><line x1="58" x2="546" y1="69.1" y2="69.1" style="stroke:var(--line)"/><text x="52" y="73.1" text-anchor="end" style="fill:var(--muted)">2e+4</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Months after refinancing</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Saved so far minus 4,000 costs</text><line x1="58" x2="546" y1="220.4" y2="220.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="215.4" text-anchor="end" style="fill:var(--muted)">break-even line</text><line x1="180" x2="180" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="184" y="62" text-anchor="start" style="fill:var(--muted)">month 15</text><path d="M58 250.6L66.1 248.5L74.3 246.4L82.4 244.3L90.5 242.2L98.7 240.1L106.8 238L114.9 235.9L123.1 233.8L131.2 231.7L139.3 229.6L147.5 227.5L155.6 225.4L163.7 223.3L171.9 221.2L180 219.1L188.1 217L196.3 214.9L204.4 212.8L212.5 210.7L220.7 208.6L228.8 206.5L236.9 204.4L245.1 202.3L253.2 200.1L261.3 198L269.5 195.9L277.6 193.8L285.7 191.7L293.9 189.6L302 187.5L310.1 185.4L318.3 183.3L326.4 181.2L334.5 179.1L342.7 177L350.8 174.9L358.9 172.8L367.1 170.7L375.2 168.6L383.3 166.5L391.5 164.4L399.6 162.3L407.7 160.2L415.9 158.1L424 156L432.1 153.9L440.3 151.8L448.4 149.7L456.5 147.5L464.7 145.4L472.8 143.3L480.9 141.2L489.1 139.1L497.2 137L505.3 134.9L513.5 132.8L521.6 130.7L529.7 128.6L537.9 126.5L546 124.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 250.6L66.1 247.5L74.3 244.3L82.4 241.2L90.5 238L98.7 234.9L106.8 231.7L114.9 228.6L123.1 225.4L131.2 222.2L139.3 219.1L147.5 215.9L155.6 212.8L163.7 209.6L171.9 206.5L180 203.3L188.1 200.2L196.3 197L204.4 193.9L212.5 190.7L220.7 187.6L228.8 184.4L236.9 181.2L245.1 178.1L253.2 174.9L261.3 171.8L269.5 168.6L277.6 165.5L285.7 162.3L293.9 159.2L302 156L310.1 152.8L318.3 149.7L326.4 146.5L334.5 143.4L342.7 140.2L350.8 137.1L358.9 133.9L367.1 130.8L375.2 127.6L383.3 124.4L391.5 121.3L399.6 118.1L407.7 115L415.9 111.8L424 108.7L432.1 105.5L440.3 102.4L448.4 99.2L456.5 96.1L464.7 92.9L472.8 89.8L480.9 86.6L489.1 83.4L497.2 80.3L505.3 77.1L513.5 74L521.6 70.8L529.7 67.7L537.9 64.5L546 61.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">5.5%, 25 years</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">5.5%, 30 years</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From refinance() in the refinance calculator: 300,000 at 7% with 25 years left against 5.5%. Lines show monthly payment savings minus the 4,000 paid in cash. The 30-year line climbs faster (payment 1703.37) but, over the whole loan, saves only about 18,889 against 79,423.</figcaption></figure>
<!-- /fig:breakeven -->

## Where it is used

- **Homeowners** when rates fall or a fixed term ends.
- **Borrowers who want to drop insurance** once they have 20% equity.
- **People consolidating debt** into the mortgage, though that turns short-term debt into a loan secured on the home.

## Common mistakes

- **Ignoring the penalty.** In Canada, ending a fixed-rate mortgage early can cost several thousand; get the lender's exact figure.
- **Comparing payments, not totals.** Always compare total cost as well.
- **Planning to move soon.** If you will sell before the break-even month, you lose.
- **Forgetting to restart the clock.** A new 30-year term resets your payoff date.

## Questions people ask

**How much lower should the rate be?** There is no rule. What matters is whether you break even before you move or the loan ends.

**Should I roll the costs into the loan?** It saves cash now but you pay interest on the costs for years.

**Does the lender's figure match?** It can differ by a few dollars from the tool because of rounding and dates.
