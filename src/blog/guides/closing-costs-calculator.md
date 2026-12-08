---
title: "What are closing costs when buying a home, and who gets paid?"
seoTitle: "What closing costs are and who gets paid"
summary: "A plain guide to closing-day fees in Canada, the US and the UK: who gets each one, which grow with the price, and why you need cash beyond the down payment."
tools: [closing-costs-calculator, land-transfer-tax-calculator, mortgage-calculator, stamp-duty-calculator]
updated: 2026-12-08
sources:
  - "All fee amounts in the worked example and chart are round typical estimates by fibub for a mid-priced home, not official fees and not re-opened on 2026-12-08. Replace each with your lender's loan estimate or your lawyer's quote: check the official source."
  - "Transfer tax is a placeholder percent: Canada see the land transfer tax calculator, UK the stamp duty calculator, US state and county pages."
---

You have saved the down payment, so why does the lawyer ask for thousands more? Closing costs are all the fees due to complete a home purchase, and they catch many first-time buyers out. This guide explains who gets each fee, which ones grow with the price, and how to plan for them. To put your own numbers in, use the [[closing-costs-calculator]]. The biggest single item is often the transfer tax, which the [[land-transfer-tax-calculator]] (Canada) and the [[stamp-duty-calculator]] (UK) work out exactly, and the [[mortgage-calculator]] shows the monthly payment after you close.

## What it is

Closing costs are everything you pay on or around the day ownership passes to you, other than the price. They go to several people. The lawyer, notary, solicitor or conveyancer is paid to check the title and move the money. An inspector tells you what condition the house is in. An appraiser values it for the lender. A title insurer protects against claims on the title. The government collects a transfer tax. And in many places the lender charges its own fees.

Two more things sit in the total. Adjustments settle bills that straddle the closing day: if the seller prepaid property tax for the year, you reimburse them for your share. In the US, the lender also collects prepaid property tax and insurance into an escrow account.

Some fees are fixed amounts and some are a percent. The inspection costs the same on a cheap home or a dear one; the transfer tax and a lender's percentage fee grow with the price or loan.

## How to use it

1. Choose your country and enter the price and down payment.
2. Replace each estimate with the figure from a written quote. Ask the lender for a loan estimate and the lawyer for a fee quote early.
3. For transfer tax, use the dedicated tool and type the result as a percent of the price.
4. Read cash to close, and keep a buffer for moving and repairs.

## A worked example

A 500,000 home in Canada with 20% down. Down payment 100,000. Legal 1,500, title insurance 350, inspection 500, appraisal 400, a 1% transfer tax placeholder of 5,000 and adjustments of 600 add up to 8,350: 1.67% of the price. Cash to close is 108,350. If the real transfer tax is 1.5% (7,500), cash to close is 110,850. The same price in the US, with lender fees of 1% of a 400,000 loan, comes to 11,050 in closing costs, and in the UK 13,750 with a 2% stamp duty placeholder.

## Checked with the tools

Every number above was run through the calculator's own code (`src/lib/everyday/closing-costs-calculator.ts`) in Node: `calc('ca', 500000, 20)` gave a down payment of 100,000, closing costs of 8,350 and cash of 108,350; with the transfer tax at 1.5% it gave 110,850; `calc('us', ...)` gave 11,050 and `calc('uk', ...)` 13,750.

