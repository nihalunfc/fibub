---
title: "Why one clothing size means different things in the US, UK, EU and Japan"
summary: "How clothing sizes are built from body measurements, why a UK 12 is a US 8 and an EU 40, why vanity sizing exists, and how to choose when bust, waist and hip disagree."
tools: [clothing-size-converter, shoe-size-converter, unit-converter, helmet-size]
updated: 2026-12-06
sources:
  - "fibub's chart is a rounded summary of the widely published size systems, not a copy of any one table: US women's sizes follow the ASTM D5585 / D6240 sizing tables, EU sizes follow EN 13402, Australia follows AS 1344 and Japan follows JIS L 4005 (all are paid standards; fibub did not copy them). Common conversions used: women's US = UK minus 4, EU = UK plus 28, Australia = UK; men's US and UK size = chest (tops) or waist (trousers) in inches. Body ranges are rounded to whole centimetres. Retail brands differ, so check the brand's own chart. Prepared 2026-12-08."
  - "Spot-checked 2026-12-08: the women's UK, US, EU and Australia columns match the ASOS women's dress size guide (asos.com/discover/size-charts/women/dresses: UK 12 = US 8 = EU 40 = AU 12); the women's Japan sizes (US 4 = JP 7, US 8 = JP 11) and men's Japan letters for tops (US/UK 36 = JP M, 40 = LL, 42 = 3L) follow Mercari Japan's size chart (gl.help.jp.mercari.com/en/guide/articles/gl_0014). Body measurements in cm are a rounded middle of such charts; ASOS's are 2 to 4 cm smaller at the small sizes."
---

A clothing size is a label for a range of body measurements, and each region labels the ranges differently. That is why a dress that is a UK 12 is a US 8 in an American shop and a 40 in a European one. This guide explains the pattern behind the numbers, so you can read a foreign size chart without guessing. It helps when you order from abroad, buy a gift or travel. For feet, see [[shoe-size-converter]]; for head size when buying a hat or helmet, [[helmet-size]]; and [[unit-converter]] changes centimetres to inches.

## What it is

Most adult sizes are built on three body measurements: **bust or chest** (around the fullest part), **waist** (the narrowest part) and **hip** (the widest part). Each size covers a range of each. Then each country numbers the ranges in its own way.

For women's clothes the common pattern is a fixed offset from the UK number:

- **US** = UK minus 4 (UK 12 is US 8).
- **EU** = UK plus 28 (UK 12 is EU 40).
- **Australia** = UK (UK 12 is AU 12).
- **Japan** is the US number plus 3 (UK 12 is US 8, so JP 11).

For men, the US and UK size is simply the **chest in inches** for jackets and shirts, and the **waist in inches** for trousers. The EU number is higher by a fixed amount, and Japan uses letters such as M, L, LL and 3L, which run about one size small compared with Western letters.

**Vanity sizing** is the habit of brands labelling the same body as a smaller number over the years. It is the main reason a 12 at one shop can feel like a 10 at another. Standards exist (EN 13402 in Europe, ASTM in the US), but brands are free to ignore them.

## How to use it

1. Choose what you are buying: women's tops and dresses, women's trousers and skirts, men's tops or men's trousers.
2. Choose centimetres or inches for body measurements.
3. Pick the system and size you know and read the others.
4. Or type your own bust or chest, waist and hip to see which size they point to.
5. Check the answer against the brand's own chart before you order.

## A worked example

Two women's examples, measured in centimetres:

- Bust 96, waist 78, hip 104. Bust falls in the UK 14 range, waist in UK 14 and hip in UK 14. The result is **UK 14, US 10, EU 42, AU 14, JP 13, letter M**.
- Bust 89, waist 66, hip 98. Bust and waist suit UK 10 and 8, but hip is in the UK 12 range, so the tool shows **UK 12, US 8, EU 40, AU 12, JP 11, letter M**, with the hip as the deciding measurement.

For men, a chest of 102 cm is about 40 inches: **US/UK 40, EU 50, Japan LL, letter L**. A waist of 86 cm (34 inches) in trousers gives **US/UK 34, EU 50, Japan L**.

## Checked with the tools

We asked the tool's own `byMeasure()` (`src/lib/gaps/clothing-size-converter.ts`) for the women's tops and dresses size at every whole centimetre from 70 to 130, one measurement at a time.

