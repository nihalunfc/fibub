---
title: "How dividends are taxed in the UK: the £500 allowance and why they sit on top of your pay"
seoTitle: "How UK dividends are taxed in 2026-27"
summary: "Why UK dividend tax depends on your other income, how the allowance and the 10.75%, 35.75% and 39.35% rates work, and what happens above £100,000."
tools: [uk-dividend-tax, uk-income-tax, dividend-calculator, uk-pension-relief]
updated: 2026-12-08
sources:
  - "Dividend allowance £500 and dividend tax rates for 6 April 2026 to 5 April 2027 (basic 10.75%, higher 35.75%, additional 39.35%): GOV.UK, Tax on dividends, https://www.gov.uk/tax-on-dividends (checked 2026-12-08). The page does not say whether the rates changed from April 2026."
  - "Personal allowance £12,570, taper over £100,000, basic rate band £37,700 and additional rate from £125,140: as used in this site's UK income tax tool (GOV.UK, https://www.gov.uk/income-tax-rates); not re-opened on 2026-12-08, check the official source."
---

Dividends are taxed differently from pay, and the way they stack on top of your other income surprises people. This guide explains the idea behind the [[uk-dividend-tax]] estimate. For the tax on salary use [[uk-income-tax]], to project what a share portfolio could pay try the [[dividend-calculator]], and to shrink your taxable income with pension payments see [[uk-pension-relief]].

## What it is

A dividend is a share of a company's profit paid to its owners. Outside an ISA or a pension, UK residents pay tax on them under their own rules.

First the **personal allowance** of £12,570 is used on other income, then on dividends. After that comes the **dividend allowance**: the first £500 of dividends is taxed at 0%. The rest is taxed at three rates for 2026-27:

- **10.75%** while your total taxable income is within the basic band (£37,700 above the allowance).
- **35.75%** in the higher band, up to £125,140.
- **39.35%** above that.

Dividends are counted as the **top slice**. Your pay fills the bands first, and the dividends sit above it, so a salary of £50,000 leaves almost no basic band for dividends. The £500 allowance is taxed at 0% but still takes up room in its band, which matters near a boundary.

Between £100,000 and £125,140 the personal allowance shrinks by £1 for every £2, so the tax on the next pound is higher than the headline rate suggests.

## How to use it

1. Type your other taxable income for the year.
2. Type your dividends.
3. Read the tax, the share you pay, and the rate on your next £100.
4. Edit the rates box if a rate or the allowance changes.

## A worked example

Priya has £50,000 of pay and £10,000 of dividends. The allowance covers £12,570 of her pay, leaving £37,430 taxable, so only £270 of basic band is left. Dividends: £270 in the basic band and £9,730 in the higher band. The £500 allowance covers £270 plus £230, so £9,500 is taxed at 35.75%: **£3,396.25**. Had the same £10,000 been her only income, tax would be **£0**.

## Checked with the tools

The numbers come from `divTax()` in `src/lib/money/uk-dividend-tax.ts`, run in Node: £3,396.25 for the example, £0 with no other income, and £3,738.25 on £130,000 of pay (all £9,500 taxed at 39.35%).

The chart varies other income from £0 to £200,000 for £10,000 and £3,000 of dividends. Tax is zero while the dividends fit in the personal allowance, then jumps to basic and higher rates as pay rises. On £50,000 of pay £3,000 of dividends costs £893.75.

