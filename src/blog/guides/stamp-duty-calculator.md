---
title: "How stamp duty is worked out in the UK: slices, reliefs and surcharges"
seoTitle: "How UK stamp duty is worked out: slices and reliefs"
summary: "Why UK property tax is charged in slices, how first-time buyer relief and second-home surcharges change it, and how England, Scotland and Wales differ."
tools: [stamp-duty-calculator, mortgage-calculator, rent-vs-buy, uk-income-tax]
updated: 2026-12-07
sources:
  - "England and Northern Ireland, Stamp Duty Land Tax: GOV.UK, Residential property rates, https://www.gov.uk/stamp-duty-land-tax/residential-property-rates (checked 2026-12-05): 0% to £125,000, 2% to £250,000, 5% to £925,000, 10% to £1.5 million, 12% above; first-time buyers 0% to £300,000 and 5% to £500,000, no relief above £500,000; 5% surcharge for an additional property; 2% surcharge for non-UK residents. Check the official source."
  - "Scotland, Land and Buildings Transaction Tax: Revenue Scotland, https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property (checked 2026-12-05): 0% to £145,000, 2% to £250,000, 5% to £325,000, 10% to £750,000, 12% above; first-time buyers' nil band £175,000. Additional Dwelling Supplement 8% from 5 December 2024: https://www.revenue.scot/news-publications/news/scottish-budget-2025-2026-changes-land-buildings. fibub could not confirm from the official pages whether the Scottish Budget 2026 to 2027 changed these bands, so check Revenue Scotland before relying on the figure."
  - "Wales, Land Transaction Tax: GOV.WALES, https://www.gov.wales/land-transaction-tax-rates-and-bands (checked 2026-12-05): main rates 0% to £225,000, 6% to £400,000, 7.5% to £750,000, 10% to £1.5 million, 12% above; higher residential rates from 11 December 2024: 5% to £180,000, 8.5% to £250,000, 10% to £400,000, 12.5% to £750,000, 15% to £1.5 million, 17% above. The higher rates do not apply to a purchase under £40,000: GOV.WALES, Higher rates for purchases of residential property: technical guidance (LTTA/8060), https://www.gov.wales/higher-rates-purchases-residential-property-technical-guidance (checked 2026-12-05)."
---

When you buy a home in the UK you pay a one-off tax on the price. In England and Northern Ireland it is Stamp Duty Land Tax (SDLT), in Scotland Land and Buildings Transaction Tax (LBTT), and in Wales Land Transaction Tax (LTT). All three work the same way, in slices, but the slices, reliefs and surcharges differ. This article explains the method behind the stamp duty calculator, for buyers, movers and anyone comparing places to live. It is general education, not tax or legal advice: rules change, so check the official source. To see what the loan will cost each month, use the [[mortgage-calculator]]; to weigh buying against renting, try [[rent-vs-buy]]; and to check what your pay leaves for a deposit, see [[uk-income-tax]].

## What it is

The tax is **banded**, like income tax. The price is cut into slices, each slice is taxed at its own rate, and the slice amounts are added up:

**Tax = Σ (part of the price inside band k) × rate k**

So moving into a higher band only raises the rate on the pounds above that band's start, never on the whole price. A £1 rise in price can never add more than one band's rate in tax.

Three things change the bands:

- **First-time buyer relief.** In England and Northern Ireland, a buyer who has never owned a home anywhere pays 0% up to £300,000 and 5% from there to £500,000. Above £500,000 the relief is lost completely and the normal bands apply to the whole price. In Scotland the 0% band grows from £145,000 to £175,000. Wales has no first-time buyer relief, but its 0% band already runs to £225,000.
- **Owning another home.** Buying while you will still own another home (a second home or a buy-to-let) costs more. England adds 5% of the **whole price**. Scotland adds the Additional Dwelling Supplement (ADS), 8% of the whole price. Wales uses a separate, higher table. None of these apply to a purchase under £40,000.
- **Not living in the UK.** In England and Northern Ireland, buyers who are not UK resident pay another 2% of the whole price. Scotland and Wales have no such surcharge.

A whole-price surcharge is a big jump, because every pound is charged, not just the top slice.

## How to use it

1. Choose where the home is: England or Northern Ireland, Scotland, or Wales. The tax name changes with it.
2. Type the price you are paying.
3. Tick "first-time buyer" or "I will own another home afterwards" if either is true.
4. For England and Northern Ireland, tick the non-resident box if you live outside the UK.
5. Read the tax, its share of the price and the price plus tax, then the table that shows each slice and any surcharge line.
6. Press **Copy result** for a one-line summary to paste into notes or a message to your conveyancer.

