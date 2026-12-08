---
title: "What a credit note is, and when to issue one instead of a refund"
seoTitle: "What is a credit note? When to use one instead of a refund"
summary: "What a credit note says, why it repeats the tax, when it beats a new invoice or a plain refund, and how to match it to the invoice it corrects."
tools: [credit-note-maker, invoice-maker, receipt-maker, quote-maker]
updated: 2026-12-08
sources:
  - "Standard bookkeeping practice and the same sums as the Invoice maker. Tax rates in the example are common standard rates, not live-checked (2026-12-08). When a credit note must be issued and how tax is adjusted differ by country: check the official source (for example CRA, HMRC) or your accountant."
---

Sooner or later a customer pays too much, sends goods back or cancels a job, and the invoice you sent is now wrong. You should not tear it up. You send a credit note. The [[credit-note-maker]] builds one from your details and the same sums as the [[invoice-maker]]; the [[receipt-maker]] covers the refund itself and the [[quote-maker]] the next job.

## What it is

A credit note is a document that **reduces** what a customer owes you, or records that you owe them money. It refers to one earlier invoice and keeps the audit trail clean: the invoice stays as it was, and the credit note shows the correction.

It usually carries: your details and the customer's, a credit note number of its own, a date, the number and date of the invoice it relates to, the items credited with quantity and price, the **tax credited**, a total, a reason, and how the money is settled.

The tax matters. If the invoice charged 13% tax on a chair, the credit note takes back 13% too. The tax you reported on the invoice is reduced by the same amount, which is why a credit note must use the original rate and why accountants like seeing it rather than a plain refund.

It differs from a **refund**, which is money moving. A credit note can end in a refund to the original payment method, a bank transfer, a cheque or cash, or it can stay as a **credit on the account** the customer uses on the next order, or be taken off the next invoice.

## Credit note, debit note or new invoice?

A **debit note** is the opposite: it asks the customer for more money, for example a price rise or extra work found later. A **new invoice** is better when nothing was ever sent. If a whole invoice was wrong, many businesses cancel it with a credit note for the full amount and issue a fresh, correct invoice, so the paper trail shows exactly what changed and when.

## How to use it

1. Enter your details and the customer's.
2. Type the new credit note number and date.
3. Add the original invoice number and date.
4. List the items, with quantities and prices as positive numbers.
5. Choose the tax to match the invoice.
6. Pick the reason and how it is settled, then download a PDF or Word file, or print.

## A worked example

Invoice 1042 sold 4 chairs at $120.00 plus 13% HST: 4 x $120.00 = $480.00, HST $62.40, total **$542.40**. Two chairs arrive damaged and come back.

- Credit: 2 x $120.00 = $240.00.
- HST at 13%: $31.20.
- Credit note total: **$271.20**, reason "Item damaged or faulty", settled by refund to the original payment method.
- Still owed on the invoice: $542.40 - $271.20 = $271.20, which is 2 chairs plus tax.

## Checked with the tools

The sums run on the same `calc()` function as the Invoice maker (`src/lib/docs/invoice.ts`), used by the credit note code (`src/lib/docs/credit-note-maker.ts`). Run in Node, 4 chairs gave $542.40, 2 chairs gave $271.20 with an HST line of $31.20, and the amount in words read "Two Hundred Seventy-One Dollars and 20/100". The chart credits 0 to 4 chairs and plots the credit and what remains owed, which always add to $542.40.

<!-- fig:credit-left -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The invoice totals $542.40. Crediting 2 chairs is a credit note for $271.20, leaving $271.20 owed; crediting all 4 leaves nothing." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Invoice of 4 chairs at $120 + 13% HST: what is left after a credit</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Invoice of 4 chairs at $120 + 13% HST: what is left after a credit</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Chairs credited</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Amount ($)</text><path d="M58 272L180 221.8L302 171.7L424 121.5L546 71.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 71.3L180 121.5L302 171.7L424 221.8L546 272" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Credit note total</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 3"/><text x="222.4" y="40" style="fill:var(--muted)">Still owed on the invoice</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The credit note total (solid) and what is still owed on the original invoice (dashed) as chairs are credited, using the same sums as the Invoice maker (calc() in src/lib/docs/invoice.ts). Because the tax is repeated at the same rate, the two always add up to the invoice total of $542.40.</figcaption></figure>
<!-- /fig:credit-left -->

## Where it is used

- **Shops and online stores.** Returns and price adjustments.
- **Freelancers.** A cancelled or shortened job after the invoice went out.
- **Suppliers.** Correcting a delivery that was short or damaged.
- **Landlords and services.** Giving back an overcharge without a messy re-issue.

## Common mistakes

- **Using negative prices as well as a credit title.** That double-flips the sign; type positive prices on the tool.
- **Changing the tax rate.** Use the rate on the original invoice.
- **No reference to the invoice.** Always say which invoice it corrects.
- **Reusing the invoice number.** A credit note has its own series.
- **Refunding without any paper.** Keep the note with the invoice for your records.

## Questions people ask

**Can a credit note be bigger than the invoice?** Not normally. If the customer is owed more, check the sums.

**Is it a legal document?** It is a business record. Check the official source or your accountant for your country's rules.

**Do I send it to the customer?** Yes, and keep a copy with the invoice.
