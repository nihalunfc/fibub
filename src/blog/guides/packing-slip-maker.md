---
title: "Packing slip vs invoice: what a delivery note shows and why it matters"
summary: "What a packing slip is for, how it differs from an invoice, what to put on it, and how a CSV of order lines turns into one slip per order."
tools: [packing-slip-maker, purchase-order-maker, invoice-maker, mail-merge]
updated: 2026-12-06
sources:
  - "A packing slip lists what is in a parcel; it is not a tax document. Rules for customs or tax paperwork differ by country, so check the official source for shipments that cross borders."
  - "Grouping of CSV rows by order number is the tool's own rule, standard counting with no outside rates."
---

When a parcel arrives, the first question is "is everything here?" A packing slip answers it without anyone opening an email. This guide is for online sellers, small warehouses, workshops and clubs who send goods out and want fewer "my order was missing something" messages. If the customer's order started as a PO, see the [[purchase-order-maker]]; the bill comes later from the [[invoice-maker]]; and a big list of addresses can be merged with [[mail-merge]].

## What it is

A packing slip, also called a delivery note or despatch note, is a list that travels inside or on the outside of a parcel. It says who it is for, which order it belongs to and exactly what should be in the box. The receiver ticks off each line as they unpack.

It differs from an invoice in one important way. An **invoice** asks for money, so it has prices, tax and a due date. A **packing slip** only describes the goods, so it normally has no prices at all. That is useful when you ship a gift, when you send goods on behalf of someone else (drop-shipping), or when you move stock between your own sites.

The useful parts of a slip are:

- **Order number**: ties the parcel to the order and the invoice.
- **Ship-to address**: who it goes to. A sender address helps with returns.
- **Items**: a description, an optional SKU (stock keeping unit, your own short product code) and a quantity for each line.
- **Totals**: the number of lines and the total units, so the receiver can count.
- **Carrier and tracking**: optional, but helpful if the parcel is late.

## How to use it

1. Open the [[packing-slip-maker|slip maker]] and type the order number, the date, the ship-to address and your own address.
2. Add each item with a description, an SKU if you use them and a quantity.
3. Tick the price box only if you want prices on this slip, for example when the receiver needs a goods value.
4. Add notes such as returns instructions at the bottom.
5. Download the slip as PDF, Word or an image, or print it.
6. For many orders, choose a CSV with one row per item. Name one column "order", add "description" or "sku", and optional columns such as customer, address, qty and price. Rows with the same order number become one slip. Press the ZIP button for one PDF per order, or the combined button for one PDF.

## A worked example

A shop gets this export for order 7210 (customer Mei Tan): 6 mugs (MG-1) at 4.50, 2 tea tins (TT-9) at 8.00 and 1 card (CD-2) at 2.25.

- **Lines**: 3.
- **Total units**: 6 + 2 + 1 = **9**.
- **Goods value**, if prices are shown: 27.00 + 16.00 + 2.25 = **45.25**.

Without prices the slip shows SKU, description and quantity only. The receiver counts 9 items in the box and is done. If the same export also had order 7211 with one line, you would get two slips, whatever order the rows came in.

## Checked with the tools

The example was run through the tool's own code (`slipsFromCsv()`, `units()` and `slipSections()` in `src/lib/docs/packing-slip-maker.ts`): it found one slip with 3 lines, 9 units and a goods value of 45.25, and the price-free version had only the three columns. A file with no order column gives the page's own message, "No order column found. Name one column "order" (or "order number")."

The chart uses a made-up CSV of 24 item rows with the rows of different orders mixed together. `slipsFromCsv()` reads it and groups the rows by order number.

<!-- fig:grouping -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="slipsFromCsv() turned 24 item rows into 8 slips, one per order number, with 1 to 6 lines each." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What one CSV of 24 rows turns into</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What one CSV of 24 rows turns into</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="88.5" x2="88.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="88.5" y="269" text-anchor="middle" style="fill:var(--muted)">5001</text><line x1="149.5" x2="149.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="149.5" y="269" text-anchor="middle" style="fill:var(--muted)">5004</text><line x1="210.5" x2="210.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="210.5" y="269" text-anchor="middle" style="fill:var(--muted)">5006</text><line x1="271.5" x2="271.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="271.5" y="269" text-anchor="middle" style="fill:var(--muted)">5008</text><line x1="332.5" x2="332.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="332.5" y="269" text-anchor="middle" style="fill:var(--muted)">5003</text><line x1="393.5" x2="393.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="393.5" y="269" text-anchor="middle" style="fill:var(--muted)">5005</text><line x1="454.5" x2="454.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="454.5" y="269" text-anchor="middle" style="fill:var(--muted)">5002</text><line x1="515.5" x2="515.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="515.5" y="269" text-anchor="middle" style="fill:var(--muted)">5007</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Slip (order number)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Count on the slip</text><circle cx="88.5" cy="241.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="149.5" cy="201.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="210.5" cy="211.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="271.5" cy="191.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="332.5" cy="221.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="393.5" cy="231.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="454.5" cy="231.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="515.5" cy="241.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="88.5" cy="241.9" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="149.5" cy="110.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="210.5" cy="151" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="271.5" cy="100.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="332.5" cy="171.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="393.5" cy="221.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="454.5" cy="201.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="515.5" cy="221.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Lines</text><circle cx="125" cy="36" r="4" style="fill:var(--c-tools)"/><text x="136" y="40" style="fill:var(--muted)">Total units</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up CSV of 24 item rows with the orders mixed up, read by slipsFromCsv(). Rows are grouped by order number, so 8 slips come out; each dot pair shows how many lines and how many units that slip lists.</figcaption></figure>
<!-- /fig:grouping -->

The 24 rows become 8 slips, one per order number, even though the orders were interleaved in the file. This is why you can export orders straight from a shop system without sorting them first.

## Where it is used

- **Online shops.** Each parcel gets a slip, so a customer can check the contents and see what to return.
- **Warehouses and goods-in.** A receiving clerk compares the slip, the PO and the physical boxes.
- **Workshops and caterers.** A delivery note signed by the receiver is proof that goods arrived.
- **Schools and charities.** Moving kits between sites needs a count, not a price.

## Common mistakes

- **Putting prices on a gift slip.** Leave the price box unticked unless the receiver should see them.
- **Mixing up the order number.** A slip with another order's number defeats its purpose, so copy it from the order.
- **Misnaming CSV columns.** "Order" or "order number" is read; "ref" is not. The tool tells you when it cannot find a column.
- **Forgetting the quantity unit.** "12" means little; write "12 pens" in the description if the unit is not obvious.
- **Skipping the count.** Check the total units against what you actually packed.

## Questions people ask

**Does a packing slip replace an invoice?** No. It does not ask for payment and normally has no tax details.

**Do I need one for international parcels?** Customs often asks for its own forms with values and descriptions. A packing slip can sit with them but does not replace them, so check the official source for the countries involved.

**Why does the slip show total units as well as lines?** Three lines can hold 3 items or 300. The units figure is the quick count a receiver can check.
