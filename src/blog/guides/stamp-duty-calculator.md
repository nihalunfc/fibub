---
title: "How stamp duty is worked out in the UK: slices, reliefs and surcharges"
seoTitle: "How UK stamp duty is worked out: slices and reliefs"
summary: "Why UK property tax is charged in slices, how first-time buyer relief and second-home surcharges change it, and how England, Scotland and Wales differ."
tools: [stamp-duty-calculator, mortgage-calculator, rent-vs-buy, uk-income-tax]
updated: 2026-12-05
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