## A worked example

Sam is looking at homes priced at **£450,000**.

**In England, a home mover (not first-time):**

- 0% on the first £125,000: £0.
- 2% on £125,000 to £250,000: 2% × £125,000 = £2,500.
- 5% on £250,000 to £450,000: 5% × £200,000 = £10,000.
- SDLT: **£12,500**, 2.78% of the price.

**As a first-time buyer:** 0% on £300,000 and 5% on the next £150,000 = **£7,500**, saving £5,000. If Sam also lived abroad, add 2% × £450,000 = £9,000: **£16,500**.

**As a second home:** £12,500 plus 5% × £450,000 (£22,500) = **£35,000**, 7.78% of the price.

**The same price in Scotland:** 2% × £105,000 + 5% × £75,000 + 10% × £125,000 = £2,100 + £3,750 + £12,500 = **£18,350**. A first-time buyer pays **£17,750**. With the 8% ADS (£36,000) it is **£54,350**.

**In Wales:** 6% × £175,000 + 7.5% × £50,000 = £10,500 + £3,750 = **£14,250**. On the higher rates: £9,000 + £5,950 + £15,000 + £6,250 = **£36,200**.

The same house can cost anywhere from £7,500 to £54,350 in tax, depending only on where it is and who is buying.

## Checked with the tools

Every figure above was run through the calculator's own maths (`src/lib/money/stamp-duty.ts`) in Node with `stampDuty()`, for each country and each box. While checking, we found that the Welsh higher rates were charged even below £40,000; GOV.WALES says they do not apply there, so the tool now uses the main rates below £40,000, with a check added to its tests.

The chart below runs `stampDuty()` for prices from £0 to £750,000 in each country, without surcharges. The dashed first-time buyer line jumps to the main England line above £500,000, where the relief stops.

