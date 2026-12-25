---
title: "How UK inheritance tax bands work: the home allowance, the taper and the 36% rate"
seoTitle: "How UK inheritance tax bands work (2026-27)"
summary: "How the £325,000 band, the £175,000 home band, the £2 million taper, a partner's unused bands and the charity rate fit together to give the tax on an estate."
tools: [uk-inheritance-tax, uk-income-tax, uk-pension-relief, capital-gains]
updated: 2026-12-08
sources:
  - "Nil-rate band £325,000, 40% rate, 36% rate when 10% or more of the net estate goes to charity, and transfer of an unused nil-rate band between spouses and civil partners: GOV.UK, Inheritance Tax, https://www.gov.uk/inheritance-tax (checked 2026-12-08)"
  - "Residence nil-rate band, taper by £1 for every £2 over £2 million (counted on the estate before exemptions), and transfer of an unused band: GOV.UK, Inheritance Tax residence nil-rate band, https://www.gov.uk/guidance/inheritance-tax-residence-nil-rate-band (checked 2026-12-08). The page lists the band as £175,000 from 2020-21 and says it rises with inflation; £175,000 is used as the current figure and is editable."
  - "Announced, not confirmed on the pages opened: unused pensions are due to count in the estate from April 2027, and the bands are frozen for some years; check GOV.UK for the date the freeze ends."
---

Inheritance tax looks like one rate but is really a set of allowances stacked in a certain order. Understanding that order explains why two estates of the same size can owe very different amounts. The [[uk-inheritance-tax]] estimate follows these rules; your own income tax is covered by the [[uk-income-tax]] page, pensions by [[uk-pension-relief]], and gains made while you are alive by [[capital-gains]].

## What it is

When someone dies, the executors add up everything they owned and take off debts and funeral costs. That is the **estate**. Gifts to a **spouse or civil partner** and to **charity** are exempt. What remains is the **chargeable estate**.

Two bands take the first slice of it at 0%. The **nil-rate band** is £325,000. The **residence nil-rate band** is another £175,000, but only for a home (or its value) passed to children, grandchildren or their partners. Anything over the bands is taxed at **40%**.

Three rules adjust that picture:

- **Transfer.** If a husband, wife or civil partner died first and did not use all their bands, the unused share passes to the survivor. A full transfer doubles both.
- **Taper.** If the whole estate is over £2 million, the residence band falls by £1 for every £2 over that line. The taper looks at the estate before exemptions, so a gift to a spouse does not avoid it.
- **Charity rate.** If at least 10% of the baseline amount goes to charity, the taxed part is charged at **36%** instead of 40%. The baseline amount is the estate less spouse gifts and the bands.

Two changes were announced and are not worked out for you: unused pensions are due to join the estate from April 2027, and the bands have been frozen for several years. Check the official source for dates.

## How to use it

1. Enter the estate value after debts.
2. Enter the part that is a home left to descendants.
3. Add gifts to a spouse and charity, and any unused band percentages.
4. Read the tax, then open the working.

## A worked example

An estate of £800,000 holds a £500,000 home left to the children. The bands total £500,000, so £300,000 is taxed at 40%: **£120,000**. With £40,000 left to charity, the baseline is £300,000, 10% of it is £30,000, and £40,000 clears that, so the rate is 36% on £260,000: **£93,600**, which is £26,400 less tax from a £40,000 gift.

## Checked with the tools

The figures above come from `iht()` in `src/lib/money/uk-inheritance-tax.ts`, run in Node, which returned £120,000, £93,600, and £640,000 for a £2.4 million estate with a £1 million home and both bands fully transferred (taper cut £200,000).

The chart plots the tax for a single person and for a survivor with both bands transferred, with a home of £500,000 (or the whole estate if smaller). A £2.4 million estate owes £830,000 for one person; £3.5 million with both bands transferred owes £1,140,000. The slope steepens near £2 million because the home band is tapering away.

