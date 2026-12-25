---
title: "How VAT is added and taken out of a price, and why 20% off is not 20%"
summary: "Why removing VAT is not the same as subtracting the rate, how net, VAT and gross connect, and how per-line rounding works. Check the official source for the rate that applies to you."
tools: [vat-calculator, sales-tax-calculator, percentage-calculator, invoice-maker, gst-calculator-india]
updated: 2026-12-06
sources:
  - "GOV.UK, VAT rates (gov.uk/vat-rates, checked 2026-12-08): UK standard rate 20%, reduced rate 5%, zero rate 0%. Check the official source."
  - "Your Europe, VAT rules and rates (europa.eu/youreurope/business/taxation/vat/vat-rules-rates, page dated 2026-07-13, checked 2026-12-08): standard rates Germany 19%, France 20%, Ireland 23%, Spain 21%, Italy 22%, Netherlands 21%. Reduced rates in these countries vary by item: use Other rate. Check the official source."
  - "Each line is rounded to 2 decimals, then lines are added up. Which rate applies to your goods or service is for you or your accountant to confirm."
---

The most common VAT mistake is taking the rate off the shelf price. A price of 250 with 23% VAT in it does not contain 57.50 of tax, because the tax was worked out on the smaller price before it was added. This guide explains the three numbers on every VAT invoice and how to move between them. It is general information about the arithmetic. The rate you must use depends on what you sell and where, so check the official source or ask an accountant. For US, Canadian or Gulf sales taxes use the [[sales-tax-calculator]]; for Indian GST, the [[gst-calculator-india]]; for the percentage sums behind both, the [[percentage-calculator]]; and to put the figures on a bill, the [[invoice-maker]].

## What it is

VAT (value added tax) is a percentage added to the selling price of goods and services in many countries. Every invoice has three numbers:

- **Net** is the price without VAT.
- **VAT** is the tax.
- **Gross** is what the customer pays: net plus VAT.

If the rate is r percent:

- **Adding VAT:** VAT = net x r / 100, and gross = net + VAT.
- **Removing VAT:** net = gross / (1 + r / 100), and VAT = gross - net.

The second formula divides by 1.20 at 20%, not subtracts 20%. At 20%, VAT is one sixth of the gross price (16.7%), not one fifth. In general, the VAT share of a VAT-inclusive price is r / (100 + r), which is always smaller than r.

Rates differ by country and by item: a country may have a standard rate, one or more reduced rates and a zero rate. The tool offers the UK rates and the standard rate of six EU countries, each with the source, and lets you type any other rate.

## How to use it

1. Choose Add VAT if your amounts are net, or Remove VAT if they already include VAT.
2. Pick the country so each line offers its rates.
3. Type an amount, an optional description, and pick the rate. Press Add a line for more items.
4. Read net, VAT and gross for each line and the total.
5. Press Copy result or Download CSV to keep it.

## A worked example

**Adding.** A Dutch supplier sells an item for 80.00 net at 21%. VAT is 80 x 0.21 = **16.80**, gross **96.80**. A second line of 34.50 at 21% has VAT 7.245, shown as 7.25. The two lines total net **114.50**, VAT **24.05** and gross **138.55**.

**Removing.** A shelf price of 250.00 includes Irish VAT at 23%. Net = 250 / 1.23 = **203.25**, so VAT is **46.75**. Subtracting 23% of 250 would give 57.50 VAT and a net of 192.50, which is wrong by more than 10.

**Rounding.** A UK price of 99.99 including 20% VAT gives net 83.33 and VAT 16.66.

## Checked with the tools

