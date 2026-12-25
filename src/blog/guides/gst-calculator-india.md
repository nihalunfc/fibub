---
title: "How GST is worked out in India: inclusive prices, CGST, SGST and IGST"
summary: "Why you divide by 1.18 and never take 18% off an inclusive price, how CGST, SGST and IGST split the tax, and the rate slabs since September 2025."
tools: [gst-calculator-india, invoice-maker, sales-tax-calculator, india-income-tax]
updated: 2026-12-07
sources:
  - "GST Council, 56th meeting (3 September 2025) and CBIC rate notifications dated 17 September 2025 (Central Tax (Rate) Nos. 9/2025 to 17/2025 and the matching Integrated Tax (Rate) notifications), in force from 22 September 2025: cbic-gst.gov.in, checked 2026-12-05. Most goods and services moved to 5% or 18%, with 40% for a few sin and luxury goods. Check the official source for the rate on your HSN or SAC code."
  - "Intra-state supplies carry CGST and SGST in equal halves; inter-state supplies carry IGST at the full rate (CGST Act 2017, IGST Act 2017). Rounding to the paisa on each line is fibub's choice; invoices may round differently."
---

Goods and Services Tax (GST) is added to most sales in India, and a bill has to show it clearly: the value before tax, the tax at each rate, and whether it went to the Centre and the state or to the Centre alone. This article explains the arithmetic behind the GST calculator, for shopkeepers, freelancers, accountants in training and anyone checking a bill. It is general education, not tax advice: rates depend on each item's HSN or SAC code, so check the official source. Once the numbers are right, [[invoice-maker]] turns them into a bill; for a sales tax outside India, see [[sales-tax-calculator]]; and for your own income tax, try [[india-income-tax]].

## What it is

GST is a percentage of the **taxable value**, the price before tax. Since 22 September 2025, most goods and services sit in two slabs, **5%** and **18%**, with **40%** for a few sin and luxury goods, small special rates such as 3% and 0.25%, and nil for exempt items. The older 12% and 28% slabs no longer apply to most items, but old bills still carry them.

There are two directions:

- **Adding GST** to a price before tax: GST = value × rate ÷ 100, and total = value + GST.
- **Taking GST out** of a price that already includes it: value = price ÷ (1 + rate ÷ 100), and GST = price − value.

The second one is where most mistakes happen. If a price includes 18% GST, it is 118% of the value, so you divide by 1.18. Taking 18% off the inclusive price removes too much, because that 18% is worked out on a bigger number.

Who gets the tax depends on where the sale happens:

- **Inside one state** (intra-state), the GST is split into two equal halves: **CGST** for the Centre and **SGST** for the state (or UTGST in a Union Territory).
- **To another state** (inter-state), one **IGST** is charged at the full rate.

The total tax is the same either way; only the labels change.

## How to use it

1. Under **What do you want to do?**, choose "Add GST to a price" or "Take GST out of a price".
2. Under **Where is the sale?**, choose "Inside one state (CGST + SGST)" or "To another state (IGST)".
3. Type the amount for the first line and pick its rate.
4. Press **Add another line** for each item at a different rate.
5. Read the totals and the table that groups GST by rate, like the summary on a tax invoice.
6. Use **Copy result**, **Download CSV** or **Print**, or **Reset** to start again.

## A worked example

A stationery shop in Pune sells a school bag for ₹2,450 at 18% and notebooks for ₹1,280 at 5%, both before tax.

- Bag: GST = 2,450 × 18 ÷ 100 = **₹441**.
- Notebooks: GST = 1,280 × 5 ÷ 100 = **₹64**.
- Taxable value ₹3,730, GST ₹505, bill total **₹4,235**.

The customer is in Pune too, so the sale is intra-state: **CGST ₹252.50** and **SGST ₹252.50**. If the same order were shipped to a customer in Bengaluru, it would carry **IGST ₹505** and the total would still be ₹4,235.

Now the other direction. A customer has a receipt for the bag that just says ₹2,891, GST included at 18%.

- Value = 2,891 ÷ 1.18 = **₹2,450**, and GST = 2,891 − 2,450 = **₹441**. Back to the same numbers.
- The wrong way, 18% of ₹2,891, gives ₹520.38 of GST and a value of ₹2,370.62, an error of ₹79.38 on one item.

At 40%, an inclusive price of ₹1,999 holds a value of **₹1,427.86** and GST of **₹571.14**, so more than a quarter of what the customer pays is tax.

## Checked with the tools

