---
title: "How land transfer tax works in Canada: brackets, Toronto's second tax and refunds"
seoTitle: "How land transfer tax works: Ontario, Toronto, BC"
summary: "Why land transfer tax is charged in brackets, why Toronto buyers pay it twice, and how first-time buyer refunds in Ontario, Toronto and BC are worked out."
tools: [land-transfer-tax-calculator, mortgage-calculator, rent-vs-buy, fhsa-calculator]
updated: 2026-12-07
sources:
  - "Ontario rates (0.5%, 1%, 1.5%, 2%, and 2.5% over $2 million for one or two single-family homes): Ontario Ministry of Finance, Calculating land transfer tax, https://www.ontario.ca/document/land-transfer-tax/calculating-land-transfer-tax (checked 2026-12-05)"
  - "Ontario first-time buyer refund (up to $4,000, first $368,000 exempt): https://www.ontario.ca/document/land-transfer-tax/land-transfer-tax-refunds-first-time-homebuyers (checked 2026-12-05)"
  - "Toronto municipal land transfer tax, including the graduated rates over $3 million from 1 April 2026: City of Toronto, https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/municipal-land-transfer-tax-mltt-rates-and-fees (checked 2026-12-05); first-time rebate up to $4,475: .../municipal-land-transfer-tax-mltt-rebate-opportunities/ (checked 2026-12-05)"
  - "British Columbia property transfer tax (1%, 2%, 3% over $2 million, a further 2% on the residential part over $3 million): https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax (checked 2026-12-05); first-time buyer exemption thresholds ($500,000, $835,000, $860,000): .../exemptions/first-time-home-buyers/current-amount (checked 2026-12-05; the page is not fully consistent on the top threshold, so check the official source)"
  - "Manitoba land transfer tax brackets: https://www.gov.mb.ca/finance/other/landtransfertax.html (checked 2026-12-05). Quebec, Nova Scotia and other provinces are not included because their rates could not be confirmed from an official page in this check."
---

Land transfer tax is a one-time tax a buyer pays when a property changes hands. It is due at closing, it is not covered by the mortgage, and in Toronto it is charged twice. This article explains how the tax is worked out in Ontario, Toronto, British Columbia and Manitoba, and how first-time buyer relief reduces it, using the same rules as the land transfer tax calculator. It is for buyers, their families and anyone budgeting closing costs. It is general education, not legal or tax advice; your lawyer or notary files the return, and rules change, so check the official source. To see what the mortgage will cost each month, use the [[mortgage-calculator]]; to test whether buying beats renting at all, try [[rent-vs-buy]]; and to save a tax-free down payment first, see the [[fhsa-calculator|FHSA calculator]].

## What it is

Like income tax, land transfer tax is **charged in brackets**. The price is cut into slices and each slice pays its own rate:

**Tax = Σ (part of the price inside bracket k) × rate k**

**Ontario** charges 0.5% up to $55,000, 1% to $250,000, 1.5% to $400,000 and 2% above that. On a home with one or two single-family homes, the part over $2 million pays 2.5%.

**Toronto** adds its own **municipal land transfer tax** on top, with the same brackets up to $3 million. From 1 April 2026, homes above $3 million pay steeper city rates on the parts above each step: 4.4% to $4 million, 5.45% to $5 million, 6.5% to $10 million, 7.55% to $20 million and 8.6% above. So a Toronto buyer pays two taxes of roughly the same size.

**British Columbia** has a **property transfer tax**: 1% on the first $200,000, 2% to $2 million, 3% above, and a further 2% on the residential part over $3 million.

**Manitoba** charges nothing on the first $30,000, then 0.5%, 1% and 1.5% in steps to $200,000, and 2% above.

**First-time buyer relief** works differently in each place:

- Ontario refunds the provincial tax up to **$4,000**, which covers the whole tax on a home of about $368,000.
- Toronto rebates the city tax up to **$4,475**, the tax on a $400,000 home.
- BC removes the tax completely up to $500,000, takes off a flat **$8,000** up to $835,000, then fades the $8,000 out in a straight line to nothing at $860,000.
- If only some buyers are first-time, Ontario and Toronto scale the refund to their share of the home.

