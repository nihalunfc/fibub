---
title: "Why a queen bed is not the same size in every country"
seoTitle: "Why bed sizes differ between countries"
summary: "How mattress names map across the US, UK, Europe, India and Australia, why sheets from abroad slip off, and how deep a fitted sheet pocket must be."
tools: [bed-size-chart, rug-size-calculator, quilt-calculator, moving-box-calculator]
updated: 2026-12-08
sources:
  - "US and Canada (nominal sizes), UK and Australia mattress sizes: Wikipedia, Bed size, checked 2026-12-08. Wikipedia lists US sizes half an inch under the nominal sizes shops use, and UK king and super king at 198 cm long; UK shops mostly sell 150 x 200 and 180 x 200 cm."
  - "India: Wakefit, Indian mattress and bed size guide, checked 2026-12-08. UK duvet sizes: Mattressman bedding size guide, checked 2026-12-08."
  - "Fitted sheet pocket bands (standard up to 12 in, deep 13 to 17 in, extra deep 18 in or more): Purple, bed sheet sizes guide, checked 2026-12-08. One maker's bands; others differ."
---

Buy a "king" duvet cover in London for a "king" bed in Toronto and it will not fit. Bed names are local, and the same word means a different mattress in each country. This guide explains how the names line up and how to work out the sheets a mattress really needs. The [[bed-size-chart]] does the matching for you; before a new bed arrives, the [[rug-size-calculator]] helps plan the floor around it, the [[quilt-calculator]] works out fabric if you sew your own cover, and the [[moving-box-calculator]] helps when the whole bedroom is moving.

## What it is

Every country settled its bed sizes from its own furniture trade and its own units. The US and Canada work in inches, with six names from twin to California king. The UK also grew up on inches (a double is 54 inches, a king 60) but now sells in centimetres, so a UK double is 135 × 190 cm. Most of continental Europe skipped the names and sells by width at 200 cm long: 90, 140, 160, 180 and 200 cm. India sells in inches, and each width often comes in two lengths, 72 or 78 inches. Australia has its own steps, including a king single (107 × 203 cm) that other countries do not have.

So matching beds is a geometry question, not a naming one. The fair way to compare two mattresses is to put both in the same unit and look at how far apart the width and the length are. A gap of 2 or 3 cm is within the stretch of a fitted sheet; a gap of 10 cm is not.

Sheets add a third number: the mattress depth. A fitted sheet has to cover the top and wrap down the sides and under the edge, so its pocket must be at least as deep as the mattress plus any topper. One maker sorts pockets into standard (up to 12 in), deep (13 to 17 in) and extra deep (18 in or more). A flat sheet must cover the top, both sides and tuck under: width plus twice the depth plus twice the tuck. A duvet only needs the width plus the hang on each side.

## How to use it

1. Pick the country where the mattress was made or bought, and its size name.
2. Read its size in both units, then the nearest bed in each other region and the gap in centimetres.
3. Measure the mattress depth with a tape and type it, with any topper.
4. Set how far you like the duvet to hang over each side.
5. Use the pocket, flat sheet and duvet lines as a shopping list, and check the labels.

## A worked example

An Indian king long mattress is 72 × 78 in, which is 183 × 198 cm. In other countries the nearest beds are:

- **US and Canada**: a king, 10 cm wider and 5 cm longer. US king fitted sheets will be baggy.
- **UK**: a super king, 3 cm narrower and 2 cm longer. A close match.
- **Europe**: a 180 cm double, the same 3 cm narrower and 2 cm longer.
- **Australia**: a king, the same width and 5 cm longer.

With an 8 in mattress and no topper, a standard pocket sheet is enough. The flat sheet needs 72 + 2 × (8 + 4) = 96 in by 78 + 24 = 102 in, and a duvet hanging 15 in over each side needs 72 + 30 = 102 in of width.

## Checked with the tools

Each number in the example came from the tool's own code, `src/lib/everyday/bed-size-chart.ts`, run in Node: `bedCm()` gave 182.88 × 198.12 cm, `nearest()` gave the US king at +10.2 cm wide and +5.1 cm long, the UK super king and EU 180 at −2.9 and +1.9 cm, and the Australian king at +0.1 and +4.9 cm. `sheets()` gave a pocket of 8, a flat sheet of 96 × 102 and a duvet width of 102 inches.

The chart puts every mattress in the tool's list on one grid in centimetres. The clusters show the shared sizes: most "doubles" sit near 135 to 140 cm wide, and almost every large bed sits between 150 and 205 cm wide, but the lengths split into a short group (183 to 191 cm) and a long group (198 to 213 cm).