<!-- fig:tax -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Tax on a £800,000 estate is £120k for one person and £0k with a transferred band; on £2.4 million it is £830k and £640k." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Inheritance tax by estate size</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Inheritance tax by estate size</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="191.3" y2="191.3" style="stroke:var(--line)"/><text x="52" y="195.3" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="197.4" x2="197.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="197.4" y="279" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="336.9" x2="336.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="336.9" y="279" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="476.3" x2="476.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="476.3" y="279" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Estate value (£ thousand)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Tax (£ thousand)</text><path d="M58 262L65 262L71.9 262L78.9 262L85.9 262L92.9 262L99.8 262L106.8 262L113.8 262L120.7 262L127.7 262L134.7 259.2L141.7 256.3L148.6 253.5L155.6 250.7L162.6 247.9L169.5 245L176.5 242.2L183.5 239.4L190.5 236.6L197.4 233.7L204.4 230.9L211.4 228.1L218.3 225.3L225.3 222.4L232.3 219.6L239.3 216.8L246.2 213.9L253.2 211.1L260.2 208.3L267.1 205.5L274.1 202.6L281.1 199.8L288.1 197L295 194.2L302 191.3L309 188.5L315.9 185.7L322.9 182.9L329.9 180L336.9 177.2L343.8 173L350.8 168.7L357.8 164.5L364.7 160.2L371.7 156L378.7 151.8L385.7 147.5L392.6 144.7L399.6 141.9L406.6 139L413.5 136.2L420.5 133.4L427.5 130.6L434.5 127.7L441.4 124.9L448.4 122.1L455.4 119.3L462.3 116.4L469.3 113.6L476.3 110.8L483.3 107.9L490.2 105.1L497.2 102.3L504.2 99.5L511.1 96.6L518.1 93.8L525.1 91L532.1 88.2L539 85.3L546 82.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L65 262L71.9 262L78.9 262L85.9 262L92.9 262L99.8 262L106.8 262L113.8 262L120.7 262L127.7 262L134.7 262L141.7 262L148.6 262L155.6 262L162.6 262L169.5 262L176.5 262L183.5 262L190.5 262L197.4 262L204.4 259.2L211.4 256.3L218.3 253.5L225.3 250.7L232.3 247.9L239.3 245L246.2 242.2L253.2 239.4L260.2 236.6L267.1 233.7L274.1 230.9L281.1 228.1L288.1 225.3L295 222.4L302 219.6L309 216.8L315.9 213.9L322.9 211.1L329.9 208.3L336.9 205.5L343.8 201.2L350.8 197L357.8 192.7L364.7 188.5L371.7 184.3L378.7 180L385.7 175.8L392.6 171.5L399.6 167.3L406.6 163.1L413.5 158.8L420.5 154.6L427.5 150.3L434.5 146.1L441.4 143.3L448.4 140.5L455.4 137.6L462.3 134.8L469.3 132L476.3 129.1L483.3 126.3L490.2 123.5L497.2 120.7L504.2 117.8L511.1 115L518.1 112.2L525.1 109.4L532.1 106.5L539 103.7L546 100.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">One person</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Widow(er) with both bands transferred</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From iht() in the UK inheritance tax tool: a £500,000 home to children (or the whole estate if smaller), no spouse or charity gift, 2026-27 bands. The kink near £2 million is the residence band shrinking by £1 for every £2.</figcaption></figure>
<!-- /fig:tax -->

## Where it is used

- **Estate planning**: checking whether a house plus savings crosses £500,000 or £1 million.
- **Wills with charity gifts**: seeing when the 36% rate applies.
- **Second deaths**: a survivor using a late partner's bands.

## Common mistakes

- **Assuming the home band applies to any property.** It needs a home passing to direct descendants.
- **Forgetting the taper.** Large estates lose it fast: it is gone at £2.35 million for one band.
- **Missing the transfer.** It must be claimed; keep the first death's papers.
- **Ignoring gifts in the last 7 years**, which this estimate leaves out.

## Questions people ask

**Is anything due on a spouse's estate?** Not on what passes to a UK-domiciled spouse or civil partner.

**Do trusts change this?** Yes; trusts have separate rules, so ask an adviser.

**Is this advice?** No. It is an estimate; check the official source.
