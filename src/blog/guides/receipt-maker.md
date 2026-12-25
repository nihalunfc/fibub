---
title: "What a proper sales receipt must show, and how change is worked out"
summary: "What belongs on a sales receipt, why totals are counted in whole cents, how tax after discount works, and how change or a balance still due is found."
tools: [receipt-maker, invoice-maker, rent-receipt-maker, number-to-words]
updated: 2026-12-06
sources:
  - "Tax is whatever rate you type. Rates and rules differ by country and goods, so check the official source (your tax office) before you rely on a total."
  - "Arithmetic only: totals are sums and percentages worked out in whole cents. No outside rates."
---

A receipt is the small piece of paper that settles an argument later: who was paid, how much, when and for what. This article explains what a good receipt holds and how its numbers are built, for market sellers, freelancers, small shops and anyone who hands over goods for cash. If the customer has not paid yet, the right paper is a bill, so look at the [[invoice-maker]]. A landlord confirming rent can use the [[rent-receipt-maker]], and the [[number-to-words]] tool writes an amount in words for cheques and formal notes.

## What it is

A receipt records a payment that has already happened. An invoice asks for money; a receipt says money arrived. Most places expect a receipt to show the same few facts:

- who sold (name and address), and who paid if it matters
- a receipt number and a date
- each item with a quantity and price
- the tax, if any, and the total
- how it was paid, with a reference such as the last 4 digits of a card

**The sums.** Each line is quantity times unit price. Add the lines for the **subtotal**. A discount in percent comes off the subtotal first. Tax is then worked out on what is left:

total = (subtotal - discount) + tax, where tax = (subtotal - discount) x rate / 100

**Whole cents.** Computers store 0.1 + 0.2 as 0.30000000000000004. A receipt cannot show that, so the tool counts money in whole cents (4211 cents, not 42.11 dollars) and rounds once, at the tax line. That keeps the printed numbers adding up to the printed total.

**Change and balance.** If you type an amount paid that is higher than the total, the gap is **change**. If it is lower, the gap is the **balance due**. Leave it empty and the receipt means "paid in full".

## How to use it

1. Type your business name and address in the seller boxes. The customer can stay empty for a shop sale.
2. Check the receipt number and date. The **next receipt number** button raises the last digits and keeps leading zeros, so R-0099 becomes R-0100.
3. Choose **Paid by** and add a reference if it helps matching a card slip.
4. Add each item with a quantity and a unit price.
5. Type a tax rate and discount if they apply. Enter **Amount paid** only if it differs from the total.
6. Download a PDF, Word file or image, or print. Nothing is stored, so save before you leave.

## A worked example

A customer buys 2 bags of coffee beans at 14.50 and a mug at 9.99, with 8% tax, and hands over 50.00.

- Lines: 2 x 14.50 = 29.00 and 1 x 9.99 = 9.99. Subtotal **38.99**.
- Tax: 38.99 x 8 / 100 = 3.1192, rounded to **3.12**.
- Total: 38.99 + 3.12 = **42.11**.
- Change: 50.00 - 42.11 = **7.89**.

If the customer paid only 40.00, the receipt would show a **balance due** of 2.11 instead.

## Checked with the tools

The numbers above were run through the receipt maker's own code (`receiptTotals()` in `src/lib/docs/receipt-maker.ts`, which uses the invoice maker's `calc()`). It returned 3899, 312 and 4211 cents, and a change of 789 cents, matching the hand sums. No difference was found.

The chart sweeps the amount handed over from 0.00 to 60.00 for the same basket. Below the total, the line is negative and shows the balance still due; above it, the line is positive and shows the change given.

<!-- fig:change -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Handing over 0 leaves -42.11 due, 40 leaves -2.11 due, 50 gives 7.89 change and 60 gives 17.89 change on the 42.11 basket." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Change given or balance due</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Change given or balance due</text><line x1="58" x2="546" y1="218.5" y2="218.5" style="stroke:var(--line)"/><text x="52" y="222.5" text-anchor="end" style="fill:var(--muted)">-40</text><line x1="58" x2="546" y1="156.3" y2="156.3" style="stroke:var(--line)"/><text x="52" y="160.3" text-anchor="end" style="fill:var(--muted)">-20</text><line x1="58" x2="546" y1="94.2" y2="94.2" style="stroke:var(--line)"/><text x="52" y="98.2" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="139.3" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="220.7" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="464.7" y="251" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Amount handed over</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Change (+) or balance due (-)</text><line x1="58" x2="546" y1="94.2" y2="94.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="89.2" text-anchor="end" style="fill:var(--muted)">paid exactly</text><line x1="400.5" x2="400.5" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="404.5" y="44" text-anchor="start" style="fill:var(--muted)">total 42.11</text><path d="M58 225L66.1 221.9L74.3 218.8L82.4 215.7L90.5 212.6L98.7 209.5L106.8 206.4L114.9 203.3L123.1 200.2L131.2 197L139.3 193.9L147.5 190.8L155.6 187.7L163.7 184.6L171.9 181.5L180 178.4L188.1 175.3L196.3 172.2L204.4 169.1L212.5 166L220.7 162.9L228.8 159.8L236.9 156.6L245.1 153.5L253.2 150.4L261.3 147.3L269.5 144.2L277.6 141.1L285.7 138L293.9 134.9L302 131.8L310.1 128.7L318.3 125.6L326.4 122.5L334.5 119.4L342.7 116.2L350.8 113.1L358.9 110L367.1 106.9L375.2 103.8L383.3 100.7L391.5 97.6L399.6 94.5L407.7 91.4L415.9 88.3L424 85.2L432.1 82.1L440.3 79L448.4 75.8L456.5 72.7L464.7 69.6L472.8 66.5L480.9 63.4L489.1 60.3L497.2 57.2L505.3 54.1L513.5 51L521.6 47.9L529.7 44.8L537.9 41.7L546 38.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The coffee and mug basket (total 42.11 with 8% tax), with the amount handed over run from 0 to 60 through the receipt maker's own receiptTotals(). Below the total the line shows what is still owed; above it, the change. The slope is 1 because every extra coin moves the answer by exactly that coin.</figcaption></figure>
<!-- /fig:change -->

## Where it is used

- **Market stalls and pop-ups.** A numbered receipt per sale makes the end-of-day cash count easy to check.
- **Freelancers.** Proof that an invoice was paid, with the method and reference.
- **Second-hand sales.** Both sides keep a record of the item, price and date.
- **Clubs and classes.** Fees paid in cash get a written confirmation.

## Common mistakes

- **Taxing the wrong amount.** The discount comes off first, then tax is added on the smaller number. Taxing the full subtotal overcharges.
- **Typing the paid amount as the total.** Leave the box empty for "paid in full". A figure there is what was handed over.
- **Reusing receipt numbers.** A gap or a repeat makes the books hard to audit. Use the next-number button.
- **Assuming one tax rate fits everything.** Some goods have different rates or none. Check the official source, your tax office, for the rule that applies to you.

## Questions people ask

**Does a receipt need my tax registration number?** In some countries a business receipt must carry one; in others not. Check the official source for your country and add it to the notes if required.

**How long should I keep receipts?** Record-keeping periods differ by country and by use. Your tax office publishes the rule.

**Why is my total one cent off a till slip?** Some tills round each line instead of the final tax. The tool rounds once on the tax line, so a basket with many items can differ by a cent.
