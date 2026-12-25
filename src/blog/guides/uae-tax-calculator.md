---
title: "How UAE VAT and corporate tax are worked out: 5 %, 9 % and the AED 375,000 band"
seoTitle: "How UAE VAT and corporate tax are worked out"
summary: "Why taking 5% VAT out of a price is not 5% off, how 9% corporate tax touches only profit above AED 375,000, and what Small Business Relief changes."
tools: [uae-tax-calculator, invoice-maker, sales-tax-calculator, gratuity-calculator]
updated: 2026-12-06
sources:
  - "VAT at 5%: Federal Tax Authority, https://tax.gov.ae/en/taxes/vat.aspx (checked 2026-12-05; the page shows the 5% VAT calculator but fibub could not read registration thresholds or zero-rating from it). Check the official source."
  - "Corporate tax 9% on taxable income above AED 375,000 (0% up to that): Federal Tax Authority, https://tax.gov.ae/en/taxes/corporate.tax.aspx. fibub could not open this page from its checking tool on 2026-12-05, so the rate and threshold are confirmed only from widely published summaries of the Corporate Tax Law; check the official source."
  - "Small Business Relief for annual revenue of AED 3 million or less, for tax periods ending on or before 31 December 2029 (Ministerial Decision No. 131): Ministry of Finance, https://mof.gov.ae/en/news/ministry-of-finance-announces-extension-of-small-business-relief-for-corporate-tax-purposes-until-31-december-2029/ (checked 2026-12-05)."
---

The United Arab Emirates has two business taxes that most owners meet: value added tax (VAT) on what they sell, and corporate tax on what they earn. Both have simple headline rates, 5 % and 9 %, but each has one detail that trips people up. This article explains the arithmetic behind both, for shop owners, freelancers, accountants and shoppers checking a bill. It is general information, not tax advice: check the official source for your own case. To put VAT on a bill, use the [[invoice-maker]]; for sales tax and VAT in other countries, the [[sales-tax-calculator]]; and for end-of-service pay owed to staff, the [[gratuity-calculator]].

## What it is

**VAT** is a tax on sales. A VAT-registered business adds it to its prices, collects it from customers and pays it over to the Federal Tax Authority (FTA), after taking off the VAT it paid on its own purchases. The standard rate is 5 %.

- **Adding VAT:** gross = net × 1.05, and VAT = net × 0.05.
- **Taking VAT out** of a price that already includes it: net = gross ÷ 1.05, and VAT = gross − net.

The catch is the second line. The 5 % is charged on the net price, so it is not 5 % of the gross. VAT inside a VAT-inclusive price is 5 ÷ 105 of it, which is about **4.76 %**. Taking 5 % off a gross price takes away slightly too much.

**Corporate tax** is a tax on a business's yearly **taxable income**: its accounting profit after the adjustments the law requires. The first AED 375,000 is taxed at 0 %, and only the part above it at 9 %:

tax = 9 % × (taxable income − 375,000), or 0 if income is below 375,000.

Because the first band is tax-free, the **effective rate** (tax ÷ taxable income) starts at 0 and climbs slowly towards 9 % without ever reaching it.

**Small Business Relief** lets a business with revenue of AED 3 million or less in a tax period choose to be treated as having no taxable income, for tax periods ending on or before 31 December 2029. It is an election with conditions, not automatic.

## How to use it

1. In the VAT part, choose **Add VAT to a price** or **Take VAT out of a price** under "What do you want to do?".
2. Type the price in AED. Read the price without VAT, the VAT and the total.
3. In the corporate tax part, type **Taxable profit for the year (AED)** and read the amount **Taxed at 9%**, the **Corporate tax** and the **Profit after tax**.
4. If you may qualify for relief, type **Revenue for the year (AED)** and tick **I elect Small Business Relief**. The tax drops to zero only when revenue is AED 3 million or less.
5. Press **Copy result** to paste the figures into a note or an email.

## A worked example

A small design studio sends a client a bill of **AED 12,600 including VAT**.

- Net price: 12,600 ÷ 1.05 = **AED 12,000**.
- VAT inside the bill: 12,600 − 12,000 = **AED 600**, which is 4.76 % of 12,600 and 5 % of 12,000.
- Taking 5 % off 12,600 would give 630, AED 30 too much.

At the year end the studio's taxable income is **AED 820,000**.

- The part above the band: 820,000 − 375,000 = 445,000.
- Corporate tax: 9 % × 445,000 = **AED 40,050**.
- Effective rate: 40,050 ÷ 820,000 = **4.88 %**. Profit after tax: **AED 779,950**.

If the studio's revenue for the year was AED 2.8 million and it elects Small Business Relief, the tax for that period is **AED 0**. With revenue of AED 3.2 million, the relief is not available and the AED 40,050 stands.

## Checked with the tools

All of these numbers came from the page's own functions in `src/lib/money/uae-tax.ts`, run in Node: `vatRemove(12600)` gave 12,000 net and 600 VAT, `corporateTax(820000, null, false)` gave 445,000 taxed, 40,050 tax and 779,950 after tax, and `corporateTax(820000, 2800000, true)` gave 0 with relief used. The chart runs `corporateTax()` for taxable income from 0 to AED 5 million and plots the effective rate. It stays at 0 up to AED 375,000, passes 4.5 % at AED 750,000 (exactly half of 9 %, because half the profit is then above the band) and is still only 8.33 % at AED 5 million.