<!-- fig:sizes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 338" role="img" aria-label="Each dot is one mattress size from the tool. Widths run from 75 to 204 cm. Lengths fall in a short group of 183 to 191 cm (India 72 in, UK, Australian single and double, US twin and full) and a long group of 198 to 213 cm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Mattress sizes by region (cm)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Mattress sizes by region (cm)</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--line)"/><text x="52" y="296" text-anchor="end" style="fill:var(--muted)">180</text><line x1="58" x2="546" y1="222.9" y2="222.9" style="stroke:var(--line)"/><text x="52" y="226.9" text-anchor="end" style="fill:var(--muted)">190</text><line x1="58" x2="546" y1="153.7" y2="153.7" style="stroke:var(--line)"/><text x="52" y="157.7" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="84.6" y2="84.6" style="stroke:var(--line)"/><text x="52" y="88.6" text-anchor="end" style="fill:var(--muted)">210</text><line x1="180" x2="180" y1="292" y2="296" style="stroke:var(--muted)"/><text x="180" y="309" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="332.5" x2="332.5" y1="292" y2="296" style="stroke:var(--muted)"/><text x="332.5" y="309" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="485" x2="485" y1="292" y2="296" style="stroke:var(--muted)"/><text x="485" y="309" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--muted)"/><text x="302" y="330" text-anchor="middle" style="fill:var(--ink)">Width (cm)</text><text transform="translate(14 171) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Length (cm)</text><circle cx="169.3" cy="219.4" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="169.3" cy="131.6" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="293.5" cy="219.4" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="339.8" cy="131.6" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="463.7" cy="131.6" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="432.8" cy="61.1" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="103.8" cy="222.9" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="149.5" cy="222.9" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="241" cy="222.9" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="286.8" cy="222.9" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="332.5" cy="153.7" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="424" cy="153.7" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="149.5" cy="153.7" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="180" cy="153.7" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="153.7" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="363" cy="153.7" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="424" cy="153.7" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="485" cy="153.7" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="153.8" cy="271.9" r="2.2" style="fill:var(--muted);opacity:1"/><circle cx="153.8" cy="166.9" r="2.2" style="fill:var(--muted);opacity:1"/><circle cx="246.8" cy="271.9" r="2.2" style="fill:var(--muted);opacity:1"/><circle cx="339.8" cy="271.9" r="2.2" style="fill:var(--muted);opacity:1"/><circle cx="339.8" cy="166.9" r="2.2" style="fill:var(--muted);opacity:1"/><circle cx="432.8" cy="271.9" r="2.2" style="fill:var(--muted);opacity:1"/><circle cx="432.8" cy="166.9" r="2.2" style="fill:var(--muted);opacity:1"/><circle cx="155.6" cy="236.7" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="201.4" cy="133" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="295.9" cy="236.7" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="341.7" cy="133" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="433.2" cy="133" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="126.1" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">US</text><circle cx="103.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="114.4" y="40" style="fill:var(--muted)">UK</text><circle cx="143.8" cy="36" r="4" style="fill:var(--ink)"/><text x="154.8" y="40" style="fill:var(--muted)">EU</text><circle cx="184.2" cy="36" r="4" style="fill:var(--muted)"/><text x="195.2" y="40" style="fill:var(--muted)">India</text><circle cx="246.2" cy="36" r="4" style="fill:var(--c-blog)"/><text x="257.2" y="40" style="fill:var(--muted)">Aus</text><text class="fibub-mark" x="546" y="330" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Every mattress in REGIONS in src/lib/everyday/bed-size-chart.ts, converted to centimetres with bedCm(). Makers differ by a centimetre or two, so measure your own mattress.</figcaption></figure>
<!-- /fig:sizes -->

## Where it is used

- **Moving abroad**: before shipping a bed, find out whether local bedding will fit it, or whether to bring sheets.
- **Hotels and rentals**: hosts buying linen online from another country can match it to their beds.
- **Gifts**: buying bedding for family overseas, from a shop at home.
- **Sewing**: the flat sheet and duvet widths are the cut sizes for a homemade cover.

## Common mistakes

- **Trusting the name.** "Queen" and "king" change across borders. Compare centimetres.
- **Forgetting the topper.** A 3 in topper on a 12 in mattress needs a deep pocket sheet, not a standard one.
- **Measuring the frame, not the mattress.** Frames are a few centimetres bigger. Sheets fit the mattress.
- **Ignoring the length.** Indian and older UK beds can be 72 or 75 in long; a 78 or 80 in sheet will bunch at the foot.

## Questions people ask

**Is a European 160 cm bed a queen?** It is close to a US queen (152 cm) in width but 3 cm shorter, so queen sheets are loose at the sides.

**Why do Indian sizes come in two lengths?** Makers sell each width at 72 in and at a longer 78 in for taller sleepers; check which one you have.

**Do sheet sizes follow the same rule everywhere?** No. Flat sheet and duvet sizes vary by maker even in one country, so the widths here are a minimum to compare against the label.
