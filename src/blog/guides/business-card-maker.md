---
title: "How to print business cards at home that line up: sizes, margins and crop marks"
seoTitle: "Home-printed business cards: sizes, margins, crop marks"
summary: "Why business cards are 3.5 x 2 in or 85 x 55 mm, how ten fit on a sheet, what crop marks and long-edge flipping do, and how big a QR code can be."
tools: [business-card-maker, paper-sizes, label-maker, barcode-generator]
updated: 2026-12-06
sources:
 - "Card sizes: 3.5 x 2 in (88.9 x 50.8 mm) is the standard in the US and Canada; 85 x 55 mm is the common size in the UK, Europe and India (ISO 7810 ID-1 is 85.6 x 54 mm). Sheets: US Letter 8.5 x 11 in and A4 210 x 297 mm, 2 across and 5 down. vCard 3.0 is RFC 2426. Checked 2026-12-05. Printers and print shops differ, so check the official source (your printer's template) if you send the file to a shop."
---

Printing your own business cards sounds simple until the backs come out a few millimetres off the fronts, or the bottom row is clipped by the printer. This article explains the geometry behind a home-printed card sheet: card sizes, margins, crop marks, mirrored backs and how much a QR code can hold. To compare Letter, A4 and other sheet sizes, open [[paper-sizes]]; for sticky address or product labels, use the [[label-maker]]; and for a product or stock bar code rather than a QR code, see the [[barcode-generator]].

## What it is

**Two card sizes.** North America uses **3.5 x 2 inches** (88.9 x 50.8 mm), a size that fits a standard wallet slot. The UK, most of Europe and India use **85 x 55 mm**, close to the size of a bank card (85.6 x 54 mm).

**Ten cards per sheet.** Both sizes fit **2 across and 5 down** on Letter (215.9 x 279.4 mm) or A4 (210 x 297 mm). The block of cards is centred, so the margin on each side is:

margin across = (sheet width − 2 × card width) ÷ 2, and margin down = (sheet height − 5 × card height) ÷ 2.

**Crop marks** are short lines in that margin, lined up with every cut. Because they sit outside the cards, no line shows on the finished card. Here they are up to 4 mm long, shorter if the margin is narrow.

**Front and back.** When you turn a sheet over along its long edge, left and right swap. So page 2 swaps its two columns: the back of the top-left card is printed top-right, which, once the sheet is flipped, sits right behind it.

**QR codes** are a square of tiny black and white squares called modules. The more text, the more modules, and on a fixed-size code each module gets smaller.

## How to use it

1. Open the Business card maker and type your name, job title, company, phone, email, website and address. The preview updates as you type.
2. Choose the **Card size** and the **Print sheet** (Letter or A4).
3. Pick the **Layout**: Front and back, or One side only.
4. Optionally add a **Logo**, change the **Accent colour**, **Text position** and **Font**, and choose a **QR code**: Opens my website, or Saves my contact (vCard).
5. Press **Download 10-up sheet (PDF)** and print at Actual size (100%), not "Fit to page".
6. For two sides, put page 1's printout back in the tray to print page 2 on the back, flipping on the long edge, then cut along the marks.

## A worked example

Ravi, an electrician in Leeds, wants 85 x 55 mm cards with his contact QR code on the back.

- **On A4:** two cards across take 170 mm, so each side margin is (210 − 170) ÷ 2 = **20 mm**. Five rows take 275 mm, leaving (297 − 275) ÷ 2 = **11 mm** top and bottom. Crop marks get their full 4 mm.
- **On Letter by mistake:** the side margins are (215.9 − 170) ÷ 2 = **22.95 mm**, but top and bottom are only (279.4 − 275) ÷ 2 = **2.2 mm**. The crop marks shrink to 1.2 mm, and many home printers cannot print that close to the paper edge, so the top and bottom cards may be clipped. A4 is the right paper for this size.

- **The QR code.** Ravi's vCard (name, company, title, phone, email, website and a two-line address) is **188 bytes**. That needs a version 8 code of **49 x 49 modules**. On the back, the code is 24 mm wide with one blank module round it, so each module is 24 ÷ 51 = **0.47 mm**. On a one-sided card the code is only 17 mm, giving **0.33 mm** modules. A website-only code for `https://example.co.uk` needs just 25 x 25 modules, **0.89 mm** each at 24 mm.

## Checked with the tools

The margins came from the tool's own `sheetCells()` and the vCard from `vcard()` (`src/lib/docs/bizcard.ts`); the QR sizes from `encodeQr()` in `src/lib/sci/qr.ts`, the same encoder the page uses at error-correction level L. The chart runs text of growing length through `encodeQr()` and plots the module size at the two code widths the card uses: 24 mm on the back of a two-sided card and 17 mm on a one-sided card. Each step down is the code moving to a bigger version. The tool's limit is version 10 (271 bytes at level L); past that it asks you to shorten the details or use the website code.

