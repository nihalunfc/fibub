---
title: "Photo print sizes explained: what fits on a sheet, and why prints come out wrong"
seoTitle: "Photo print sizes explained: what fits on a sheet"
summary: "How photo sizes like 4 x 6, wallet and 35 x 45 mm relate to A4 and Letter paper, why turning prints sideways can fit more, and how to get the exact size out of a home printer."
tools: [photo-print-sizer, passport-photo, image-resizer, paper-sizes]
updated: 2026-12-06
sources:
  - "Print sizes are standard photo sizes: inches converted at 25.4 mm to the inch; 4 x 6 in = 101.6 x 152.4 mm; A4 = 210 x 297 mm (ISO 216); US Letter = 8.5 x 11 in. Wallet = 2.5 x 3.5 in. Passport sizes shown (2 x 2 in, 35 x 45 mm, 50 x 70 mm) are the common ones for the US, UK/EU/India and Canada; your office's own page decides, so check the official source."
---

Printing photos at home is cheap, but only if you fit as many as you can on each sheet and they come out at the right size. This article explains how photo sizes are measured, how a layout is worked out, and the small settings (margin, gap, direction, printer scaling) that decide whether you get 8 prints or 9. For passport and visa pictures with head-size guides, start in the [[passport-photo]] tool; to shrink a large photo before laying it out, use the [[image-resizer]]; and to compare sheet sizes side by side, see [[paper-sizes]].

## What it is

Photo sizes come from two systems. North America names prints in **inches** (4 x 6, 5 x 7, wallet 2.5 x 3.5), while most of the world names passport pictures and paper in **millimetres** (35 x 45 mm, A4 = 210 x 297 mm). One inch is exactly 25.4 mm, so a 4 x 6 print is 101.6 x 152.4 mm and Letter paper is 215.9 x 279.4 mm.

To find how many prints fit, take the **free area**: the sheet minus the margin on every side. Along each edge, the count is

**n = floor((free length + gap) ÷ (print length + gap))**

where *floor* means round down to a whole number and *gap* is the space you leave between prints for cutting. Multiply the count across by the count down to get prints per sheet.

The same print can also be laid **sideways** (turned 90°). Because a rectangle's sides rarely divide the paper evenly, one direction often wastes less space. The tool works out both and keeps the one that holds more, choosing upright when they tie.

Finally, **resolution** decides sharpness. Prints are made at about 300 dots per inch (dpi), so a print needs its size in inches times 300 in pixels: a wallet print wants 750 x 1050 pixels.

## How to use it

1. Choose one or more photos from your device. Nothing is uploaded.
2. Pick the print size and the paper. The line under the form says how many fit and whether they are turned.
3. Choose **Fill** (crop to the exact shape) or **Fit** (keep the whole photo with white edges), and whether the crop keeps the centre or the top.
4. Set **Margin** and **Gap** in millimetres, then the number of copies of each photo.
5. Pick the cut marks you want and check the preview.
6. Download the PDF and print it at **Actual size** or 100%.

## A worked example

A parent wants wallet prints (2.5 x 3.5 in, 63.5 x 88.9 mm) of three school photos, four copies of each, on US Letter paper with a 5 mm margin.

The free area is 215.9 − 10 = 205.9 mm wide and 279.4 − 10 = 269.4 mm tall.

- **No gap, upright.** Across: floor(205.9 ÷ 63.5) = 3. Down: floor(269.4 ÷ 88.9) = 3. That is **9 prints per sheet**; turned sideways would give 2 × 4 = 8, so upright wins.
- **2 mm gap.** Upright: across floor(207.9 ÷ 65.5) = 3, down floor(271.4 ÷ 90.9) = 2, so 6. Sideways (88.9 wide, 63.5 high): across floor(207.9 ÷ 90.9) = 2, down floor(271.4 ÷ 65.5) = 4, so **8 per sheet**, and the tool turns them.

With the 2 mm gap, 12 prints at 8 a sheet need 2 sheets. The second sheet would have 4 empty spaces, so with "Repeat photos to fill the last sheet" ticked the tool tops it up with one more copy of photos 1, 2, 3 and 1, giving 16 prints in all.

## Checked with the tools

