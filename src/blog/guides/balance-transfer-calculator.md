---
title: "How a balance transfer works: the fee, the 0% months and what comes after"
seoTitle: "How does a balance transfer work? Fees and promo rates"
summary: "How credit card balance transfers work, why the fee is paid up front, how long a 0% promo must last to pay off, and what happens to the balance when it ends."
tools: [balance-transfer-calculator, credit-card-payoff, debt-snowball, loan-comparison]
updated: 2026-12-06
sources:
  - "Fibub's own arithmetic: each month interest = balance × APR ÷ 12, then the payment is taken off. The transfer fee is a percentage added to the moved balance. Real card terms (fee, promo length, rate after the promo, how late payments are treated) are in the card company's offer: check the official source."
---

A balance transfer offer looks simple: move your card debt, pay 0% for a while. The catch is in the details, a fee charged on day one and a higher rate waiting when the promo ends, and whether the deal pays depends on how fast you can clear the balance. This article explains the moving parts so the numbers in the balance transfer calculator make sense. It is general education, not financial advice; card terms differ, so check the official source for any offer you are given. To plan paying off a single card month by month, use the [[credit-card-payoff]] planner; with several debts, try the [[debt-snowball]]; and to weigh a personal loan against the transfer, open [[loan-comparison]].

## What it is

A **balance transfer** moves what you owe on one credit card to another card, usually a new one. Three numbers decide whether it helps:

- **The transfer fee**, a percentage of the amount moved (often 3% to 5%). It is added to the new balance straight away, so you start owing more than before.
- **The promo APR and its length**, a low or 0% yearly rate for a set number of months.
- **The go-to rate**, the APR that applies to whatever is left when the promo ends. It is often as high as, or higher than, your old card's rate.

Card interest is charged monthly. The calculator uses the usual simple model:

interest this month = balance × APR ÷ 12 (with APR as a decimal)

then takes off your payment. On 3,200 at 24.99%, the first month's interest is 3,200 × 0.2499 ÷ 12 = **66.64**. A 4% fee on the same 3,200 is 128, or roughly two months of that interest. That is the whole idea of the **break-even month**: the first month in which the interest you have saved by moving is bigger than the fee you paid.

The other key number is **what is left when the promo ends**. At 0%, every payment goes straight to the balance, so after *m* promo months you owe (balance + fee) − m × payment. Whatever is left then starts collecting the go-to rate.

## How to use it

1. Under **Your card now**, type the **Balance to move**, the **Current card APR (%)** and the **Monthly payment** you can afford. The same payment is used in both plans so the comparison is fair.
2. Under **The transfer offer**, type the **Transfer fee (% of balance)**, the **Promo APR (%)**, the **Promo length (months)** and the **Rate after the promo (%)**.
3. Read the headline: what the transfer saves or costs.
4. Compare the table: starting balance, months to pay off, interest, fee and total cost for each plan.
5. Check the break-even line and the balance left when the promo ends.
6. Press **Download month-by-month (CSV)** to see every month, or **Copy result** to keep the summary.

## A worked example

You owe **3,200** on a card at **24.99%** and can pay **150 a month**. An offer charges a **4% fee**, then **0% for 15 months**, then **26.99%**.

- **Keep the card:** it takes **29 months** and **1,075.75** in interest.
- **Transfer:** the fee is 3,200 × 4% = 128, so you start at **3,328**. After 15 payments at 0% you have paid 2,250 and still owe 3,328 − 2,250 = **1,078.00**. At 26.99% that takes 8 more months, **23 months** in all, with **111.11** of interest.
- **Total cost:** 111.11 + 128 = **239.11**, against 1,075.75. The transfer saves **836.64** and pulls ahead in **month 2**.

Now shorten the promo to **6 months**. You owe 2,428.00 when it ends, the payoff takes 27 months, interest is 625.05 and the total cost is 753.05: still cheaper, but the saving drops to 322.70.

## Checked with the tools

The tool keeps its maths inside its page file, `src/tools/balance-transfer-calculator/Tool.astro`, so the script `scripts/blog-figures/balance-transfer-calculator-guide.mjs` copies its `sim()` function and break-even loop line for line and runs them in Node. It reproduced every figure above, and then re-ran the same example for promo lengths from 0 to 24 months.

<!-- fig:promo -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="With no promo the transfer costs 1461.33; with 6 months 753.05; with 15 months 239.11; keeping the card costs 1075.75." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Moving 3,200 at 150 a month: cost by promo length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Moving 3,200 at 150 a month: cost by promo length</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="170.9" y2="170.9" style="stroke:var(--line)"/><text x="52" y="174.9" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="107.8" y2="107.8" style="stroke:var(--line)"/><text x="52" y="111.8" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="44.6" y2="44.6" style="stroke:var(--line)"/><text x="52" y="48.6" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="159.7" x2="159.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="159.7" y="251" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="261.3" x2="261.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="261.3" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="363" x2="363" y1="234" y2="238" style="stroke:var(--muted)"/><text x="363" y="251" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="464.7" x2="464.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="464.7" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Months at 0% (promo length)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total cost: fee + interest</text><line x1="58" x2="546" y1="98.2" y2="98.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="93.2" text-anchor="end" style="fill:var(--muted)">Keep the card at 24.99%</text><path d="M58 49.5L78.3 68L98.7 84.8L119 100.2L139.3 114.3L159.7 127.2L180 138.9L200.3 149.6L220.7 159.2L241 168L261.3 175.8L281.7 182.9L302 189.2L322.3 194.7L342.7 199.6L363 203.8L383.3 207.4L403.7 210.4L424 212.9L444.3 214.8L464.7 216.3L485 217.2L505.3 217.8L525.7 217.8L546 217.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Total cost of moving a 3,200 balance (4% fee, 0% promo, then 26.99%) for promo lengths of 0 to 24 months, paying 150 a month, against the interest of keeping the card at 24.99%. Our own example, worked out with the code copied from the tool.</figcaption></figure>
<!-- /fig:promo -->

With no promo at all, the transfer costs 1,461.33, more than staying put, because you pay the fee and a higher rate. A 3-month promo brings it to 1,059.50, only just under the 1,075.75 of keeping the card. From about 22 months on, the whole 3,328 is paid inside the promo and the cost falls to little more than the 128 fee.

## Where it is used

- **Household budgeting.** Families clearing a card after a big expense use the promo months as a deadline.
- **Debt advice.** Credit counsellors compare a transfer with a consolidation loan or a payment plan.
- **Teaching interest.** The fee-versus-interest trade-off is a clear lesson in how APR adds up month by month.

## Common mistakes

- **Ignoring the fee.** A 5% fee on a short promo can wipe out the saving. Always compare total cost, not just the rate.
- **Paying only the minimum.** The balance left when the promo ends then meets the go-to rate. Work out the payment that clears it in time: (balance + fee) ÷ promo months.
- **Spending on the new card.** New purchases may carry a different rate, and payments may go to the cheaper balance first.
- **Missing a payment.** Many offers end the promo rate after one late payment. Set up an automatic payment.
- **Closing the old card in a rush.** It can affect your credit history in some countries; check the official source for how credit scores work where you live.

## Questions people ask

**How much should I pay each month to clear it during the promo?** Divide the starting balance, fee included, by the promo months. For 3,328 over 15 months that is about 222 a month.

**Is a balance transfer the same as a consolidation loan?** No. A loan has a fixed rate and end date. A transfer is cheaper only while the promo lasts.

**Does a 0% promo mean no interest at all?** At 0%, yes, during the promo, as long as you keep to the card's terms. Interest starts on what is left once it ends.