<!-- fig:qr -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Module size falls from 1.043 mm to 0.407 mm on a 24 mm code as text grows from 10 to 271 bytes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>QR module size on a business card as the text grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">QR module size on a business card as the text grows</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="145.1" x2="145.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="145.1" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="232.3" x2="232.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="232.3" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="319.4" x2="319.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="319.4" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="406.6" x2="406.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="406.6" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="493.7" x2="493.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="493.7" y="269" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Bytes of text in the QR code</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Module size (mm)</text><line x1="385.7" x2="385.7" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="381.7" y="62" text-anchor="end" style="fill:var(--muted)">Ravi's vCard, 188 bytes</text><path d="M75.4 101.5L80.7 101.5L85.9 101.5L91.1 123.7L96.3 123.7L101.6 123.7L106.8 123.7L112 123.7L117.3 140.3L122.5 140.3L127.7 140.3L132.9 140.3L138.2 140.3L143.4 140.3L148.6 140.3L153.9 153L159.1 153L164.3 153L169.5 153L174.8 153L180 153L185.2 153L190.5 153L195.7 163.3L200.9 163.3L206.1 163.3L211.4 163.3L216.6 163.3L221.8 163.3L227.1 163.3L232.3 163.3L237.5 163.3L242.7 163.3L248 171.5L253.2 171.5L258.4 171.5L263.7 171.5L268.9 171.5L274.1 171.5L279.3 171.5L284.6 171.5L289.8 171.5L295 178.3L300.3 178.3L305.5 178.3L310.7 178.3L315.9 178.3L321.2 178.3L326.4 178.3L331.6 184L336.9 184L342.1 184L347.3 184L352.5 184L357.8 184L363 184L368.2 184L373.5 184L378.7 184L383.9 184L389.1 184L394.4 189.1L399.6 189.1L404.8 189.1L410.1 189.1L415.3 189.1L420.5 189.1L425.7 189.1L431 189.1L436.2 189.1L441.4 189.1L446.7 189.1L451.9 189.1L457.1 189.1L462.3 193.3L467.6 193.3L472.8 193.3L478 193.3L483.3 193.3L488.5 193.3L493.7 193.3L498.9 193.3L504.2 193.3L509.4 193.3L514.6 193.3L519.9 193.3L525.1 193.3L530.3 193.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M75.4 145.4L80.7 145.4L85.9 145.4L91.1 161.1L96.3 161.1L101.6 161.1L106.8 161.1L112 161.1L117.3 172.9L122.5 172.9L127.7 172.9L132.9 172.9L138.2 172.9L143.4 172.9L148.6 172.9L153.9 181.9L159.1 181.9L164.3 181.9L169.5 181.9L174.8 181.9L180 181.9L185.2 181.9L190.5 181.9L195.7 189.1L200.9 189.1L206.1 189.1L211.4 189.1L216.6 189.1L221.8 189.1L227.1 189.1L232.3 189.1L237.5 189.1L242.7 189.1L248 195L253.2 195L258.4 195L263.7 195L268.9 195L274.1 195L279.3 195L284.6 195L289.8 195L295 199.8L300.3 199.8L305.5 199.8L310.7 199.8L315.9 199.8L321.2 199.8L326.4 199.8L331.6 204L336.9 204L342.1 204L347.3 204L352.5 204L357.8 204L363 204L368.2 204L373.5 204L378.7 204L383.9 204L389.1 204L394.4 207.4L399.6 207.4L404.8 207.4L410.1 207.4L415.3 207.4L420.5 207.4L425.7 207.4L431 207.4L436.2 207.4L441.4 207.4L446.7 207.4L451.9 207.4L457.1 207.4L462.3 210.4L467.6 210.4L472.8 210.4L478 210.4L483.3 210.4L488.5 210.4L493.7 210.4L498.9 210.4L504.2 210.4L509.4 210.4L514.6 210.4L519.9 210.4L525.1 210.4L530.3 210.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">24 mm code (back)</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">17 mm code (one side)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Size of one QR module for text of 10 to 271 bytes (the tool's level-L limit), at the two code widths the card uses. Worked out with the tool's own encodeQr().</figcaption></figure>
<!-- /fig:qr -->

## Where it is used

- **Trades and freelancers.** A QR code that saves your number straight into a client's phone.
- **Careers fairs and conferences.** Students and job seekers can print 20 cards on two sheets the night before.

## Common mistakes

- **Printing with "Fit to page".** The printer shrinks the sheet a few per cent and the cut lines no longer match the card size. Always choose Actual size or 100%.
- **Mixing paper and card size.** 85 x 55 mm on Letter leaves almost no top margin. Use A4 for metric cards and Letter for 3.5 x 2 in, or check the margins first.
- **Flipping on the wrong edge.** The backs are arranged for a long-edge flip. Test on plain paper first.
- **Packing the QR with everything.** A full contact card makes tiny modules. If it scans badly, switch to the website code and put the contact page there.

## Questions people ask

**Why is there no bleed?** Bleed is colour that runs past the cut line, used by print shops. The design keeps everything inside the card, which suits hand cutting.

**How small can a QR module be and still scan?** It depends on the phone and the light, so test a print. Bigger modules always scan more easily, which is why shorter text helps.

