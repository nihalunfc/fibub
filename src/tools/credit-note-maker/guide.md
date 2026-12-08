---
name: Credit note maker
num: 4169
shelf: documents
code: T1869
section: templates
title: "Credit note maker: free credit note PDF or Word against an invoice"
seoTitle: "Credit note maker: free credit note PDF or Word"
seoDescription: "Make a credit note against an invoice with items, tax, reason and refund method. Download a PDF or Word file or print it. Nothing is uploaded."
summary: "Make a credit note that cancels or reduces an invoice: items, tax, reason and how the customer is repaid. Download a PDF or Word file, or print it. Nothing is uploaded."
status: live
ads: false
order: 4169
icon: pencil
works: offline
updated: 2026-12-08
related: [invoice-maker, receipt-maker, quote-maker, number-to-words]
sources:
  - "Layout and tax sums are shared with the Invoice maker. Common standard tax rates in the presets were not live-checked (2026-12-08). Rules on when a credit note must be issued and how tax is adjusted differ by country: check the official source (for example CRA, HMRC) or your accountant."
flow:
  - { icon: pencil, label: "Fill in" }
  - { icon: percent, label: "Add tax" }
  - { icon: download, label: "Download" }
---

## What it does

A credit note is the document you send when a customer should pay less than an invoice said: goods came back, a price was wrong, a job was cancelled. It lists what is being credited, repeats the tax so it cancels exactly, says why, and says how the customer gets the money back.

Fill in your details, the customer, the invoice number and date it refers to, the items and the tax. The note builds as you type and you can save it as a PDF or Word file, or print it. It uses the same sums as [[invoice-maker]] so the tax matches, and is a good pair with [[receipt-maker]] for the refund and [[quote-maker]] for the next job.

## How to use it

1. Fill in your details and the customer's.
2. Type the credit note number, today's date, and the number and date of the original invoice.
3. Add the items being credited (quantity and price each, as positive numbers).
4. Pick the tax to match the original invoice.
5. Choose the reason and how it is settled, then download.

## What each setting does

- **Original invoice number and date**: printed as "Against invoice" so both documents can be matched.
- **Tax**: use the same name and rate as the invoice; each item can carry its own rate.
- **Reason**: one of the usual ones, with a box for more detail.
- **How it is settled**: refund to the payment method, bank transfer, cheque, cash, credit left on the account, or taken off the next invoice.
- **Download**: PDF keeps the layout; Word is a plainer editable file.

## Worked example

Invoice 1042 charged 4 chairs at $120.00 plus 13% HST. Two chairs come back. Credit: 2 x $120.00 = $240.00, HST 13% = $31.20, total credit $271.20, reason "Goods returned", settled by refund to the original payment method.

## FAQs

**Is a credit note the same as a refund?** No. The credit note is the paper record; the refund is the money, which may instead stay as credit on the account.

**Should amounts be negative?** The note shows them as a credit to the customer, so type positive prices. The title and "Total credit" make the direction clear.

**Can I make one without an invoice?** Yes, leave the invoice fields blank, but accountants prefer a reference.

**Does it follow my country's rules?** It shows the usual fields. Check the official source or your accountant for tax adjustments.
