---
title: "How property tax is calculated: assessed value, exemptions and rates"
seoTitle: "How is property tax calculated? Assessed value explained"
summary: "How a property tax bill is built: market value, assessment ratio, exemptions, the rate in percent or mills, flat fees, and how escrow spreads it over the year."
tools: [property-tax-calculator, mortgage-calculator, rent-vs-buy, land-transfer-tax-calculator]
updated: 2026-12-06
sources:
  - "No tax rates are built in. Rates change by city, school district and year: use the rate on your own bill or your assessor or council website, and check the official source."
  - "How rates are quoted is explained from general practice: a mill is one thousandth of a dollar, so 12 mills is $12 per $1,000, the same as 1.2%."
---

A property tax bill is the result of a short chain of steps, and each step is set by a different body: the assessor sets the value, the law sets the ratio and exemptions, and the town, county and school district set the rates. This article explains each link in that chain, so you can read your own bill and see why the property tax calculator asks for what it does. It is general education for buyers, owners and renters thinking of buying; rates and rules differ by place and year, so check the official source for yours. To fold the tax into a monthly home payment, use the [[mortgage-calculator]]; to compare owning with renting, try [[rent-vs-buy]]; and for the one-time tax paid when you buy, see the [[land-transfer-tax-calculator|land transfer tax calculator]].

## What it is

Property tax is a yearly tax on the value of land and buildings. In most places that use a rate, the bill follows the same pattern:

bill = (market value × assessment ratio − exemption) × rate + flat fees

- **Market value** is what the assessor thinks the property would sell for on a set date. It may lag behind real sale prices by a year or more.
- **Assessment ratio** is the share of market value that is taxed. Some places tax 100%; others tax a fixed share such as 60%. The result is the **assessed value**.
- **Exemption** is an amount taken off the assessed value, for example a homestead exemption for a main home, or relief for seniors or veterans where the law allows it. What is left is the **taxable value**.
- **Rate** is how much is charged on each unit of taxable value. It is quoted in three common ways that mean the same thing:
  - percent: 1.2% means $1.20 per $100;
  - **mills**: one mill is one thousandth of a dollar, so 12 mills is $12 per $1,000, which is 1.2%;
  - dollars per $100 of value: 1.2 means 1.2%.
- **Flat fees**, such as garbage collection or a special district charge, are added after the rate.

The **effective rate** is the bill divided by the full market value. It is the fairest way to compare two places, because it includes the ratio, exemptions and fees.

**Escrow** is how many homeowners with a mortgage pay. The lender adds one twelfth of the yearly tax and home insurance to each monthly payment, keeps it in an account, and pays the bills when they are due.

In the UK, council tax works differently: each home is put in a band from A to H, and each band has a fixed yearly charge set by the council, with no rate on the value.

## How to use it

1. Type the **Home value (market or assessed)** from your notice.
2. Set the **Assessment ratio (% of value that is taxed)**; leave 100 if your bill taxes full value.
3. Type the **Tax rate** and choose how **the rate is quoted as**: percent, mills or dollars per $100.
4. Add any **Exemption or homestead amount** and **Flat fees on the bill**.
5. Type **Home insurance a year (for escrow)** and the **Yearly rise in taxable value (%)**.
6. Read the yearly bill, the monthly and escrow amounts, the effective rate, the working, and the five-year table. Copy or download the results.

## A worked example

A home with a market value of **$320,000** is in a place that assesses **60%** of value and charges **28 mills**. The owner gets a **$25,000** exemption, the bill carries **$240** of flat fees, and insurance is **$1,500** a year.

- **Assessed value:** 320,000 × 60% = **$192,000**.
- **Taxable value:** 192,000 − 25,000 = **$167,000**.
- **Tax:** 28 mills is 0.028 per dollar, so 167,000 × 0.028 = 4,676. Adding the fees gives **$4,916 a year**, or **$409.67 a month**.
- **Exemption saving:** 25,000 × 0.028 = **$700** a year.
- **Escrow:** (4,916 + 1,500) ÷ 12 = **$534.67 a month**.
- **Effective rate:** 4,916 ÷ 320,000 = **1.54%** of market value, even though the quoted rate is 2.8%, because only 60% is taxed.
- **Growth:** if taxable value rises 3% a year and the rate and fees stay the same, the bill is **$5,349.59** in year 3 and **$5,660.77** in year 5.

## Checked with the tools

Every figure above was run in Node through the calculator's own `propertyTax()` function in `src/lib/money/property-tax.ts`. The script `scripts/blog-figures/property-tax-calculator-guide.mjs` then used the same function for homes from $100,000 to $1,000,000 at an example rate of 1.2%, with and without an exemption.

