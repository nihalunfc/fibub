---
title: "How to price a job: labour, materials, deposit and a quote that holds"
summary: "How a job quote is built from labour and materials, where tax and discount go, how a deposit and balance are split, and how long a price should stay valid."
tools: [quote-maker, invoice-maker, large-order-quote, purchase-order-maker]
updated: 2026-12-06
sources:
  - "Tax is whatever rate you type. Rates and rules differ by country and goods, so check the official source (your tax office) before you rely on a total."
  - "Arithmetic only: hours x rate, quantity x price, percentages and dates, worked out in whole cents."
---

Pricing a job well means the customer knows what they will pay and you know you will be paid for the work. This article explains how a job quote is put together, for tradespeople, freelancers, tutors and anyone who sells a service plus parts. When the client says yes, turn the numbers into a bill with the [[invoice-maker]]. If you are selling bulk goods rather than a job, see [[large-order-quote]], and a buyer confirming an order can use the [[purchase-order-maker]].

## What it is

A quote is a written price for described work, held for a limited time. It has four moving parts.

**Labour** is hours times your hourly rate. **Materials** are quantity times unit price. Keeping them in two lists helps the client see what they pay for time and what for parts.

**Discount and tax.** A percentage discount comes off the combined subtotal first. Tax, if you charge it, is worked out on what remains:

total = (labour + materials - discount) + tax

**Deposit.** A deposit is a share of the final total, asked for before work starts. With a deposit of d percent, deposit = total x d / 100 and the balance after it is total - deposit. The tool caps d at 100 and rounds the deposit to whole cents.

**Valid until.** Prices move, so a quote says when it stops holding. The tool adds the number of days you type to the quote date.

## How to use it

1. Enter your business, the client and a short job name.
2. Set the quote number and date, and how many days the quote is valid.
3. Add labour lines (hours and rate) and material lines (quantity and unit price).
4. Type the tax rate, any discount and the deposit percent.
5. Edit the notes to say what is included and what is extra.
6. Download a PDF, Word file or image, or print it. Nothing is saved.

## A worked example

A tiling job dated 8 December 2026.

- Labour: 12 hours x 45.00 = **540.00**.
- Materials: 8 x 32.50 = 260.00 for tiles, plus 3 x 12.00 = 36.00 for grout, so **296.00**.
- Subtotal: 836.00. Tax at 10%: **83.60**. Total: **919.60**.
- Deposit at 25%: 229.90. Balance after the deposit: **689.70**.
- Valid for 30 days: until **7 January 2027**.

## Checked with the tools

The example was run through the quote maker's own code (`quoteTotals()` in `src/lib/docs/quote-maker.ts`). It gave labour 54000 cents, materials 29600, subtotal 83600, tax 8360, total 91960, deposit 22990, balance 68970 and valid-until 2027-01-07. All match the hand sums.

The chart varies the deposit percent from 0 to 100 for this job and plots the deposit and the balance after it. They always add up to 919.60.

