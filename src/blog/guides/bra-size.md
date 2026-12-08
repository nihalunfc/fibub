---
title: "How bra band and cup sizes are worked out from two measurements"
summary: "The rule behind band and cup letters, why the same cup letter differs between countries, and what sister sizes are. A starting point for trying on, not a fitting."
tools: [bra-size, body-measures, shoe-size-converter, unit-converter]
updated: 2026-12-06
sources:
  - "Band and cup method (band is the under-bust to the nearest even inch, one inch of difference per cup step) and the UK, US, EU and Australian cup letter and band tables, as summarised on Wikipedia's Bra size page (en.wikipedia.org/wiki/Bra_size: band equivalents table and cup letter sequences), checked 2026-12-08. Australian cups follow the UK letters up to DD and then go on E, F, G, H without doubled letters."
  - "EU bands are in centimetres (70 = UK 32, with 5 cm per 2 inches) and Australian bands are UK band minus 22 (UK 32 = AU 10), checked 2026-12-08."
  - "Brands and fitters use different methods and sizing. This is a guide, not a fitting; check the official size chart of the brand you buy."
---

A bra size such as 32F is two numbers in one code, and each comes from a different measurement. Knowing the rule helps you read size charts, understand why a "32F" in one shop is a "32G" in another, and decide what to try next when a fit is off. This guide is for anyone shopping for bras, and for parents helping a teenager. It is general information, not a fitting or medical advice. If you have pain, surgery or a medical reason for a special bra, ask a qualified fitter or your health professional. To keep your other measurements in one place, see [[body-measures]]; for shoes, use [[shoe-size-converter]]; and [[unit-converter]] changes centimetres to inches.

## What it is

The most common method has two steps.

1. **Band.** Measure the ribcage snugly just under the bust (the under-bust). Round it to the nearest even number of inches. That is the band. 29.9 in becomes 30.
2. **Cup.** Measure around the fullest part of the bust. Subtract the band. Each inch of difference is one cup step: 1 inch is A, 2 is B, 3 is C, and so on.

So the cup letter is not a volume on its own. It is a difference, and the same letter means a bigger cup on a bigger band. That is the idea behind **sister sizes**: 30F, 32E and 34DD have roughly the same cup volume. Going one band size down (two inches) and one cup up keeps volume the same, which helps when a band feels loose but the cup fits.

Different countries then write the same step in different ways. After D the letters drift apart. UK cups go D, DD, E, F, FF, G; US goes D, DD, DDD or F, G; EU goes D, E, F, G; Australia follows the UK letters to DD, then E, F, G. EU bands are in centimetres (70 for a UK 32), and Australian bands are the UK band minus 22.

## How to use it

1. Wear a thin unpadded bra, or none. Measure under the bust with a soft tape, level and firm but not tight.
2. Measure around the fullest part of the bust, tape level and not squashing.
3. Choose cm or inches and type both numbers.
4. Read the sizes in UK, US, EU and Australian systems, and the sister sizes.
5. Try the starting size and its sisters, and judge by comfort.

## A worked example

Under-bust 82 cm and bust 98 cm. In inches that is 32.3 and 38.6.

- Band: 32.3 rounds to the nearest even number, **32**.
- Difference: 38.6 - 32 = 6.6, rounded to **7**, which is cup step 7.
- Result: **UK 32F, US 32G, EU 70G, AU 10F.**
- Sister sizes: **30FF** and **34E**.

Notice the same step is F in the UK and G in the US. Nothing is wrong: the lettering is different.

## Checked with the tools

We ran bust measurements from 80 to 120 cm through the tool's own `calc()` (`src/lib/everyday/bra-size.ts`) for four different under-bust values and plotted the cup step.