<!-- fig:exempt -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With a $50,000 exemption the tax is 0.6% of a $100,000 home and 1.14% of a $1,000,000 home; with none it is 1.2% throughout." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A fixed exemption at a 1.2% rate: share of value paid</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A fixed exemption at a 1.2% rate: share of value paid</text><line x1="58" x2="546" y1="226.8" y2="226.8" style="stroke:var(--line)"/><text x="52" y="230.8" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="546" y1="176.3" y2="176.3" style="stroke:var(--line)"/><text x="52" y="180.3" text-anchor="end" style="fill:var(--muted)">0.8</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="75.3" y2="75.3" style="stroke:var(--line)"/><text x="52" y="79.3" text-anchor="end" style="fill:var(--muted)">1.2</text><line x1="112.2" x2="112.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="112.2" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="329.1" x2="329.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="329.1" y="269" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="437.6" x2="437.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="437.6" y="269" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Home value ($ thousand)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Tax as % of value</text><path d="M58 75.3L71.6 75.3L85.1 75.3L98.7 75.3L112.2 75.3L125.8 75.3L139.3 75.3L152.9 75.3L166.4 75.3L180 75.3L193.6 75.3L207.1 75.3L220.7 75.3L234.2 75.3L247.8 75.3L261.3 75.3L274.9 75.3L288.4 75.3L302 75.3L315.6 75.3L329.1 75.3L342.7 75.3L356.2 75.3L369.8 75.3L383.3 75.3L396.9 75.3L410.4 75.3L424 75.3L437.6 75.3L451.1 75.3L464.7 75.3L478.2 75.3L491.8 75.3L505.3 75.3L518.9 75.3L532.4 75.3L546 75.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 151L71.6 135.9L85.1 125.8L98.7 118.4L112.2 113.1L125.8 108.8L139.3 105.5L152.9 102.8L166.4 100.5L180 98.5L193.6 97L207.1 95.4L220.7 94.2L234.2 93.2L247.8 92.2L261.3 91.2L274.9 90.4L288.4 89.6L302 89.1L315.6 88.4L329.1 87.9L342.7 87.4L356.2 86.9L369.8 86.4L383.3 86.1L396.9 85.6L410.4 85.4L424 85.1L437.6 84.6L451.1 84.3L464.7 84.1L478.2 83.8L491.8 83.6L505.3 83.3L518.9 83.3L532.4 83.1L546 82.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 226.8L71.6 196.5L85.1 176.3L98.7 161.9L112.2 151L125.8 142.7L139.3 135.9L152.9 130.3L166.4 125.8L180 122L193.6 118.4L207.1 115.6L220.7 113.1L234.2 110.9L247.8 108.8L261.3 107.1L274.9 105.5L288.4 104L302 102.8L315.6 101.5L329.1 100.5L342.7 99.5L356.2 98.5L369.8 97.7L383.3 97L396.9 96.2L410.4 95.4L424 94.7L437.6 94.2L451.1 93.7L464.7 93.2L478.2 92.7L491.8 92.2L505.3 91.7L518.9 91.2L532.4 90.9L546 90.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">No exemption</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">$25,000 off</text><line x1="275.6" x2="287.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="291.6" y="40" style="fill:var(--muted)">$50,000 off</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Yearly property tax as a share of home value at a 1.2% rate, with no exemption and with $25,000 or $50,000 taken off first. A fixed exemption matters most on cheaper homes. Worked out with propertyTax() from the tool; the rate is an example, not any real town's.</figcaption></figure>
<!-- /fig:exempt -->

A fixed exemption is worth the same dollar amount to every home ($600 a year for $50,000 at 1.2%), so it cuts the effective rate on a $100,000 home to 0.6% but on a $1,000,000 home only to 1.14%.

## Where it is used

- **Buying a home.** Lenders add tax and insurance to the monthly payment when deciding what you can afford.
- **Appealing an assessment.** Owners who think the assessed value is too high compare it with recent sales nearby.
- **Landlords and investors** include property tax in the running costs that rents must cover.
- **Civics lessons.** A tax bill shows how schools, roads and services are paid for locally.

## Common mistakes

- **Using the quoted rate on full market value** when only part is assessed. Apply the ratio first.
- **Mixing up mills and percent.** 20 mills is 2%, not 20%. Divide mills by 10 to get percent.
- **Forgetting the exemption needs an application.** In many places a homestead exemption is not automatic. Check the official source.
- **Assuming the bill stays the same after buying.** Some places reassess on sale, and caps that protected the previous owner may not carry over.

## Questions people ask

**Why did my tax go up when the rate did not change?** The assessed value rose. A 3% rise in taxable value means a 3% rise in tax at the same rate.

**Is property tax paid in advance or arrears?** It depends on the place. Some bill for the current year, others for the year just past; your bill or council website says which.

**Do renters pay property tax?** Not directly, but landlords usually build it into the rent.