<!-- fig:prices -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="At £450,000 the tax is £12.5k in England (£7.5k for a first-time buyer), £18.35k in Scotland and £14.25k in Wales. First-time relief in England stops above £500,000, so the dashed line jumps to the main line there." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Tax on one home, main rates</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Tax on one home, main rates</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="172.2" y2="172.2" style="stroke:var(--line)"/><text x="52" y="176.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="102.4" y2="102.4" style="stroke:var(--line)"/><text x="52" y="106.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="188.1" x2="188.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="188.1" y="259" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="318.3" x2="318.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="318.3" y="259" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="448.4" x2="448.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="448.4" y="259" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Price (£ thousand)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Tax (£ thousand)</text><line x1="350.8" x2="350.8" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="346.8" y="62" text-anchor="end" style="fill:var(--muted)">£450,000</text><path d="M58 242L66.1 242L74.3 242L82.4 242L90.5 242L98.7 242L106.8 242L114.9 242L123.1 242L131.2 242L139.3 242L147.5 241.1L155.6 240.3L163.7 239.4L171.9 238.5L180 237.6L188.1 236.8L196.3 235.9L204.4 235L212.5 234.1L220.7 233.3L228.8 231.1L236.9 228.9L245.1 226.7L253.2 224.5L261.3 222.4L269.5 220.2L277.6 218L285.7 215.8L293.9 213.6L302 211.5L310.1 209.3L318.3 207.1L326.4 204.9L334.5 202.7L342.7 200.5L350.8 198.4L358.9 196.2L367.1 194L375.2 191.8L383.3 189.6L391.5 187.5L399.6 185.3L407.7 183.1L415.9 180.9L424 178.7L432.1 176.5L440.3 174.4L448.4 172.2L456.5 170L464.7 167.8L472.8 165.6L480.9 163.5L489.1 161.3L497.2 159.1L505.3 156.9L513.5 154.7L521.6 152.5L529.7 150.4L537.9 148.2L546 146" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L66.1 242L74.3 242L82.4 242L90.5 242L98.7 242L106.8 242L114.9 242L123.1 242L131.2 242L139.3 242L147.5 242L155.6 242L163.7 242L171.9 242L180 242L188.1 242L196.3 242L204.4 242L212.5 242L220.7 242L228.8 242L236.9 242L245.1 242L253.2 242L261.3 239.8L269.5 237.6L277.6 235.5L285.7 233.3L293.9 231.1L302 228.9L310.1 226.7L318.3 224.5L326.4 222.4L334.5 220.2L342.7 218L350.8 215.8L358.9 213.6L367.1 211.5L375.2 209.3L383.3 207.1L391.5 187.5L399.6 185.3L407.7 183.1L415.9 180.9L424 178.7L432.1 176.5L440.3 174.4L448.4 172.2L456.5 170L464.7 167.8L472.8 165.6L480.9 163.5L489.1 161.3L497.2 159.1L505.3 156.9L513.5 154.7L521.6 152.5L529.7 150.4L537.9 148.2L546 146" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 242L66.1 242L74.3 242L82.4 242L90.5 242L98.7 242L106.8 242L114.9 242L123.1 242L131.2 242L139.3 242L147.5 242L155.6 241.7L163.7 240.8L171.9 239.9L180 239L188.1 238.2L196.3 237.3L204.4 236.4L212.5 235.5L220.7 234.7L228.8 232.5L236.9 230.3L245.1 228.1L253.2 225.9L261.3 223.8L269.5 221.6L277.6 217.2L285.7 212.9L293.9 208.5L302 204.1L310.1 199.8L318.3 195.4L326.4 191L334.5 186.7L342.7 182.3L350.8 177.9L358.9 173.6L367.1 169.2L375.2 164.9L383.3 160.5L391.5 156.1L399.6 151.8L407.7 147.4L415.9 143L424 138.7L432.1 134.3L440.3 129.9L448.4 125.6L456.5 121.2L464.7 116.9L472.8 112.5L480.9 108.1L489.1 103.8L497.2 99.4L505.3 95L513.5 90.7L521.6 86.3L529.7 81.9L537.9 77.6L546 73.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L66.1 242L74.3 242L82.4 242L90.5 242L98.7 242L106.8 242L114.9 242L123.1 242L131.2 242L139.3 242L147.5 242L155.6 242L163.7 242L171.9 242L180 242L188.1 242L196.3 242L204.4 242L212.5 239.4L220.7 236.8L228.8 234.1L236.9 231.5L245.1 228.9L253.2 226.3L261.3 223.7L269.5 221.1L277.6 218.4L285.7 215.8L293.9 213.2L302 210.6L310.1 208L318.3 205.3L326.4 202.1L334.5 198.8L342.7 195.5L350.8 192.3L358.9 189L367.1 185.7L375.2 182.4L383.3 179.2L391.5 175.9L399.6 172.6L407.7 169.3L415.9 166.1L424 162.8L432.1 159.5L440.3 156.3L448.4 153L456.5 149.7L464.7 146.4L472.8 143.2L480.9 139.9L489.1 136.6L497.2 133.3L505.3 130.1L513.5 126.8L521.6 123.5L529.7 120.3L537.9 117L546 113.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">England</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="150.4" y="40" style="fill:var(--muted)">England first-time</text><line x1="290" x2="302" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="306" y="40" style="fill:var(--muted)">Scotland</text><line x1="373.6" x2="385.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="389.6" y="40" style="fill:var(--muted)">Wales</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Tax on buying one home from £0 to £750,000: SDLT in England (also Northern Ireland), with and without first-time buyer relief, LBTT in Scotland and LTT in Wales, at the rates checked on 5 December 2026, without surcharges. Worked out with the calculator's stampDuty(); check the official source.</figcaption></figure>
<!-- /fig:prices -->

## Where it is used

- **Setting a budget.** The tax is usually paid in cash at completion, so it comes out of the same pot as the deposit.
- **Negotiating near a band edge.** Knowing that only the slice above a threshold is taxed stops panic over a price a little above a round number. The first-time buyer cliff at £500,000 is the exception.
- **Buy-to-let planning.** Landlords compare the surcharge in each nation before choosing where to buy.

## Common mistakes

- **Applying the top rate to the whole price.** Only the slice above each threshold pays that rate; work each band out separately.
- **Claiming first-time relief after owning a home abroad.** Any home owned anywhere in the world counts. Check the official source if you once owned a share of a home.
- **Forgetting the £500,000 cliff in England.** At £500,001 a first-time buyer pays the full standard tax.
- **Leaving out the surcharge when you have not sold yet.** If your old home is still yours on completion day, the higher rates can apply. Some can be claimed back after a sale within a set time; ask your conveyancer.

## Questions people ask

**Who pays the tax, buyer or seller?** The buyer. Your conveyancer usually files the return and pays it from your funds.

**Is shared ownership or a new-build different?** There are extra rules for both. The tool covers a plain purchase, so check the official source for those cases.

**Does Northern Ireland have its own tax?** No. It uses the same SDLT as England.