<!-- fig:income -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="£10,000 of dividends costs £0 with no other income, £3396.25 on £50,000 pay and £3738.25 on £130,000 pay." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Dividend tax as your other income rises</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Dividend tax as your other income rises</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="262" y2="266" style="stroke:var(--muted)"/><text x="180" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="424" x2="424" y1="262" y2="266" style="stroke:var(--muted)"/><text x="424" y="279" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Other income (£ thousand)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Dividend tax (£)</text><path d="M58 262L64.1 262L70.2 251L76.3 236.8L82.4 222.5L88.5 208.3L94.6 207.9L100.7 207.9L106.8 207.9L112.9 207.9L119 207.9L125.1 207.9L131.2 207.9L137.3 207.9L143.4 207.9L149.5 207.9L155.6 207.9L161.7 178.3L167.8 145.2L173.9 112.1L180 82L186.1 82L192.2 82L198.3 82L204.4 82L210.5 82L216.6 82L222.7 82L228.8 82L234.9 82L241 82L247.1 82L253.2 82L259.3 82L265.4 82L271.5 82L277.6 82L283.7 82L289.8 82L295.9 82L302 82L308.1 82L314.2 82L320.3 82L326.4 82L332.5 82L338.6 82L344.7 77.5L350.8 72.7L356.9 68L363 63.9L369.1 63.9L375.2 63.9L381.3 63.9L387.4 63.9L393.5 63.9L399.6 63.9L405.7 63.9L411.8 63.9L417.9 63.9L424 63.9L430.1 63.9L436.2 63.9L442.3 63.9L448.4 63.9L454.5 63.9L460.6 63.9L466.7 63.9L472.8 63.9L478.9 63.9L485 63.9L491.1 63.9L497.2 63.9L503.3 63.9L509.4 63.9L515.5 63.9L521.6 63.9L527.7 63.9L533.8 63.9L539.9 63.9L546 63.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L64.1 262L70.2 262L76.3 262L82.4 262L88.5 248.2L94.6 247.8L100.7 247.8L106.8 247.8L112.9 247.8L119 247.8L125.1 247.8L131.2 247.8L137.3 247.8L143.4 247.8L149.5 247.8L155.6 247.8L161.7 247.8L167.8 247.8L173.9 244.7L180 214.6L186.1 214.6L192.2 214.6L198.3 214.6L204.4 214.6L210.5 214.6L216.6 214.6L222.7 214.6L228.8 214.6L234.9 214.6L241 214.6L247.1 214.6L253.2 214.6L259.3 214.6L265.4 214.6L271.5 214.6L277.6 214.6L283.7 214.6L289.8 214.6L295.9 214.6L302 214.6L308.1 214.6L314.2 214.6L320.3 214.6L326.4 214.6L332.5 214.6L338.6 214.6L344.7 214.6L350.8 214.6L356.9 213.9L363 209.9L369.1 209.9L375.2 209.9L381.3 209.9L387.4 209.9L393.5 209.9L399.6 209.9L405.7 209.9L411.8 209.9L417.9 209.9L424 209.9L430.1 209.9L436.2 209.9L442.3 209.9L448.4 209.9L454.5 209.9L460.6 209.9L466.7 209.9L472.8 209.9L478.9 209.9L485 209.9L491.1 209.9L497.2 209.9L503.3 209.9L509.4 209.9L515.5 209.9L521.6 209.9L527.7 209.9L533.8 209.9L539.9 209.9L546 209.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">£10,000 of dividends</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="244" y="40" style="fill:var(--muted)">£3,000 of dividends</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From divTax() in the UK dividend tax tool, 2026-27 rates and the £500 allowance. The steps come where dividends cross into the higher band (about £50,270 of income) and the additional band (£125,140); between £100,000 and £125,140 the shrinking personal allowance bends the line.</figcaption></figure>
<!-- /fig:income -->

Why does the order matter? Imagine two people who each get £10,000 of dividends. One has no other income, so the personal allowance swallows the lot. The other earns £50,000, so the same dividends are taxed at the higher rate. The company paid the same dividend; only the pile underneath changed. That is also why moving a little pay into a pension, which lowers your taxable income, can pull dividends back into a cheaper band.

## Where it is used

- **Owner-directors** deciding how to split pay and dividends.
- **Share investors** outside ISAs checking a yearly bill.
- **Couples** comparing who holds shares.

## Common mistakes

- **Thinking the rate is 8.75% for everyone.** It was the old basic rate; check the table above.
- **Counting dividends before pay.** They are always the top slice.
- **Forgetting the allowance.** It gives up to £500 at 0%.
- **Including ISA dividends.** They are tax-free.

## Questions people ask

**Does Scotland have different dividend rates?** No, dividend rates are the same across the UK.

**Is National Insurance charged?** No, only income tax.

**Do I tell HMRC?** Rules on reporting depend on the amount; check the official source.