<!-- fig:bytape -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The same UK size needs a bust about 20 cm larger than the waist and a hip about 6 cm larger than the bust, so one body can land on different sizes at bust, waist and hip." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Women's UK size for one measurement at a time</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Women's UK size for one measurement at a time</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">110</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">130</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Measurement (cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">UK size</text><path d="M58 272L66.1 272L74.3 272L82.4 272L90.5 272L98.7 272L106.8 272L114.9 272L123.1 272L131.2 272L139.3 272L147.5 272L155.6 244.3L163.7 244.3L171.9 244.3L180 216.5L188.1 216.5L196.3 216.5L204.4 188.8L212.5 188.8L220.7 188.8L228.8 161L236.9 161L245.1 161L253.2 161L261.3 133.3L269.5 133.3L277.6 133.3L285.7 133.3L293.9 105.5L302 105.5L310.1 105.5L318.3 105.5L326.4 77.8L334.5 77.8L342.7 77.8L350.8 77.8L358.9 77.8L367.1 50L375.2 50L383.3 50L391.5 50L399.6 50L407.7 50L415.9 50L424 50L432.1 50L440.3 50L448.4 50L456.5 50L464.7 50L472.8 50L480.9 50L489.1 50L497.2 50L505.3 50L513.5 50L521.6 50L529.7 50L537.9 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 188.8L66.1 161L74.3 161L82.4 161L90.5 161L98.7 133.3L106.8 133.3L114.9 133.3L123.1 133.3L131.2 105.5L139.3 105.5L147.5 105.5L155.6 105.5L163.7 105.5L171.9 77.8L180 77.8L188.1 77.8L196.3 77.8L204.4 77.8L212.5 50L220.7 50L228.8 50L236.9 50L245.1 50L253.2 50L261.3 50L269.5 50L277.6 50L285.7 50L293.9 50L302 50L310.1 50L318.3 50L326.4 50L334.5 50L342.7 50L350.8 50L358.9 50L367.1 50L375.2 50L383.3 50L391.5 50L399.6 50L407.7 50L415.9 50L424 50L432.1 50L440.3 50L448.4 50L456.5 50L464.7 50L472.8 50L480.9 50L489.1 50L497.2 50L505.3 50L513.5 50L521.6 50L529.7 50L537.9 50L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L66.1 272L74.3 272L82.4 272L90.5 272L98.7 272L106.8 272L114.9 272L123.1 272L131.2 272L139.3 272L147.5 272L155.6 272L163.7 272L171.9 272L180 272L188.1 272L196.3 272L204.4 244.3L212.5 244.3L220.7 244.3L228.8 216.5L236.9 216.5L245.1 216.5L253.2 188.8L261.3 188.8L269.5 188.8L277.6 161L285.7 161L293.9 161L302 161L310.1 133.3L318.3 133.3L326.4 133.3L334.5 133.3L342.7 105.5L350.8 105.5L358.9 105.5L367.1 105.5L375.2 77.8L383.3 77.8L391.5 77.8L399.6 77.8L407.7 77.8L415.9 50L424 50L432.1 50L440.3 50L448.4 50L456.5 50L464.7 50L472.8 50L480.9 50L489.1 50L497.2 50L505.3 50L513.5 50L521.6 50L529.7 50L537.9 50L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Bust</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">Waist</text><line x1="174.8" x2="186.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="190.8" y="40" style="fill:var(--muted)">Hip</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. byMeasure() from the clothing size converter, asked for each whole centimetre from 70 to 130 in the women's tops and dresses chart, one measurement at a time. The chart is fibub's rounded summary, so a brand's own chart may differ by a size.</figcaption></figure>
<!-- /fig:bytape -->

The three lines are staircases of the same height but shifted: the same UK size needs a bust about 20 cm larger than the waist, and a hip about 6 cm larger than the bust. A body that is a UK 10 at the waist can be a UK 12 at the hip, which is why the tool, like most shops, uses the largest size any measurement needs. Each UK size covers a band only a few centimetres wide.

## Where it is used

- **Online shopping across borders.** Convert before you add to the basket, then read the brand's own size guide.
- **Travel packing and gifts.** Buy for someone abroad using the system they know.
- **Costume, uniform and workwear orders.** Suppliers often use one system, so a team across countries needs a converter.
- **Tailoring and sewing.** Patterns use their own charts; matching them to body measurements helps.

## Common mistakes

- **Using a size chart from another brand.** Use the chart of the shop where you are buying.
- **Measuring over thick clothes.** Measure over thin layers, with the tape snug but not tight.
- **Choosing by waist alone.** Look at bust, waist and hip together. Pick the larger when they disagree.
- **Assuming Japanese letters match Western ones.** A Japanese M is often a Western S.
- **Treating the result as exact.** The chart is a rounded summary; brands vary.

## Questions people ask

**Why do two shops give different numbers for me?** Their cuts and vanity sizing differ. Trust the brand's own chart and its reviews over any converter.

**What if I am between sizes?** Most people choose the larger one, then have it taken in if needed.

**Are dress shirts covered?** No. Dress shirts use neck and sleeve length, which are different measurements.
