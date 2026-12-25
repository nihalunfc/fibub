---
title: "How barcodes work: check digits, EAN-13, UPC, ISBN and Code 128 explained"
seoTitle: "How barcodes work: check digits and types explained"
summary: "What the bars in a barcode stand for, how the last check digit is worked out, which type fits which job, and how small a printed bar can safely be."
tools: [barcode-generator, label-maker, qr-code-reader, image-resizer]
updated: 2026-12-07
sources:
  - "GS1 General Specifications (gs1.org): EAN-13 and UPC-A structure, the check digit rule (weights 3 and 1) and the L, G and R digit patterns. Product numbers for real shops must come from GS1 or your national GS1 office; this page cannot issue them."
  - "ISO/IEC 15417 (Code 128) and ISO/IEC 16388 (Code 39): symbol tables and the Code 128 check character. ISBN-13 is an EAN-13 starting 978 or 979 (isbn-international.org)."
  - "Encoders are fibub's own. In tests the check digits are compared with published examples (ISBN 978-0-306-40615-7, UPC 036000291452, EAN 4006381333931, Code 128 PJJ123C check value 54)."
---

A barcode is a number or a short text written as dark bars and light gaps of set widths, so a scanner can read it in a fraction of a second. This guide explains what the bars mean, why the last digit is a check, and how to choose between the common types, for shop owners, warehouse staff, self-publishers and students. To print the codes on sticker sheets, pair them with [[label-maker]]; to test a printed code with your phone, use [[qr-code-reader]]; and to scale a PNG for a design, [[image-resizer]].

## What it is

Every barcode is cut into **modules**, the narrowest possible bar or gap. Each digit or character is a fixed pattern of modules. An EAN-13 is always 95 modules wide: a start guard (bar, gap, bar), six digits of 7 modules, a centre guard, six more digits and an end guard. The first of the 13 digits is not drawn as bars at all: it is hidden in which of two patterns (called L and G) the next six digits use.

The **check digit** catches misreads. For EAN-13, number the first 12 digits from the left, multiply them by 1, 3, 1, 3 and so on, add up, and pick the digit that brings the total to the next multiple of 10:

**check = (10 − (sum mod 10)) mod 10**

UPC-A does the same on 11 digits, with weights starting at 3. Change any single digit and the sum is no longer a multiple of 10, so the scanner rejects it.

**Code 128** is different. It holds any keyboard character, and each symbol is 11 modules. It has three code sets: B for text, C packs two digits into one symbol, and A covers control characters. Its check is the start value plus each symbol's value times its position, taken mod 103. **Code 39** is older and wider: capitals, digits and a few signs, each framed by star characters.

## How to use it

1. Open the barcode maker and pick the type: EAN-13, UPC-A, ISBN-13, Code 128 or Code 39.
2. Type one code per line in the box. Leave off the last digit of EAN, UPC or ISBN numbers and it is added for you; type it and it is checked.
3. Set the bar width in pixels, the height and whether the numbers print underneath.
4. Save the first code as PNG or SVG, or all of them as a ZIP of PNGs.
5. For stickers, choose A4 or US Letter, columns, rows and copies, read the narrowest-bar note, then make the PDF and print at actual size.

## A worked example

A small shop has the made-up product number **629104150021** (12 digits).

- Weights 1, 3, 1, 3 ... give 6 + 6 + 9 + 3 + 0 + 12 + 1 + 15 + 0 + 0 + 2 + 3 = **57**.
- 57 mod 10 = 7, and 10 − 7 = **3**, so the full EAN-13 is **6291041500213**.

A self-published book has the old 10-character ISBN **1-23456-789-X**. Its X is a valid ISBN-10 check (it stands for 10). To make an ISBN-13, drop the old check, put 978 in front (978123456789), and work out a new EAN check: the result is **9781234567897**.

A warehouse box label reads **BOX-2026-000417**. Code 128 starts in set B for the letters and the first digits, then switches to set C for the final run of six digits, which packs "00", "04" and "17" into three symbols. That gives 15 symbols before the stop: start, 9 characters, the switch, 3 digit pairs and the check, whose value works out as 2,316 mod 103 = **50**. With 11 modules each plus a 13-module stop, the code is 178 modules wide.

On an A4 sheet of 3 columns by 8 rows, the EAN-13 label's narrowest bar prints at about **0.37 mm**. At 4 by 10 it shrinks to **0.30 mm**, still above the 80% minimum (about 0.26 mm) of the usual 0.33 mm EAN module.

## Checked with the tools

All of these numbers were run through the tool's own encoders (`src/lib/web/barcode.ts`) in Node: `encode()` added check digit 3 to 629104150021 and converted 123456789X to 9781234567897, `code128Values()` returned the switch to set C and check value 50, and the sheet maths from the page gave 0.37 mm and 0.30 mm. While checking, we found the Code 128 note said "14 symbols" where there are 15 (start, data and check); that is now fixed and tested.