## How to use it

1. Choose where the home is: Ontario outside Toronto, Toronto, British Columbia or Manitoba.
2. Type the purchase price.
3. Choose what it is: a home with one or two single-family homes, or another kind of property.
4. Tick **First-time buyer** if it applies, and lower the share box if a co-buyer is not a first-timer.
5. Read the tax before relief, the relief and what you pay, with a working line for each tax and refund.
6. Press **Copy result** or **Download CSV** to send it to your lawyer or keep with your budget.

## A worked example

Priya is buying a **$650,000** home and has never owned one.

**In Ontario, outside Toronto:**

- 0.5% × $55,000 = $275
- 1% × $195,000 = $1,950
- 1.5% × $150,000 = $2,250
- 2% × $250,000 = $5,000
- Ontario tax: **$9,475**. Her refund is the full **$4,000**, so she pays **$5,475**.

**In Toronto:** the city tax is the same **$9,475**, so **$18,950** before relief. After the $4,000 Ontario refund and the $4,475 Toronto rebate she pays **$10,475**.

**In British Columbia:** 1% × $200,000 + 2% × $450,000 = **$11,000**. As a first-time buyer under $835,000 she gets $8,000 off and pays **$3,000**. At $850,000 the tax would be $15,000 and the exemption would have faded to 8,000 × (860,000 − 850,000) ÷ 25,000 = **$3,200**.

**In Manitoba,** a $350,000 home costs $300 + $600 + $750 + $3,000 = **$4,650**.

At the top end, a **$3.5 million** Toronto home pays **$73,975** to Ontario and **$83,475** to the city.

## Checked with the tools

All figures were run through the tool's own maths (`src/lib/money/land-transfer-tax.ts`) in Node with `ontarioLtt()`, `torontoMltt()`, `ontarioRefund()`, `torontoRefund()`, `bcPtt()` and `manitobaLtt()`. While checking, we found the Ontario refund stopped at $3,995 (the tax on exactly $368,000) instead of the $4,000 maximum Ontario states; it now gives the tax up to $4,000, with a check added to its tests.

The chart below runs the same functions for prices from $0 to $2 million, before any first-time buyer relief. Toronto buyers pay roughly twice the Ontario tax, because the city charges its own tax on top.