All the figures above were run through the calculator's own maths (`src/lib/india/gst.ts`) in Node. `gstTotals()` gave ₹3,730 + ₹505 = ₹4,235 for the two lines, with the CGST and SGST halves for an intra-state sale and the full IGST for an inter-state one, and the per-rate summary of ₹441 at 18% and ₹64 at 5%. `gstLine()` in "remove" mode gave ₹2,450 and ₹441 for ₹2,891, and ₹1,427.86 and ₹571.14 for ₹1,999 at 40%.

The chart below runs `gstLine()` in "remove" mode for every rate from 0 to 40%. It shows why taking the rate straight off a GST-inclusive price always overstates the tax, and by more as the rate rises.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Of an all-in price, GST is 4.8% at the 5% rate, 15.3% at 18% and 28.6% at 40%; taking the rate straight off the price would say 5, 18 and 40%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much of a GST-inclusive price is tax</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much of a GST-inclusive price is tax</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.5" y2="186.5" style="stroke:var(--line)"/><text x="52" y="190.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="141" y2="141" style="stroke:var(--line)"/><text x="52" y="145" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="95.5" y2="95.5" style="stroke:var(--line)"/><text x="52" y="99.5" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">GST rate (%)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of the price (%)</text><path d="M58 232L70.2 227.5L82.4 223.1L94.6 218.8L106.8 214.5L119 210.3L131.2 206.2L143.4 202.2L155.6 198.3L167.8 194.4L180 190.6L192.2 186.9L204.4 183.3L216.6 179.7L228.8 176.1L241 172.7L253.2 169.3L265.4 165.9L277.6 162.6L289.8 159.3L302 156.2L314.2 153L326.4 150L338.6 146.9L350.8 144L363 141L375.2 138.1L387.4 135.3L399.6 132.4L411.8 129.7L424 127L436.2 124.3L448.4 121.7L460.6 119.1L472.8 116.6L485 114L497.2 111.6L509.4 109.1L521.6 106.7L533.8 104.3L546 102" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 232L70.2 227.5L82.4 222.9L94.6 218.4L106.8 213.8L119 209.3L131.2 204.7L143.4 200.2L155.6 195.6L167.8 191.1L180 186.5L192.2 182L204.4 177.4L216.6 172.9L228.8 168.3L241 163.8L253.2 159.2L265.4 154.7L277.6 150.1L289.8 145.6L302 141L314.2 136.5L326.4 131.9L338.6 127.4L350.8 122.8L363 118.3L375.2 113.7L387.4 109.2L399.6 104.6L411.8 100.1L424 95.5L436.2 90.9L448.4 86.4L460.6 81.9L472.8 77.3L485 72.8L497.2 68.2L509.4 63.7L521.6 59.1L533.8 54.6L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><circle cx="119" cy="210.3" r="4" style="fill:var(--ink);opacity:1"/><circle cx="277.6" cy="162.6" r="4" style="fill:var(--ink);opacity:1"/><circle cx="546" cy="102" r="4" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Right: price × rate ÷ (100 + rate)</text><line x1="328.8" x2="340.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="344.8" y="40" style="fill:var(--muted)">Wrong: rate % of the price</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>GST as a share of a GST-inclusive price, for every rate from 0 to 40%, worked out with the calculator's gstLine() in "remove" mode on ₹10,000; the dots are the 5, 18 and 40% slabs. The dashed line is the common mistake of taking the rate straight off the inclusive price.</figcaption></figure>
<!-- /fig:share -->

## Where it is used

- **Shops and online sellers** check that the price on the shelf, which usually includes GST, matches the tax shown on the bill.
- **Freelancers and consultants** add 18% to fees for services and decide whether a client in another state means IGST.
- **Accounts staff** reconcile purchase bills, where the tax split decides which input credit ledger it goes to.
- **Buyers** check a quote that says "plus GST" against one that says "all inclusive".

## Common mistakes

- **Taking the rate off an inclusive price.** Divide by (1 + rate ÷ 100) instead, as in the example.
- **Using an old slab.** A bill from before 22 September 2025 may show 12% or 28%; a new one usually should not. Check the official source for your HSN or SAC code.
- **Charging CGST and SGST on an inter-state sale.** The place of supply decides it. A wrong split can cause trouble for the buyer's input credit even when the total is right.
- **Rounding the total only.** Invoices round each line, so the total GST may differ by a paisa or two from rounding once at the end.
- **Mixing up GST and TDS or TCS.** Those are separate deductions with their own rules.

## Questions people ask

**What is UTGST?** In a Union Territory without its own legislature, the state half of the tax is called UTGST instead of SGST. The arithmetic is the same.

**Is GST charged on the discount price or the list price?** On the transaction value, so a discount shown on the invoice at the time of sale usually lowers the GST. Ask your accountant for your case.