The two charts below come from the same code. The first runs `encode()` on texts of 2 to 20 characters; the second copies the page's sheet maths (it lives in the tool's page file, not in the library) and moves the column count.

<!-- fig:width -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="For 20 characters, Code 128 is 145 modules wide for digits and 255 for letters; Code 39 is 351." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How wide the code gets as the text grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How wide the code gets as the text grows</text><line x1="58" x2="546" y1="193.5" y2="193.5" style="stroke:var(--line)"/><text x="52" y="197.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="140.2" y2="140.2" style="stroke:var(--line)"/><text x="52" y="144.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="86.9" y2="86.9" style="stroke:var(--line)"/><text x="52" y="90.9" text-anchor="end" style="fill:var(--muted)">300</text><line x1="139.3" x2="139.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="139.3" y="249" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="274.9" x2="274.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="274.9" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="410.4" x2="410.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="410.4" y="249" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Characters in the text</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Width (modules)</text><path d="M58 222.3L112.2 216.4L166.4 210.5L220.7 204.7L274.9 198.8L329.1 192.9L383.3 187.1L437.6 181.2L491.8 175.4L546 169.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 216.4L112.2 204.7L166.4 192.9L220.7 181.2L274.9 169.5L329.1 157.8L383.3 146.1L437.6 134.3L491.8 122.6L546 110.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 213.2L112.2 196.1L166.4 179.1L220.7 162L274.9 145L329.1 127.9L383.3 110.9L437.6 93.8L491.8 76.8L546 59.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Code 128, digits</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="215.2" y="40" style="fill:var(--muted)">Code 128, letters</text><line x1="347.6" x2="359.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="363.6" y="40" style="fill:var(--muted)">Code 39</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Barcode width in modules (the narrowest bar) for texts of 2 to 20 digits or capital letters, from the tool's encode(). Code 128 packs digit pairs into one symbol; Code 39 spends 16 modules on every character, gap included.</figcaption></figure>
<!-- /fig:width -->

<!-- fig:sheet -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="The EAN-13 example's narrowest bar is 0.37 mm at 3 by 8 and 0.30 mm at 4 by 10; at 6 columns it drops to 0.23 mm, below the 0.26 mm warning." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>EAN-13 narrowest bar on an A4 label sheet</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">EAN-13 narrowest bar on an A4 label sheet</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194.1" y2="194.1" style="stroke:var(--line)"/><text x="52" y="198.1" text-anchor="end" style="fill:var(--muted)">0.25</text><line x1="58" x2="546" y1="156.2" y2="156.2" style="stroke:var(--line)"/><text x="52" y="160.2" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--line)"/><text x="52" y="122.3" text-anchor="end" style="fill:var(--muted)">0.75</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="127.7" x2="127.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="127.7" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="267.1" x2="267.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="267.1" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="406.6" x2="406.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="406.6" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Columns of labels</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Narrowest bar (mm)</text><line x1="58" x2="546" y1="192.6" y2="192.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="187.6" text-anchor="end" style="fill:var(--muted)">0.26 mm warning</text><path d="M58 175.4L127.7 175.4L197.4 175.4L267.1 180.3L336.9 190.6L406.6 197.6L476.3 202.4L546 206.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 186.8L127.7 186.8L197.4 186.8L267.1 186.8L336.9 190.6L406.6 197.6L476.3 202.4L546 206.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">8 rows</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="143.2" y="40" style="fill:var(--muted)">10 rows</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The narrowest bar of the EAN-13 6291041500213 on an A4 sheet, using the page's own sheet maths, for 1 to 8 columns at 8 and 10 rows. Below the dashed line the tool warns that the code may not scan.</figcaption></figure>
<!-- /fig:sheet -->

## Where it is used

- **Retail.** EAN-13 (most of the world) and UPC-A (North America) on every packaged product, scanned at the till.
- **Books.** ISBN-13 on the back cover is an EAN-13 that starts 978 or 979.
- **Warehouses and shipping.** Code 128 for box, pallet and parcel numbers, because it is compact and holds letters.
- **Libraries and labs.** Code 39 or Code 128 labels on equipment, samples and cards.

## Common mistakes

- **Making up retail numbers.** A shop or marketplace expects a number licensed through GS1. Use your own numbers only inside your own business.
- **Printing too small.** Below the minimum bar width, scanners fail. Use fewer labels per sheet if the note warns you.
- **Losing the quiet zone.** The blank margin on each side is part of the code. Do not crop it or print over it.
- **Scaling to fit in the printer box.** "Fit to page" shrinks the bars. Print the PDF at 100%.

## Questions people ask

**What do the first digits of an EAN-13 mean?** The first three digits are usually a GS1 prefix that shows which GS1 office issued the number, not where the product was made.

**Why is ISBN-10's check sometimes X?** ISBN-10 uses mod 11, so the check can be 10, written as X. ISBN-13 uses mod 10 and never needs it.

**Can a barcode hold a web address?** Code 128 can hold a short one, but phones read QR codes far more easily.