<!-- fig:effective -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="The effective rate is 0 up to AED 375,000, 4.5 % at AED 750,000 and 8.325 % at AED 5 million, always below 9 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>UAE corporate tax as a share of taxable income</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">UAE corporate tax as a share of taxable income</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="185.6" y2="185.6" style="stroke:var(--line)"/><text x="52" y="189.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="147.2" y2="147.2" style="stroke:var(--line)"/><text x="52" y="151.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="108.8" y2="108.8" style="stroke:var(--line)"/><text x="52" y="112.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="70.4" y2="70.4" style="stroke:var(--line)"/><text x="52" y="74.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="224" y2="228" style="stroke:var(--muted)"/><text x="58" y="241" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="155.6" y="241" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="253.2" x2="253.2" y1="224" y2="228" style="stroke:var(--muted)"/><text x="253.2" y="241" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="350.8" x2="350.8" y1="224" y2="228" style="stroke:var(--muted)"/><text x="350.8" y="241" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="448.4" x2="448.4" y1="224" y2="228" style="stroke:var(--muted)"/><text x="448.4" y="241" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="546" x2="546" y1="224" y2="228" style="stroke:var(--muted)"/><text x="546" y="241" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Taxable income (AED million)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Effective rate (%)</text><line x1="58" x2="546" y1="51.2" y2="51.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="46.2" text-anchor="end" style="fill:var(--muted)">9 % top rate</text><line x1="94.6" x2="94.6" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="98.6" y="44" text-anchor="start" style="fill:var(--muted)">AED 375,000</text><path d="M58 224L62.9 224L67.8 224L72.6 224L77.5 224L82.4 224L87.3 224L92.2 224L97 213.2L101.9 195.2L106.8 180.8L111.7 169L116.6 159.2L121.4 150.9L126.3 143.8L131.2 137.6L136.1 132.2L141 127.4L145.8 123.2L150.7 119.4L155.6 116L160.5 112.9L165.4 110.1L170.2 107.6L175.1 105.2L180 103L184.9 101L189.8 99.2L194.6 97.5L199.5 95.9L204.4 94.4L209.3 93L214.2 91.7L219 90.5L223.9 89.3L228.8 88.2L233.7 87.2L238.6 86.2L243.4 85.3L248.3 84.4L253.2 83.6L258.1 82.8L263 82.1L267.8 81.3L272.7 80.7L277.6 80L282.5 79.4L287.4 78.8L292.2 78.2L297.1 77.7L302 77.1L306.9 76.6L311.8 76.1L316.6 75.7L321.5 75.2L326.4 74.8L331.3 74.3L336.2 73.9L341 73.5L345.9 73.2L350.8 72.8L355.7 72.5L360.6 72.1L365.4 71.8L370.3 71.5L375.2 71.1L380.1 70.8L385 70.5L389.8 70.3L394.7 70L399.6 69.7L404.5 69.5L409.4 69.2L414.2 69L419.1 68.7L424 68.5L428.9 68.2L433.8 68L438.6 67.8L443.5 67.6L448.4 67.4L453.3 67.2L458.2 67L463 66.8L467.9 66.6L472.8 66.4L477.7 66.3L482.6 66.1L487.4 65.9L492.3 65.8L497.2 65.6L502.1 65.4L507 65.3L511.8 65.1L516.7 65L521.6 64.9L526.5 64.7L531.4 64.6L536.2 64.4L541.1 64.3L546 64.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Tax divided by taxable income, from corporateTax() in the tool, without Small Business Relief. The first AED 375,000 is taxed at 0 %, so the line approaches 9 % but never reaches it.</figcaption></figure>
<!-- /fig:effective -->

## Where it is used

- **Shops and restaurants.** Prices on shelves and menus usually include VAT, so the till works backwards with ÷ 1.05.
- **Freelancers and agencies.** Invoices show the net fee, the 5 % VAT and the total as separate lines.
- **Budgeting a new company.** Owners estimate corporate tax for the year to set money aside.
- **Shoppers.** A receipt check takes seconds: the VAT line should be 5 ÷ 105 of the total.

## Common mistakes

- **Taking 5 % off a VAT-inclusive price.** Divide by 1.05 instead.
- **Applying 9 % to all profit.** The first AED 375,000 is taxed at 0 %; only the rest pays 9 %.
- **Using accounting profit as taxable income.** The law adds and removes some items first; the tool uses whatever taxable figure you type.
- **Assuming relief is automatic.** Small Business Relief must be elected, and has a revenue limit and other conditions.

## Questions people ask

**Is VAT charged on everything?** No. Some supplies are zero-rated or exempt under FTA rules. Check the official source for your goods or services.

**Does a business below AED 375,000 of profit still need to register for corporate tax?** Registration and filing rules are separate from the amount of tax due. Check the FTA's guidance.

**Why is the effective rate always under 9 %?** Because the first AED 375,000 of every year's taxable income is taxed at 0 %, the average over all of it is always lower than the top rate.
