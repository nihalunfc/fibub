---
title: "Why are SVG files so big, and what can you safely remove?"
seoTitle: "Why are SVG files so big?"
summary: "What makes an SVG file larger than it needs to be, what an optimiser removes, how many decimal places you need and what can break."
tools: [svg-optimiser, svg-to-png, image-to-svg]
updated: 2026-12-25
sources:
  - "SVGO 4.1.0 (MIT licence, github.com/svg/svgo) does the optimising. The sizes were measured on a drawing made for this guide."
---

An SVG is a picture written as text. A simple icon should need a few hundred characters, yet the file that comes out of a drawing program can be ten times that. The extra is not picture. This guide explains what it is and how much of it can go. Shrink your own files with the [[svg-optimiser|SVG optimiser]]. When a program will not accept an SVG, make a picture with [[svg-to-png]], and to go the other way, use [[image-to-svg]].

## What it is

An SVG file has three kinds of content.

- **The drawing**: paths, circles and text that you can see.
- **Meaning**: a title, a description, ids that code refers to.
- **Leftovers**: comments, editor settings, layer names, empty groups, unused definitions, and spaces to make it look tidy.

Leftovers can go without anyone noticing. Meaning should be kept when somebody uses it. The drawing itself can also be written more briefly. A path is a list of points, and it matters how each number is written. `48.123456789` takes 12 characters, `48.12` takes 5. On a 100-unit canvas shown at 300 pixels, 0.01 units is 0.03 of a pixel, far less than you can see.

An optimiser also switches to relative points ("move 2 right" and not "go to 52"), joins paths that touch, and turns long style texts into short attributes. The picture is the same, but the text is not made for reading any more. So keep the original from the drawing program and publish the small one.

How many decimals you need depends on the **viewBox**, the size of the drawing's own grid. A grid of 24 by 24 needs more decimals than one of 1,000 by 1,000, because each unit covers more of the screen.

## How to use it

1. Keep the original in a safe place.
2. Paste the code or open the files.
3. Start with 3 decimal places and compare the two pictures.
4. Go down one step at a time until something moves, then go back up one.
5. If your page styles or animates parts of the drawing, keep the ids.
6. Test the small file where it will be used, at the largest size it will be shown.

## A worked example

A flower outline has 60 points on a 100 by 100 grid. Saved in the usual way, with nine decimals, a comment, a layer name and some layer data, it is 1,976 bytes.

- With 3 decimals: 810 bytes, 59% smaller.
- With 2 decimals: 700 bytes, 65% smaller.
- With 1 decimal: 564 bytes, 71% smaller.
- With 0 decimals: 390 bytes, 80% smaller.

At 0 decimals every point jumps to the nearest whole unit. Shown 300 pixels wide, that is a shift of up to 1.5 pixels in each direction, enough to make a smooth petal look bumpy. With 1 decimal the largest shift is 0.15 of a pixel, so 1 is the sensible choice for this drawing at this size.

## Checked with the tools

The sizes were measured by running SVGO with `svgoConfig()` from `src/lib/everyday/svg-optimiser.ts`, the same settings as the page, on that flower.

<!-- fig:decimals -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The original is 1976 bytes. Optimised sizes for 0 to 6 decimals: 390, 564, 700, 810, 936, 1031, 1139." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Decimal places decide most of the size</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Decimal places decide most of the size</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Decimal places</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Size (bytes)</text><path d="M58 228.7L139.3 209.4L220.7 194.3L302 182.1L383.3 168.1L464.7 157.6L546 145.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 52.7L546 52.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">After</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="136" y="40" style="fill:var(--muted)">Before</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>SVGO 4.1.0 with svgoConfig() from src/lib/everyday/svg-optimiser.ts on the 60-point flower in this guide.</figcaption></figure>
<!-- /fig:decimals -->

Even with 6 decimals the file loses 42%, which is comments, layers and shorter writing. Each decimal place after the first costs roughly 90 to 140 bytes here, about two bytes for each of the 60 points. In a map with 5,000 points, the same step would be several kilobytes.

## Where it is used

- **Websites**, where dozens of icons load on each page.
- **Email signatures and documents** with limits on the file size.
- **Cutting machines**, though these need exact shapes, so keep more decimals.
- **Apps**, where the drawings ship inside the program.

## Common mistakes

- **Removing the viewBox.** Without it the drawing cannot scale. This tool keeps it, but some others do not.
- **Judging at icon size only.** A logo that looks right at 24 pixels may show corners on a banner.
- **Dropping ids that code uses.** The icon loads but the hover colour or animation is gone.
- **Expecting wonders from an embedded photo.** Some SVGs only wrap a PNG or JPG. Shrink that picture and not the wrapper.

## Questions people ask

**Is SVG always smaller than PNG?** For icons and logos, usually. For photos or very detailed art, no.

**Is it safe to open an SVG from a stranger?** An SVG can contain scripts. As a picture on a page, scripts do not run, but opening the file directly in a browser is different. Be careful with files you do not trust.

**Should I optimise twice?** A second run rarely gains more than a few bytes. Go back to the original if you want other settings.