<!-- fig:cupstep -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="For a fixed bust, a bigger under-bust gives a smaller cup step, because the cup step is the bust minus the band in inches." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cup step for the same bust with different bands</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cup step for the same bust with different bands</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="235" y2="235" style="stroke:var(--line)"/><text x="52" y="239" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">110</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Bust (cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cup step (0 = AA, 1 = A, 2 = B ...)</text><path d="M58 216.5L70.2 198L82.4 198L94.6 179.5L106.8 179.5L119 179.5L131.2 161L143.4 161L155.6 142.5L167.8 142.5L180 142.5L192.2 124L204.4 124L216.6 105.5L228.8 105.5L241 105.5L253.2 87L265.4 87L277.6 68.5L289.8 68.5L302 68.5L314.2 50L326.4 50L338.6 31.5L350.8 31.5L363 31.5L375.2 13L387.4 13L399.6 -5.5L411.8 -5.5L424 -5.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 253.5L70.2 235L82.4 235L94.6 216.5L106.8 216.5L119 216.5L131.2 198L143.4 198L155.6 179.5L167.8 179.5L180 179.5L192.2 161L204.4 161L216.6 142.5L228.8 142.5L241 142.5L253.2 124L265.4 124L277.6 105.5L289.8 105.5L302 105.5L314.2 87L326.4 87L338.6 68.5L350.8 68.5L363 68.5L375.2 50L387.4 50L399.6 31.5L411.8 31.5L424 31.5L436.2 13L448.4 13L460.6 13L472.8 -5.5L485 -5.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M82.4 272L94.6 253.5L106.8 253.5L119 253.5L131.2 235L143.4 235L155.6 216.5L167.8 216.5L180 216.5L192.2 198L204.4 198L216.6 179.5L228.8 179.5L241 179.5L253.2 161L265.4 161L277.6 142.5L289.8 142.5L302 142.5L314.2 124L326.4 124L338.6 105.5L350.8 105.5L363 105.5L375.2 87L387.4 87L399.6 68.5L411.8 68.5L424 68.5L436.2 50L448.4 50L460.6 50L472.8 31.5L485 31.5L497.2 13L509.4 13L521.6 13L533.8 -5.5L546 -5.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M155.6 253.5L167.8 253.5L180 253.5L192.2 235L204.4 235L216.6 216.5L228.8 216.5L241 216.5L253.2 198L265.4 198L277.6 179.5L289.8 179.5L302 179.5L314.2 161L326.4 161L338.6 142.5L350.8 142.5L363 142.5L375.2 124L387.4 124L399.6 105.5L411.8 105.5L424 105.5L436.2 87L448.4 87L460.6 87L472.8 68.5L485 68.5L497.2 50L509.4 50L521.6 50L533.8 31.5L546 31.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Under-bust 70 cm</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Under-bust 76 cm</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="356.4" y="40" style="fill:var(--muted)">Under-bust 82 cm</text><line x1="481.6" x2="493.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="497.6" y="40" style="fill:var(--muted)">Under-bust 88 cm</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. calc() from the bra size tool, asked for every whole centimetre of bust from 80 to 120 with four under-bust measurements. The lines climb in steps because the band is a whole even number and the cup step is rounded to a whole inch.</figcaption></figure>
<!-- /fig:cupstep -->

For a 98 cm bust, an under-bust of 70, 76, 82 and 88 cm gives UK 28H, 30G, 32F and 34DD. The bust is the same each time, but a larger band means a smaller cup step, which is why the lines on the chart sit lower as the under-bust grows. The staircase shape comes from rounding the band to an even inch and the difference to a whole inch.

## Where it is used

- **Shopping online.** Brands list the band and cup in their own country system, and this lets you translate.
- **Gifts and returns.** Knowing sister sizes tells you what to order when the first size is not quite right.
- **Teen and post-pregnancy fits.** Bodies change; remeasure now and then.
- **Sports and nursing bras.** These often come in S, M, L. The measurements still show which size range to choose.

## Common mistakes

- **Measuring over a thick padded bra.** It adds inches and gives a cup that is too big.
- **Pulling the tape tight or letting it droop.** Keep it level around the back and firm but comfortable.
- **Treating the cup letter alone as size.** A D on a 28 band is not the same as a D on a 38 band. Always read band and cup together.
- **Ignoring the shape and style.** Wires, stretch and cut change the fit. Use the result as a starting point and try two or three sizes.

## Questions people ask

**Why does the tool round the band to an even number?** Most charts sell bands in steps of two inches, so measurements are matched to the nearest one.

**Should I add inches to the under-bust?** Some older methods did. The tool does not, and brands differ, so check the brand's own chart.

**Does cup size change with weight?** It can. Remeasure after big changes in weight, pregnancy or feeding.