<!-- fig:deposit -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 25 % the deposit is 229.9 and the balance 689.7; at 50 % each is 459.8; at 100 % the deposit is 919.6 and the balance 0." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Deposit and balance for a 919.60 job</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Deposit and balance for a 919.60 job</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0 %</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">20 %</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">40 %</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">60 %</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">80 %</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">100 %</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Deposit asked for</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Amount</text><line x1="180" x2="180" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="184" y="62" text-anchor="start" style="fill:var(--muted)">25 %</text><path d="M58 252L62.9 250.1L67.8 248.3L72.6 246.4L77.5 244.6L82.4 242.7L87.3 240.9L92.2 239L97 237.1L101.9 235.3L106.8 233.4L111.7 231.6L116.6 229.7L121.4 227.9L126.3 226L131.2 224.1L136.1 222.3L141 220.4L145.8 218.6L150.7 216.7L155.6 214.8L160.5 213L165.4 211.1L170.2 209.3L175.1 207.4L180 205.6L184.9 203.7L189.8 201.8L194.6 200L199.5 198.1L204.4 196.3L209.3 194.4L214.2 192.6L219 190.7L223.9 188.8L228.8 187L233.7 185.1L238.6 183.3L243.4 181.4L248.3 179.6L253.2 177.7L258.1 175.8L263 174L267.8 172.1L272.7 170.3L277.6 168.4L282.5 166.5L287.4 164.7L292.2 162.8L297.1 161L302 159.1L306.9 157.3L311.8 155.4L316.6 153.5L321.5 151.7L326.4 149.8L331.3 148L336.2 146.1L341 144.3L345.9 142.4L350.8 140.5L355.7 138.7L360.6 136.8L365.4 135L370.3 133.1L375.2 131.3L380.1 129.4L385 127.5L389.8 125.7L394.7 123.8L399.6 122L404.5 120.1L409.4 118.3L414.2 116.4L419.1 114.5L424 112.7L428.9 110.8L433.8 109L438.6 107.1L443.5 105.3L448.4 103.4L453.3 101.5L458.2 99.7L463 97.8L467.9 96L472.8 94.1L477.7 92.2L482.6 90.4L487.4 88.5L492.3 86.7L497.2 84.8L502.1 83L507 81.1L511.8 79.2L516.7 77.4L521.6 75.5L526.5 73.7L531.4 71.8L536.2 70L541.1 68.1L546 66.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 66.2L62.9 68.1L67.8 70L72.6 71.8L77.5 73.7L82.4 75.5L87.3 77.4L92.2 79.2L97 81.1L101.9 83L106.8 84.8L111.7 86.7L116.6 88.5L121.4 90.4L126.3 92.2L131.2 94.1L136.1 96L141 97.8L145.8 99.7L150.7 101.5L155.6 103.4L160.5 105.3L165.4 107.1L170.2 109L175.1 110.8L180 112.7L184.9 114.5L189.8 116.4L194.6 118.3L199.5 120.1L204.4 122L209.3 123.8L214.2 125.7L219 127.5L223.9 129.4L228.8 131.3L233.7 133.1L238.6 135L243.4 136.8L248.3 138.7L253.2 140.5L258.1 142.4L263 144.3L267.8 146.1L272.7 148L277.6 149.8L282.5 151.7L287.4 153.5L292.2 155.4L297.1 157.3L302 159.1L306.9 161L311.8 162.8L316.6 164.7L321.5 166.5L326.4 168.4L331.3 170.3L336.2 172.1L341 174L345.9 175.8L350.8 177.7L355.7 179.6L360.6 181.4L365.4 183.3L370.3 185.1L375.2 187L380.1 188.8L385 190.7L389.8 192.6L394.7 194.4L399.6 196.3L404.5 198.1L409.4 200L414.2 201.8L419.1 203.7L424 205.6L428.9 207.4L433.8 209.3L438.6 211.1L443.5 213L448.4 214.8L453.3 216.7L458.2 218.6L463 220.4L467.9 222.3L472.8 224.1L477.7 226L482.6 227.9L487.4 229.7L492.3 231.6L497.2 233.4L502.1 235.3L507 237.1L511.8 239L516.7 240.9L521.6 242.7L526.5 244.6L531.4 246.4L536.2 248.3L541.1 250.1L546 252" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Deposit</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="150.4" y="40" style="fill:var(--muted)">Balance after deposit</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The tiling quote (labour 540.00, materials 296.00, 10% tax, total 919.60) with the deposit percent run from 0 to 100 through quoteTotals(). The two lines always add up to the total; at 25% they read 229.90 and 689.70, as in the worked example.</figcaption></figure>
<!-- /fig:deposit -->

## Where it is used

- **Home repairs and trades.** Plumbers, painters and electricians split time from parts.
- **Freelance work.** Design or editing jobs priced by hours with a start deposit.
- **Events.** A caterer or photographer quotes by item and holds a date with a deposit.
- **Workshops and repairs.** A bike or phone repair shop lists the part and the fitting time separately.

## Common mistakes

- **Leaving out the expiry.** Without a valid-until date, a customer can ask for last month's price next year.
- **Hiding what is extra.** Write in the notes what is not included, such as removing old tiles or disposal.
- **Taxing before the discount.** The tool takes the discount first. Do the same by hand, then check the official source for how your tax office wants it shown.
- **Quoting hours you cannot keep.** Add a margin for surprises, or say that extra work is quoted separately.

## Questions people ask

**How big a deposit is normal?** There is no fixed figure. It often covers the materials you must buy up front, so work out what you will spend before the first day.

**Should I say quote or estimate?** A quote is usually a fixed price; an estimate is a best guess. Say which in the notes.

**Is a quote legally binding?** It depends on your country and your wording. Check the official source for consumer rules where you work.
