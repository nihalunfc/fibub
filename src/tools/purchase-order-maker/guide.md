---
name: Purchase order maker
num: 3756
shelf: documents
code: T1559
section: templates
title: "Purchase order maker: free purchase order (PO) template with tax and shipping, PDF or Word"
summary: "Make a purchase order with buyer, supplier, PO number, items, tax, discount, shipping and terms. Download a PDF, Word file or image, or print it. Nothing is uploaded."
status: live
ads: false
order: 3756
icon: pencil
works: offline
updated: 2026-12-08
related: [invoice-maker, large-order-quote, number-to-words, mail-merge, packing-slip-maker, work-order-maker]
sources:
  - "Tax is whatever rate you type. Rates and rules differ by country and goods, so check the official source (your tax office) before you rely on a total."
flow:
  - { icon: pencil, label: "Fill in" }
  - { icon: calculator, label: "Add items" }
  - { icon: download, label: "Download" }
---

## What it does

A purchase order (PO) is the document a buyer sends a supplier to say exactly what they want to buy, in what quantity and at what price. Fill in who is buying and who is selling, add the items, and the page builds a clean PO as you type and works out the subtotal, discount, tax, shipping and total.

Everything runs in your browser. The supplier's details and your items are never uploaded or stored. When the goods arrive, a matching [[packing-slip-maker]] sheet helps you check the delivery, and the supplier's bill can be made with the [[invoice-maker]]. Amounts in words are in [[number-to-words]].

## How to use it

1. Enter the buyer (you) and the supplier. Email or phone is optional.
2. Set the PO number, date, delivery date and payment terms. **Use the next PO number** raises the last digits and keeps the zeros (PO-0099 becomes PO-0100).
3. Add each item with a quantity and a unit price.
4. Type a tax rate, discount percent and shipping if they apply.
5. Add terms or notes, then press PDF, Word or Image, or Print.

## What each setting does

- **Tax rate %**: leave empty or 0 for no tax. A rate is applied to the goods after the discount.
- **Discount %**: taken off the subtotal before tax.
- **Shipping**: a flat amount added after tax. Leave it empty if the supplier delivers free.
- **Ship to**: only needed when goods go somewhere other than the buyer's address.
- **Currency**: changes the symbol and the number grouping (Indian lakh style for rupees).

## Worked example

You order 10 boxes of paper at 12.50 and 4 toner cartridges at 30.00. Subtotal 245.00. With 8% tax on the goods: 19.60. Add 15.00 shipping. The total is 279.60.

## FAQs

**Is a PO a contract?** Once the supplier accepts it, it is usually treated as a binding order. Put your terms in the notes and check with a lawyer for large orders.

**Can I put a logo on it?** Not in this version. Print or download, or use the [[invoice-maker]] when you need a logo.

**Is anything saved?** No. Reloading the page clears it, so download or print before you leave.

**Which tax rate should I use?** The one for your goods and place. Check the official source for your country.