The chart asks `calc()` for closing costs as a share of the price from 100,000 to 1,000,000.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 338" role="img" aria-label="With fixed fees and a percent-of-price transfer tax placeholder, closing costs are a larger share on cheaper homes: at 500,000 they are 1.67% in Canada, 2.21% in the US and 2.75% in the UK, and at 100,000 they are 4.35%, 6.65% and 5.75%, and at 1,000,000 1.33%, 1.65% and 2.38%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Closing costs as a share of the price (20% down)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Closing costs as a share of the price (20% down)</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--line)"/><text x="52" y="296" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="231.5" y2="231.5" style="stroke:var(--line)"/><text x="52" y="235.5" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="171" y2="171" style="stroke:var(--line)"/><text x="52" y="175" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="110.5" y2="110.5" style="stroke:var(--line)"/><text x="52" y="114.5" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">8</text><line x1="112.2" x2="112.2" y1="292" y2="296" style="stroke:var(--muted)"/><text x="112.2" y="309" text-anchor="middle" style="fill:var(--muted)">200k</text><line x1="220.7" x2="220.7" y1="292" y2="296" style="stroke:var(--muted)"/><text x="220.7" y="309" text-anchor="middle" style="fill:var(--muted)">400k</text><line x1="329.1" x2="329.1" y1="292" y2="296" style="stroke:var(--muted)"/><text x="329.1" y="309" text-anchor="middle" style="fill:var(--muted)">600k</text><line x1="437.6" x2="437.6" y1="292" y2="296" style="stroke:var(--muted)"/><text x="437.6" y="309" text-anchor="middle" style="fill:var(--muted)">800k</text><line x1="546" x2="546" y1="292" y2="296" style="stroke:var(--muted)"/><text x="546" y="309" text-anchor="middle" style="fill:var(--muted)">1000k</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--muted)"/><text x="302" y="330" text-anchor="middle" style="fill:var(--ink)">Home price</text><text transform="translate(14 171) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Closing costs (% of price)</text><path d="M58 118.1L85.1 155.9L112.2 174.6L139.3 186.1L166.4 193.7L193.6 199.1L220.7 203.1L247.8 206.4L274.9 208.8L302 210.9L329.1 212.4L356.2 214L383.3 215.2L410.4 216.4L437.6 217.3L464.7 218.2L491.8 218.8L518.9 219.7L546 220" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 90.8L85.1 146.8L112.2 174.6L139.3 191.6L166.4 202.8L193.6 210.6L220.7 216.7L247.8 221.5L274.9 225.1L302 228.2L329.1 230.9L356.2 233L383.3 234.8L410.4 236.3L437.6 237.9L464.7 239.1L491.8 240L518.9 241.2L546 242.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 160.4L85.1 194.3L112.2 211.2L139.3 221.2L166.4 227.9L193.6 232.7L220.7 236.3L247.8 239.4L274.9 241.5L302 243.3L329.1 244.8L356.2 246L383.3 247.2L410.4 248.1L437.6 249L464.7 250L491.8 250.6L518.9 251.2L546 251.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">United Kingdom</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="200.8" y="40" style="fill:var(--muted)">United States</text><line x1="304.4" x2="316.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="320.4" y="40" style="fill:var(--muted)">Canada</text><text class="fibub-mark" x="546" y="330" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Closing costs as a percent of the price from calc() in src/lib/everyday/closing-costs-calculator.ts with the tool's default estimates. The curves fall because most fees are fixed amounts; only the transfer tax placeholder and US lender fees grow with the price. Your real fees will differ.</figcaption></figure>
<!-- /fig:share -->

The curves fall because most fees are fixed amounts. That is why a small purchase has a bigger closing-cost bite, and why the exact figure matters most at lower prices.

## Where it is used

- **First-time buyers** working out how much cash they need beyond the down payment.
- **Comparing offers.** A seller credit or a lender with no fees changes the cash to close.
- **Sellers and agents** estimating what a buyer must have ready.
- **Moving between countries**, where the mix of fees is quite different.

## Common mistakes

- **Using one percent for everything.** Some fees are fixed, some are percents; the split matters.
- **Forgetting the transfer tax.** It is often the largest line.
- **Skipping the inspection to save money.** It is cheap against the repairs it can find.
- **Treating estimates as quotes.** Always get written figures and check the official source.

## Questions people ask

**Can closing costs be rolled into the mortgage?** Sometimes, in some places; it raises the loan and the interest. Ask your lender.

**Do first-time buyers get relief?** Often on the transfer tax. The dedicated calculators include the rebates they know about.

**Is this a quote?** No. It is an estimate to plan with.
