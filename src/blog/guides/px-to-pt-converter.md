---
title: "Why 12 pt is 16 px: how CSS length units and DPI relate"
seoTitle: "Why 12 pt is 16 px: CSS units, DPI, em and rem"
summary: "What px, pt, em, rem and % really measure, why 1 pt is 1.33 px on the web, and how DPI changes the answer when you move a design to print."
tools: [px-to-pt-converter, css-generator, screen-size-calculator, unit-converter]
updated: 2026-12-08
sources:
  - "CSS Values and Units Level 3, absolute lengths: 1in = 2.54cm = 96px, 1pt = 1/72 in, 1pc = 1/6 in; read at w3.org/TR/css-values-3 on 2026-12-08. em and rem are relative to font sizes you set (browsers default to 16 px; not re-checked per browser)."
---

Designers talk in points, developers in pixels and rems, printers in millimetres, and they all mean slightly different things. This guide explains why the units relate the way they do, so you can trust the numbers from the converter. For styling in CSS use the [[css-generator]], and for real screen sizes and pixel density try the [[screen-size-calculator]]; the [[unit-converter]] covers everyday units.

## What it is

Units fall into two families.

**Absolute units** are tied to the inch. In print, **1 inch = 72 points (pt)**, and a **pica (pc)** is 12 pt. A millimetre is 1/25.4 of an inch. In CSS, **1 inch is defined as 96 pixels**, so a CSS pixel is 1/96 inch, and **1 pt = 96 ÷ 72 = 1.333 px**. This is a reference, not the real pixel count of your screen.

**Relative units** depend on a font size. **1 em** is the font size of the parent element (and in a font-size property, % works the same: 100% is the parent's size). **1 rem** is the font size of the page's root element, normally 16 px unless the page or user changes it.

The general rule, with a chosen **DPI** (pixels per inch):

**pt = px × 72 ÷ DPI**, **in = px ÷ DPI**, **mm = px × 25.4 ÷ DPI**, **rem = px ÷ root size**.

At 96 DPI, 16 px is 12 pt. At 72 DPI, as in many print design apps, 16 px is 16 pt. A 300 DPI print file has 300 px per inch.

## How to use it

1. Type a value and choose its unit.
2. Read the same size in every other unit.
3. Open Settings to change DPI, the root font size or the parent font size.
4. Use the table of common sizes (10 to 64 px) for quick lookups.
5. Copy the line to paste into notes or a style guide.

## A worked example

A designer's brief says body text is 10.5 pt. At 96 DPI that is 14 px, or 0.875 rem. A heading of 14 pt is 18.6667 px, 1.1667 rem and 116.67% of a 16 px parent. A page of 8.5 inches at 300 DPI is 2,550 px across, and 612 pt, which is the same as 215.9 mm. If a component's parent font size is 14 px, then 1.5 em is 21 px, or 15.75 pt.

## Checked with the tools

These numbers were run through `convert()` in `src/lib/everyday/px-to-pt-converter.ts`, the code the page uses: 10.5 pt gave 14 px, 14 pt gave 18.6667 px and 116.6667%, 8.5 in at 300 DPI gave 2,550 px, 612 pt and 215.9 mm, and 1.5 em with a 14 px parent gave 21 px and 15.75 pt.

The chart shows points for pixel sizes from 0 to 48 at three DPI values.

<!-- fig:dpi -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 16 px size is 16 pt at 72 DPI, 12 pt at 96 DPI and 7.68 pt at 150 DPI." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Points in a pixel size, by DPI</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Points in a pixel size, by DPI</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="159.7" x2="159.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="159.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="261.3" x2="261.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="261.3" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="363" x2="363" y1="252" y2="256" style="stroke:var(--muted)"/><text x="363" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Size in px</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Size in pt</text><path d="M58 252L98.7 235.8L139.3 219.7L180 203.5L220.7 187.4L261.3 171.2L302 155L342.7 138.9L383.3 122.7L424 106.6L464.7 90.4L505.3 74.2L546 58.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 239.9L139.3 227.8L180 215.6L220.7 203.5L261.3 191.4L302 179.3L342.7 167.2L383.3 155L424 142.9L464.7 130.8L505.3 118.7L546 106.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 244.2L139.3 236.5L180 228.7L220.7 221L261.3 213.2L302 205.5L342.7 197.7L383.3 189.9L424 182.2L464.7 174.4L505.3 166.7L546 158.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">72 DPI</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">96 DPI (CSS)</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="255.6" y="40" style="fill:var(--muted)">150 DPI</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From convert() in the px to pt converter, 0 to 48 px at three DPI settings. Pixels per inch decide the slope: pt = px x 72 / DPI. At the web's 96 DPI the slope is 0.75, so 16 px is 12 pt.</figcaption></figure>
<!-- /fig:dpi -->

All three lines are straight, because the unit conversion is a single multiplication. The slope is 72 ÷ DPI: 1 at 72 DPI, 0.75 at 96 and 0.48 at 150. The same pixel count means a smaller physical size when the DPI goes up.

## Where it is used

- **Web design handoff.** A design file in points becomes CSS in rem.
- **Print stylesheets.** `@media print` often uses pt and mm for page margins.
- **Email and documents.** Word processors use points for font sizes.
- **Accessibility.** rem lets text follow the reader's browser setting.

## Common mistakes

- **Assuming 1 px = 1 pt.** That is true only at 72 DPI, not on the web.
- **Nesting em.** An em inside an em compounds: 1.2 em inside 1.2 em is 1.44 times the original.
- **Treating 96 DPI as the screen's real density.** Phones and laptops pack many more physical pixels.
- **Using px for everything.** Pixel sizes ignore a reader's larger text setting.

## Questions people ask

**Is rem always 16 px?** No. It is the root font size, 16 px by default, and users can change it in their browser.

**Why is 1 pc 16 px?** 1 pc = 12 pt = 16 px at 96 DPI, so a pica happens to match the browser default size.

**Which should I choose for print?** Points for text, millimetres for page sizes; check the official source of your printer's spec.
