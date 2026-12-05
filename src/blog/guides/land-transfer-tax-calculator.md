---
title: "How land transfer tax works in Canada: brackets, Toronto's second tax and refunds"
seoTitle: "How land transfer tax works: Ontario, Toronto, BC"
summary: "Why land transfer tax is charged in brackets, why Toronto buyers pay it twice, and how first-time buyer refunds in Ontario, Toronto and BC are worked out."
tools: [land-transfer-tax-calculator, mortgage-calculator, rent-vs-buy, fhsa-calculator]
updated: 2026-12-05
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
