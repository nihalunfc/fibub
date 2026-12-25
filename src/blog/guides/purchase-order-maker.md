---
title: "What a purchase order is, and how its totals add up"
summary: "What a PO says, how it differs from a quote and an invoice, and the order in which discount, tax and shipping are applied to a total, with a checked example."
tools: [purchase-order-maker, invoice-maker, packing-slip-maker, number-to-words]
updated: 2026-12-06
sources:
  - "Tax is whatever rate you type. Rates and rules differ by country and goods, so check the official source (your tax office) before you rely on a total."
  - "Discount, tax and shipping are applied in the order the tool uses (discount first, tax on what is left, shipping added last), standard arithmetic with no outside rates."
---

A purchase order is the first piece of paper in a buying chain, and mistakes in it travel all the way to the bill. This guide is for small business owners, office managers and anyone who has been asked to "raise a PO" for the first time. It explains what the document says and why the order of the sums matters. When the goods arrive, a [[packing-slip-maker|packing slip]] helps you tick them off, the supplier's bill is made with the [[invoice-maker]], and the [[number-to-words]] tool writes a total out in words.

## What it is

A purchase order (PO) is a written request from a buyer to a seller: "we want these items, in these quantities, at these prices, delivered by this date." Think of the three documents in the chain like this:

- **Quote**: the seller says what they would charge.
- **Purchase order**: the buyer says what they want to buy. Once the seller accepts it, it usually works as a binding order, so put your terms in the notes and ask a lawyer about large orders.
- **Invoice**: the seller asks for payment, after or alongside delivery.

A good PO has a unique number, the date, both parties' details, an itemised list, the delivery date, payment terms such as "Net 30" (pay within 30 days) and a clear total. The number matters most: it lets the supplier, the warehouse and your accounts team all point at the same order. Numbers usually count up with the leading zeros kept, so PO-0099 is followed by PO-0100.

The total comes from four steps, always in this order:

1. **Subtotal** = sum of (quantity x unit price) for every line.
2. **Discount** = subtotal x discount percent / 100.
3. **Tax** = (subtotal - discount) x tax rate / 100. Tax is charged on what you actually pay for the goods.
4. **Total** = subtotal - discount + tax + shipping. Shipping is a flat amount added at the end, with no tax or discount applied to it in this tool.

Money is added in whole cents, so a total never drifts by a fraction of a cent. Real tax rules differ by country and by type of goods, and shipping is sometimes taxable, so check the official source (your tax office) before you rely on a figure.

## How to use it

1. Open the [[purchase-order-maker|PO template]] and type the buyer (you) and the supplier. Email or phone is optional.
2. Set the PO number, the date, the delivery date and the payment terms. "Use the next PO number" raises the last digits for you.
3. Add each item with a description, a quantity and a unit price.
4. Enter a tax rate, a discount percent and a shipping amount if they apply. Leave them empty if they do not.
5. Read the totals under the items, then add terms or notes, such as "deliver to the back door".
6. Download a PDF, Word file or image, or print it. Nothing is stored, so save your copy before you close the page.

## A worked example

An office orders 6 chairs at 84.00 each and 2 desks at 215.50 each. The supplier offers 10% off, tax is 5% and delivery costs 40.00.

- Subtotal: 6 x 84.00 = 504.00 and 2 x 215.50 = 431.00, so **935.00**.
- Discount: 935.00 x 10% = **93.50**, leaving 841.50.
- Tax: 841.50 x 5% = 42.075, which is rounded to **42.08**.
- Shipping: **40.00**.
- Total: 935.00 - 93.50 + 42.08 + 40.00 = **923.58**.

If tax were wrongly charged on the full 935.00 you would pay 46.75 instead of 42.08, so the order of the steps is worth getting right.

## Checked with the tools

The sums above were run through the maker's own code (`poTotals()` in `src/lib/docs/purchase-order-maker.ts`), which gave a subtotal of 935.00, a discount of 93.50, tax of 42.08, shipping of 40.00 and a total of 923.58. `nextPoNumber()` turns PO-0099 into PO-0100. The chart uses a smaller made-up order (10 boxes of paper at 12.50 and 4 toner cartridges at 30.00, goods 245.00, shipping 15.00) and asks `poTotals()` for the total at every tax rate from 0% to 20%, with and without a 10% discount.

<!-- fig:tax -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For the 245.00 order with 15.00 shipping, the total runs from 260.00 at 0% tax to 309.00 at 20% tax; a 10% discount lowers every point." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>PO total as the tax rate changes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">PO total as the tax rate changes</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Tax rate (%)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">PO total (currency units)</text><path d="M58 165.4L82.4 161.9L106.8 158.4L131.2 154.8L155.6 151.3L180 147.8L204.4 144.2L228.8 140.7L253.2 137.1L277.6 133.6L302 130.1L326.4 126.5L350.8 123L375.2 119.5L399.6 115.9L424 112.4L448.4 108.9L472.8 105.3L497.2 101.8L521.6 98.3L546 94.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 200.8L82.4 197.6L106.8 194.4L131.2 191.2L155.6 188.1L180 184.9L204.4 181.7L228.8 178.5L253.2 175.3L277.6 172.1L302 169L326.4 165.8L350.8 162.6L375.2 159.4L399.6 156.2L424 153L448.4 149.9L472.8 146.7L497.2 143.5L521.6 140.3L546 137.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">No discount</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">10% discount</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Total on a PO for 10 boxes of paper at 12.50 and 4 toner cartridges at 30.00 (goods 245.00) with 15.00 shipping, from poTotals(). Each extra point of tax adds 2.45 with no discount, or 2.205 with a 10% discount, because tax is worked out after the discount. Shipping stays flat.</figcaption></figure>
<!-- /fig:tax -->

The lines are straight, because tax is a fixed share of the goods. The discount line is lower everywhere and also climbs more slowly: with a 10% discount each extra point of tax adds 2.205 instead of 2.45, since tax is worked out after the discount comes off.

## Where it is used

- **Small shops and offices.** A PO stops "I thought you ordered it" arguments and gives the person who pays a paper trail.
- **Construction and trades.** A PO per job lets a builder charge supplies to the right project.
- **Matching three documents.** Accounts teams compare the PO, the delivery slip and the invoice before paying. If all three agree, the bill is safe to pay.

## Common mistakes

- **Reusing a PO number.** Two orders with one number cannot be told apart. Always raise the number.
- **Applying tax before the discount.** You overpay. Take the discount off first.
- **Forgetting shipping.** A flat delivery charge can change a total noticeably, so ask for it before you send the PO.
- **Using one tax rate for everything.** Some goods are taxed at a different rate or not at all. Check the official source.

## Questions people ask

**Do I need a PO for every purchase?** No. Many small buyers use one only above a set amount, or for any order that is not paid on the spot. Your own rules decide.

**What is the difference between "ship to" and the buyer's address?** The buyer's address is who pays and is billed. "Ship to" is where the goods go, such as a warehouse or a job site.