<!-- fig:prices -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="On a $650,000 home the tax before relief is $18.95k in Toronto, $9.47k elsewhere in Ontario, $11k in BC and $10.65k in Manitoba; at $2 million it is $72.95k, $36.48k, $38k and $37.65k." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Land transfer tax before any first-time relief</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Land transfer tax before any first-time relief</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="190.8" y2="190.8" style="stroke:var(--line)"/><text x="52" y="194.8" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="139.6" y2="139.6" style="stroke:var(--line)"/><text x="52" y="143.6" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="88.4" y2="88.4" style="stroke:var(--line)"/><text x="52" y="92.4" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="242" y2="246" style="stroke:var(--muted)"/><text x="180" y="259" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="424" x2="424" y1="242" y2="246" style="stroke:var(--muted)"/><text x="424" y="259" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Price ($ million)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Tax ($ thousand)</text><line x1="216.6" x2="216.6" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="220.6" y="62" text-anchor="start" style="fill:var(--muted)">$650,000</text><path d="M58 242L70.2 240.7L82.4 238.3L94.6 235.7L106.8 233.2L119 230.6L131.2 226.8L143.4 222.9L155.6 219.1L167.8 214L180 208.8L192.2 203.7L204.4 198.6L216.6 193.5L228.8 188.4L241 183.2L253.2 178.1L265.4 173L277.6 167.9L289.8 162.8L302 157.6L314.2 152.5L326.4 147.4L338.6 142.3L350.8 137.2L363 132L375.2 126.9L387.4 121.8L399.6 116.7L411.8 111.6L424 106.4L436.2 101.3L448.4 96.2L460.6 91.1L472.8 86L485 80.8L497.2 75.7L509.4 70.6L521.6 65.5L533.8 60.4L546 55.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L70.2 241.4L82.4 240.2L94.6 238.9L106.8 237.6L119 236.3L131.2 234.4L143.4 232.5L155.6 230.6L167.8 228L180 225.4L192.2 222.9L204.4 220.3L216.6 217.8L228.8 215.2L241 212.6L253.2 210.1L265.4 207.5L277.6 205L289.8 202.4L302 199.8L314.2 197.3L326.4 194.7L338.6 192.1L350.8 189.6L363 187L375.2 184.5L387.4 181.9L399.6 179.3L411.8 176.8L424 174.2L436.2 171.7L448.4 169.1L460.6 166.5L472.8 164L485 161.4L497.2 158.9L509.4 156.3L521.6 153.7L533.8 151.2L546 148.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 242L70.2 240.7L82.4 239.4L94.6 238.2L106.8 236.9L119 234.3L131.2 231.8L143.4 229.2L155.6 226.6L167.8 224.1L180 221.5L192.2 219L204.4 216.4L216.6 213.8L228.8 211.3L241 208.7L253.2 206.2L265.4 203.6L277.6 201L289.8 198.5L302 195.9L314.2 193.4L326.4 190.8L338.6 188.2L350.8 185.7L363 183.1L375.2 180.6L387.4 178L399.6 175.4L411.8 172.9L424 170.3L436.2 167.8L448.4 165.2L460.6 162.6L472.8 160.1L485 157.5L497.2 155L509.4 152.4L521.6 149.8L533.8 147.3L546 144.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L70.2 241.7L82.4 241L94.6 239.7L106.8 237.8L119 235.2L131.2 232.7L143.4 230.1L155.6 227.5L167.8 225L180 222.4L192.2 219.9L204.4 217.3L216.6 214.7L228.8 212.2L241 209.6L253.2 207.1L265.4 204.5L277.6 201.9L289.8 199.4L302 196.8L314.2 194.3L326.4 191.7L338.6 189.1L350.8 186.6L363 184L375.2 181.5L387.4 178.9L399.6 176.3L411.8 173.8L424 171.2L436.2 168.7L448.4 166.1L460.6 163.5L472.8 161L485 158.4L497.2 155.9L509.4 153.3L521.6 150.7L533.8 148.2L546 145.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Toronto (Ontario + city)</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="272.8" y="40" style="fill:var(--muted)">Ontario</text><line x1="333.2" x2="345.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="349.2" y="40" style="fill:var(--muted)">BC</text><line x1="373.6" x2="385.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="389.6" y="40" style="fill:var(--muted)">Manitoba</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Tax on a home from $0 to $2 million in each place the tool covers, before first-time buyer refunds or exemptions, at the rates checked on 5 December 2026. Worked out with the tool's own functions; check the official source before you buy.</figcaption></figure>
<!-- /fig:prices -->

## Where it is used

- **Closing-cost budgets.** The tax must be paid in cash at closing, alongside legal fees and adjustments.
- **Choosing where to buy.** Buying just outside Toronto avoids the city tax, which can matter as much as a price difference.
- **High-value sales.** Agents and buyers check Toronto's new steps above $3 million.

## Common mistakes

- **Assuming the mortgage covers it.** It does not; have it ready in cash.
- **Forgetting Toronto's second tax.** It applies only inside the City of Toronto, but there it nearly doubles the bill.
- **Claiming the full refund with a co-buyer who has owned before.** The refund shrinks to the first-time buyers' share.
- **Ignoring BC's other taxes.** Foreign buyers and some new homes have different rules that this tool leaves out; check the official source.

## Questions people ask

**Who counts as a first-time buyer?** Generally someone who has never owned a home anywhere, but each province has its own conditions. Check the official source.

**Is the tax charged on a gift between family members?** Often there is relief or a different value used, depending on the province. Ask a lawyer.

**Do other provinces have the same tax?** Some have their own version and others charge only registration fees; this tool covers only the four places listed.