We ran every worked number through the calculator's own `line()` and `total()` (`src/lib/money/vat-calculator.ts`) and then asked `line()` in Remove VAT mode for the VAT share of a 1,000.00 price at every rate from 0 to 25 percent.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Because VAT is worked on the price without VAT, the share of a VAT-inclusive price is always smaller than the rate: 20 percent VAT is one sixth, about 16.7 percent, of the shelf price." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The VAT rate against the VAT share of the shelf price</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The VAT rate against the VAT share of the shelf price</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">VAT rate (%)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">VAT inside the price (%)</text><path d="M58 272L67.8 267.6L77.5 263.2L87.3 258.9L97 254.6L106.8 250.3L116.6 246.1L126.3 242L136.1 237.8L145.8 233.8L155.6 229.7L165.4 225.7L175.1 221.7L184.9 217.8L194.6 213.9L204.4 210L214.2 206.2L223.9 202.4L233.7 198.7L243.4 195L253.2 191.3L263 187.6L272.7 184L282.5 180.4L292.2 176.9L302 173.3L311.8 169.8L321.5 166.4L331.3 162.9L341 159.5L350.8 156.2L360.6 152.8L370.3 149.5L380.1 146.2L389.8 143L399.6 139.7L409.4 136.5L419.1 133.4L428.9 130.2L438.6 127.1L448.4 124L458.2 120.9L467.9 117.9L477.7 114.9L487.4 111.9L497.2 108.9L507 106L516.7 103L526.5 100.1L536.2 97.3L546 94.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L67.8 267.6L77.5 263.1L87.3 258.7L97 254.2L106.8 249.8L116.6 245.4L126.3 240.9L136.1 236.5L145.8 232L155.6 227.6L165.4 223.2L175.1 218.7L184.9 214.3L194.6 209.8L204.4 205.4L214.2 201L223.9 196.5L233.7 192.1L243.4 187.6L253.2 183.2L263 178.8L272.7 174.3L282.5 169.9L292.2 165.4L302 161L311.8 156.6L321.5 152.1L331.3 147.7L341 143.2L350.8 138.8L360.6 134.4L370.3 129.9L380.1 125.5L389.8 121L399.6 116.6L409.4 112.2L419.1 107.7L428.9 103.3L438.6 98.8L448.4 94.4L458.2 90L467.9 85.5L477.7 81.1L487.4 76.6L497.2 72.2L507 67.8L516.7 63.3L526.5 58.9L536.2 54.4L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Share of a price with VAT in it</text><line x1="307.2" x2="319.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 4"/><text x="323.2" y="40" style="fill:var(--muted)">Rate (the same number)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. line() from the VAT calculator in "Remove VAT" mode, run on a 1,000.00 price for every rate from 0 to 25 percent in half-percent steps. The dashed line is the rate itself. Rates here are inputs to the sums only; check the official source for the rate that applies to what you sell.</figcaption></figure>
<!-- /fig:share -->

The solid line sits below the dashed line, which is the rate itself. At 20 percent, the VAT inside the price is 16.7 percent. At 23 percent it is 18.7 percent. The gap grows as the rate rises, which is the whole reason "subtract the rate" fails. The rates are only inputs to the sums, so check the official source for the one that applies to you.

## Where it is used

- **Small business invoices.** Show net, VAT and gross for each line, then the total.
- **Shopping and expenses.** Find the net cost of something you bought if you can reclaim VAT.
- **Pricing.** Work out the shelf price that leaves you a target net amount.
- **Checking a receipt.** See whether the VAT shown matches the rate.

## Common mistakes

- **Subtracting the rate.** To remove 20%, divide by 1.20.
- **Using the wrong rate.** Standard, reduced and zero rates apply to different items. Check the official source.
- **Rounding at the wrong place.** The tool rounds each line to 2 decimals, then adds. Some systems round the whole invoice instead, so a cent can differ.
- **Mixing net and gross in one list.** Pick one mode for all lines.
- **Forgetting the other taxes.** Sales taxes in other countries work differently, so use the right tool.

## Questions people ask

**Why does my invoice differ by a cent?** Line rounding versus invoice rounding. Check your accounting software's setting.

**Can I use any rate?** Yes, from 0 to 100 using Other rate, for reduced rates or other countries. Confirm it with the official source.

**Does the tool say whether I must register?** No. It does arithmetic only.