Every count above came from the tool's own layout code (`bestGrid` and `paginate` in `src/lib/docs/printsizer.ts`), run in Node by the script `scripts/blog-figures/photo-print-sizer-guide.mjs`. The chart keeps the 5 mm margin and widens the gap from 0 to 6 mm for three common jobs.

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With a 5 mm margin, wallet prints on Letter drop from 9 to 8 per sheet once there is any gap; 35 x 45 mm on A4 go from 32 to 28." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Photos per sheet as the gap between prints grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Photos per sheet as the gap between prints grows</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--line)"/><text x="52" y="199.9" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="139.8" y2="139.8" style="stroke:var(--line)"/><text x="52" y="143.8" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Gap between prints (mm), 5 mm margin</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Prints per sheet</text><path d="M58 201.5L66.1 201.5L74.3 201.5L82.4 201.5L90.5 201.5L98.7 201.5L106.8 201.5L114.9 201.5L123.1 201.5L131.2 201.5L139.3 201.5L147.5 201.5L155.6 201.5L163.7 201.5L171.9 207.1L180 207.1L188.1 207.1L196.3 207.1L204.4 207.1L212.5 207.1L220.7 207.1L228.8 207.1L236.9 207.1L245.1 207.1L253.2 207.1L261.3 207.1L269.5 207.1L277.6 207.1L285.7 207.1L293.9 207.1L302 207.1L310.1 207.1L318.3 207.1L326.4 207.1L334.5 207.1L342.7 207.1L350.8 207.1L358.9 207.1L367.1 207.1L375.2 207.1L383.3 207.1L391.5 207.1L399.6 207.1L407.7 207.1L415.9 207.1L424 207.1L432.1 207.1L440.3 207.1L448.4 207.1L456.5 207.1L464.7 207.1L472.8 207.1L480.9 218.3L489.1 218.3L497.2 218.3L505.3 218.3L513.5 218.3L521.6 218.3L529.7 218.3L537.9 218.3L546 218.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 72.4L66.1 72.4L74.3 72.4L82.4 72.4L90.5 72.4L98.7 72.4L106.8 72.4L114.9 72.4L123.1 72.4L131.2 72.4L139.3 72.4L147.5 83.7L155.6 83.7L163.7 83.7L171.9 83.7L180 83.7L188.1 83.7L196.3 83.7L204.4 83.7L212.5 83.7L220.7 83.7L228.8 83.7L236.9 83.7L245.1 83.7L253.2 83.7L261.3 83.7L269.5 83.7L277.6 83.7L285.7 83.7L293.9 83.7L302 83.7L310.1 83.7L318.3 83.7L326.4 83.7L334.5 83.7L342.7 94.9L350.8 94.9L358.9 94.9L367.1 94.9L375.2 94.9L383.3 94.9L391.5 94.9L399.6 94.9L407.7 94.9L415.9 94.9L424 94.9L432.1 94.9L440.3 94.9L448.4 94.9L456.5 94.9L464.7 94.9L472.8 94.9L480.9 94.9L489.1 94.9L497.2 94.9L505.3 94.9L513.5 94.9L521.6 94.9L529.7 94.9L537.9 94.9L546 94.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 139.8L66.1 139.8L74.3 139.8L82.4 139.8L90.5 139.8L98.7 139.8L106.8 139.8L114.9 139.8L123.1 139.8L131.2 139.8L139.3 167.8L147.5 167.8L155.6 167.8L163.7 167.8L171.9 167.8L180 167.8L188.1 167.8L196.3 167.8L204.4 167.8L212.5 167.8L220.7 167.8L228.8 167.8L236.9 167.8L245.1 167.8L253.2 167.8L261.3 167.8L269.5 167.8L277.6 167.8L285.7 167.8L293.9 167.8L302 167.8L310.1 167.8L318.3 167.8L326.4 167.8L334.5 167.8L342.7 167.8L350.8 167.8L358.9 167.8L367.1 167.8L375.2 184.7L383.3 184.7L391.5 184.7L399.6 184.7L407.7 184.7L415.9 184.7L424 184.7L432.1 184.7L440.3 184.7L448.4 184.7L456.5 184.7L464.7 184.7L472.8 184.7L480.9 184.7L489.1 184.7L497.2 184.7L505.3 184.7L513.5 184.7L521.6 184.7L529.7 184.7L537.9 184.7L546 184.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Wallet on Letter</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">35 x 45 mm on A4</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="356.4" y="40" style="fill:var(--muted)">2 x 2 in on Letter</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Prints per sheet from the tool's own layout code with a 5 mm margin and "Best fit" direction. Counts fall in steps: a fraction of a millimetre can cost a whole row.</figcaption></figure>
<!-- /fig:gap -->

The steps show why a tiny change matters: 2 x 2 in prints on Letter go from 20 per sheet with no gap to 15 with a 2 mm gap, because the fifth row no longer fits.

## Where it is used

- **Passport and visa pictures.** Two to eight copies of one face at 35 x 45 mm, 2 x 2 in or 50 x 70 mm, cut from one sheet.
- **School and team photos.** Wallet prints for family, many to a sheet.
- **Craft and labels.** Small square prints for cards, scrapbooks or jar labels, with corner marks to guide a paper trimmer.

## Common mistakes

- **Printing with "Fit to page".** The printer shrinks the whole sheet by a few per cent and every print comes out small. Choose Actual size or 100%, then measure one print with a ruler.
- **Leaving a margin the printer cannot reach.** Most home printers cannot print right to the edge of plain paper. Keep a margin of 3 to 5 mm unless you use borderless photo paper.
- **Adding a gap you do not need.** With thin cut lines you can trim along shared edges, so a 0 mm gap often fits a whole extra row.
- **Using Fill on a group shot.** Fill crops the edges to the print's shape. Switch to Fit, or choose "The top" so faces are not cut.

## Questions people ask

**Is 4 x 6 the same as 10 x 15 cm?** Nearly. 4 x 6 in is 101.6 x 152.4 mm, so 10 x 15 cm is about 2 mm smaller each way. Labs use the names as if they were the same.

**Why does the count change when I change paper?** A4 is narrower and taller than Letter (210 x 297 mm against 215.9 x 279.4 mm), so the same print can gain a row on one and a column on the other.

**Does a higher dpi make a better print?** Up to about 300 dpi, yes. Beyond that most people cannot see a difference at normal viewing distance.
