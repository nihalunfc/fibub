---
name: Packing slip maker
num: 3757
shelf: documents
code: T1560
section: templates
title: "Packing slip maker: free packing slip and delivery note template, one or many from a CSV"
summary: "Make a packing slip or delivery note with the ship-to address, items and quantities, with or without prices. Turn a CSV of orders into one slip each. PDF, Word, image or ZIP. Nothing is uploaded."
status: live
ads: false
order: 3757
icon: file
works: offline
updated: 2026-12-08
related: [purchase-order-maker, invoice-maker, mail-merge, large-order-quote]
flow:
  - { icon: pencil, label: "Fill in" }
  - { icon: table, label: "Or a CSV" }
  - { icon: download, label: "Download" }
---

## What it does

A packing slip (also called a delivery note) goes in the box with an order. It lists what is inside, how many of each, and where the parcel is going, so the receiver can tick it off. It usually has no prices, so you can use it for gifts, drop-shipping or stock moved between sites.

Type one slip by hand, or load a CSV of many orders and get one slip per order. Everything runs in your browser; the addresses and items are never uploaded or kept. The buyer's order can be written with the [[purchase-order-maker]], the bill with the [[invoice-maker]], and a long list of addresses can be merged with [[mail-merge]].

## How to use it

1. Enter the order number, date, ship-to address and your own address. Carrier and tracking number are optional.
2. Add each item with a description, an optional SKU and a quantity.
3. Tick **Show prices** only if you want a price column and goods value on the slip.
4. Download the slip as PDF, Word or an image, or print it.

## Many slips from a CSV

Choose a CSV with one row per item. The first row names the columns. Needed: **order** (or order number) and **description** or **sku**. Optional: customer or name, address, qty, price, date, carrier, tracking. Rows that share an order number become one slip. Then press **One PDF per order (ZIP)** for separate files, or **All in one PDF**. The first order also shows in the preview.

## What each setting does

- **Show prices**: adds Price and Amount columns and a goods value total. Off by default.
- **Quantity**: a number of 0 or more. Total units add up under the slip.
- **Notes**: handling or returns text at the bottom.

## Worked example

Order 5001 for Asha Rao has 3 notebooks (SKU NB-1) and 12 pens (SKU PN-2). The slip shows 2 lines and 15 units. If the CSV also has order 5002 with one line, you get two slips, and the ZIP holds two PDFs.

## FAQs

**What is the difference from an invoice?** An invoice asks for payment. A packing slip only lists the contents of the parcel.

**Does it keep my CSV?** No. The file is read in the browser and forgotten when you close the page.

**Why does it say no order column?** Name one column "order" or "order number" in the first row.
