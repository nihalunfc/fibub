---
name: Receipt maker
num: 3771
shelf: documents
code: T1611
section: templates
title: "Receipt maker: free sales receipt template with tax, paid by and change, PDF or Word"
summary: "Make a sales receipt with seller, customer, items, tax, how it was paid and the change given. Download a PDF, Word file or image, or print it. Nothing is uploaded."
status: live
ads: false
order: 3771
icon: pencil
works: offline
updated: 2026-12-08
related: [invoice-maker, rent-receipt-maker, number-to-words, purchase-order-maker, bill-of-sale-maker, credit-note-maker]
sources:
  - "Tax is whatever rate you type. Rates and rules differ by country and goods, so check the official source (your tax office) before you rely on a total."
flow:
  - { icon: pencil, label: "Fill in" }
  - { icon: calculator, label: "Add items" }
  - { icon: download, label: "Download" }
---

## What it does

A receipt is proof that a payment was made. This page builds one as you type: who sold, who paid, what was bought, the tax, how it was paid (cash, card, transfer) and any change or balance still due. The totals are worked out in whole cents so they never drift by a penny.

Nothing is uploaded or stored; reload the page and it is gone, so download or print first. When the customer has not paid yet, use the [[invoice-maker]] instead. For a landlord's rent proof, the [[rent-receipt-maker]] fits better, and [[number-to-words]] writes an amount out in words.

## How to use it

1. Enter your business name and address. The customer is optional for a shop sale.
2. Set the receipt number and date. **Use the next receipt number** raises the last digits and keeps the zeros (R-0099 becomes R-0100).
3. Pick how it was paid and add a reference such as the last 4 digits of a card or a cheque number.
4. Add each item with a quantity and a unit price.
5. Type a tax rate and discount if they apply. Leave **Amount paid** empty if the customer paid in full, or type what was handed over.
6. Press PDF, Word or Image, or Print.

## What each setting does

- **Tax rate %**: leave empty or 0 for no tax. The rate is applied to the goods after the discount. There are no built-in rates, because they differ by place and goods; check the official source (your tax office).
- **Discount %**: taken off the subtotal before tax.
- **Amount paid**: if higher than the total, the difference shows as **Change**. If lower, the rest shows as **Balance due**. Empty means paid in full.
- **Paid by** and **Reference**: printed on the receipt so both sides can match it to a card slip or bank line.
- **Currency**: changes the symbol and number grouping (lakh style for rupees).

## Worked example

A customer buys 2 bags of coffee beans at 14.50 and a mug at 9.99. Subtotal 38.99. With 8% tax: 3.12 (3.1192 rounded). Total 42.11. They hand over 50.00, so the change is 7.89.

## FAQs

**Is this receipt legally valid?** A receipt is valid when it shows the seller, date, goods and amount. Some places require a tax registration number or a numbered series for businesses; check the official source for your country.

**Can I put a logo on it?** Not in this version. Use the [[invoice-maker]] when you need a logo.

**Is anything saved?** No. Download or print before you leave.

**Why is there no tax preset?** Rates change and differ by goods, so you type the one that applies to you.
