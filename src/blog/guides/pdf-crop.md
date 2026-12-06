---
title: "What cropping a PDF really does: CropBox, MediaBox and hidden margins"
seoTitle: "What cropping a PDF does: CropBox and MediaBox explained"
summary: "Why a cropped PDF keeps the trimmed content, what the CropBox and MediaBox are, how white margins are found, and why colours merge in black and white."
tools: [pdf-crop, organise-pdf, compress-file, redact-pdf]
updated: 2026-12-06
sources:
  - "Crop sets the page's CropBox and MediaBox, the page-size entries defined in the PDF specification (ISO 32000), with pdf-lib (MIT). Page pictures use pdf.js (Apache 2.0). Grayscale uses the standard Rec. 601 weights (0.299 red, 0.587 green, 0.114 blue). All of it runs in your browser."
---

Cropping a PDF feels like cutting paper, but inside the file nothing is cut at all. This article explains what a PDF page size really is, why trimmed margins can reappear, how automatic margin finding works, and what a black-and-white copy does to colours. It is for students reading scans on a phone and anyone printing slides. Before cropping, put the pages in order with [[organise-pdf]]; afterwards, make the file smaller with [[compress-file]]; and if the margins hold something private, use [[redact-pdf]] instead, because a crop only hides it.

## What it is

A PDF page is not a sheet of pixels. It is a list of drawing instructions (text, lines, pictures) placed on a coordinate grid measured in **points**, where 72 points make one inch and about 2.83 points make one millimetre. An A4 page is 595.28 × 841.89 points.

Each page carries a few rectangles that say which part of that grid matters:

- **MediaBox**: the size of the physical sheet the page was made for.
- **CropBox**: the part a viewer should show and a printer should print. If it is missing, it is the same as the MediaBox.

Cropping means setting a smaller CropBox. The drawing instructions outside it stay in the file, untouched, which is why text stays sharp and searchable after a crop. It also means that anything in the trimmed margins can still be found by someone who opens the file in an editor or reads its text.

Some viewers and printers ignore the CropBox and show the MediaBox. Setting the MediaBox to the same smaller rectangle makes the crop show everywhere.

**Finding the white margins** works on a picture of the page. The page is drawn at up to 1,100 pixels on its long side, and every pixel is given a brightness from 0 (black) to 255 (white). Any pixel darker than 245 counts as content. The leftmost, rightmost, top and bottom content pixels mark the edges, and the gaps beyond them are the margins. When every page shares one set of margins, the smallest gap on each side across all pages is used, so no page loses content.

**Black and white** turns each colour into one grey with the weights 0.299 red, 0.587 green and 0.114 blue, because the eye sees green as brighter than red and red as brighter than blue.

## How to use it

1. Choose a PDF. The first page appears with a shade over the part that will be cut.
2. Under **Apply to**, pick **Every page (same margins)** or **Each page on its own**, and pick millimetres or inches under **Units**.
3. Type the **Top**, **Right**, **Bottom** and **Left** margins, or press **Find white margins**. Set **Keep a border of** so the text does not touch the edge.
4. Step through the pages with **Previous** and **Next** and check nothing important is shaded.
5. Leave the box for shrinking the page size ticked so every viewer shows the crop. Tick the black and white box only if you want a grayscale copy for printing.
6. Press **Download cropped PDF**.

## A worked example

A scanned A4 chapter (210 × 297 mm) has wide borders. Find white margins says the text starts 25 mm from the left and right edges, 28 mm from the top and 23 mm from the bottom. With **Keep a border of** 3 mm, the tool cuts 22 mm left, 22 mm right, 25 mm top and 20 mm bottom.

- **New width:** 210 − 22 − 22 = **166 mm**, which is 166 × 72 / 25.4 = **470.56 points**.
- **New height:** 297 − 25 − 20 = **252 mm**, or **714.33 points**.
- **New box in the file:** starting 22 mm (62.36 points) from the left and 20 mm (56.69 points) up from the bottom, because PDF coordinates count upwards from the bottom-left corner.
- **On a phone** that fits the page to its width, everything is 210 / 166 = 1.265 times as big: text **26.5% larger** with no zooming.

If you also tick black and white, a red heading and a green chart line become greys of 76 and 75: almost the same.

## Checked with the tools

A script (`scripts/blog-figures/pdf-crop-guide.mjs`) ran the example through the tool's own `cropBoxFor()` and `grayInPlace()` from `src/lib/docs/pdfcrop.ts`. It returned a box at x 62.362, y 56.693, 470.556 × 714.331 points (166.0 × 252.0 mm), then repeated the crop for side margins of 0 to 60 mm and ran seven colours through the grayscale step.

<!-- fig:zoom -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="Cutting 10 mm from each side of an A4 page makes it 10.5 percent bigger when fitted to a phone screen, 22 mm gives 26.5 percent and 50 mm gives 91 percent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Text size gain on a phone after trimming an A4 page</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Text size gain on a phone after trimming an A4 page</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="149" y2="149" style="stroke:var(--line)"/><text x="52" y="153" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="84" y2="84" style="stroke:var(--line)"/><text x="52" y="88" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="214" y2="218" style="stroke:var(--muted)"/><text x="58" y="231" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="139.3" y="231" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="220.7" y="231" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="214" y2="218" style="stroke:var(--muted)"/><text x="302" y="231" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="383.3" y="231" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="464.7" y="231" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="214" y2="218" style="stroke:var(--muted)"/><text x="546" y="231" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Margin cut from left and right (mm each)</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Text bigger by (%)</text><line x1="236.9" x2="236.9" y1="32" y2="214" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="240.9" y="44" text-anchor="start" style="fill:var(--muted)">22 mm: +26.5 %</text><path d="M58 214L74.3 211.5L90.5 208.8L106.8 206.1L123.1 203.3L139.3 200.4L155.6 197.2L171.9 194L188.1 190.6L204.4 187.1L220.7 183.5L236.9 179.6L253.2 175.5L269.5 171.2L285.7 166.7L302 162L318.3 157.1L334.5 151.7L350.8 146.1L367.1 140.3L383.3 134.1L399.6 127.3L415.9 120.3L432.1 112.6L448.4 104.5L464.7 95.8L480.9 86.5L497.2 76.3L513.5 65.4L529.7 53.6L546 40.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>An A4 page (595.28 x 841.89 points) run through the tool's cropBoxFor() with the same cut on the left and right. The gain is the old width over the new width, minus one: how much bigger everything looks when the page is fitted to a screen.</figcaption></figure>
<!-- /fig:zoom -->

<!-- fig:grey -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="In the black and white copy, red becomes grey 76 and web green grey 75, almost the same; blue becomes 29, close to black; yellow becomes 226, close to white." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The grey each colour turns into</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The grey each colour turns into</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178.3" y2="178.3" style="stroke:var(--line)"/><text x="52" y="182.3" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="142.6" y2="142.6" style="stroke:var(--line)"/><text x="52" y="146.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="106.9" y2="106.9" style="stroke:var(--line)"/><text x="52" y="110.9" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="71.3" y2="71.3" style="stroke:var(--line)"/><text x="52" y="75.3" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">255</text><line x1="92.9" x2="92.9" y1="214" y2="218" style="stroke:var(--muted)"/><text x="92.9" y="231" text-anchor="middle" style="fill:var(--muted)">Black</text><line x1="162.6" x2="162.6" y1="214" y2="218" style="stroke:var(--muted)"/><text x="162.6" y="231" text-anchor="middle" style="fill:var(--muted)">Blue</text><line x1="232.3" x2="232.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="232.3" y="231" text-anchor="middle" style="fill:var(--muted)">Dark red</text><line x1="302" x2="302" y1="214" y2="218" style="stroke:var(--muted)"/><text x="302" y="231" text-anchor="middle" style="fill:var(--muted)">Green</text><line x1="371.7" x2="371.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="371.7" y="231" text-anchor="middle" style="fill:var(--muted)">Red</text><line x1="441.4" x2="441.4" y1="214" y2="218" style="stroke:var(--muted)"/><text x="441.4" y="231" text-anchor="middle" style="fill:var(--muted)">Orange</text><line x1="511.1" x2="511.1" y1="214" y2="218" style="stroke:var(--muted)"/><text x="511.1" y="231" text-anchor="middle" style="fill:var(--muted)">Yellow</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Colour on the page</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Grey level (0 black, 255 white)</text><circle cx="92.9" cy="214" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="162.6" cy="193.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="232.3" cy="171.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="160.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="371.7" cy="159.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="441.4" cy="90.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="511.1" cy="52.7" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Pure colours run through the tool's grayInPlace(), which uses the Rec. 601 weights 0.299 red, 0.587 green and 0.114 blue.</figcaption></figure>
<!-- /fig:grey -->

The second chart is the reason to check a grayscale copy before printing a whole report: red and green lines in a chart become one grey, and blue text comes out nearly black.

## Where it is used

- **Reading on a phone or e-reader.** Scans and lecture notes with wide borders become readable without pinching and zooming.
- **Printing slides.** Cropping the white frame off exported slides lets more fit on each sheet.

## Common mistakes

- **Using crop to hide private details.** The content is still in the file. Redact it instead.
- **Automatic margins on a page with a stray mark.** A page number, scanner shadow or punched hole counts as content and stops the crop short. Check each page, or switch to per-page margins.
- **Cutting with no border.** Text that touches the edge looks cramped and can be clipped by printers. Keep 2 to 5 mm.
- **Grayscale for a file you will search.** Black and white turns pages into pictures, so the text can no longer be selected. Keep your original.

## Questions people ask

**Can I undo a crop later?** Yes, in a PDF editor that lets you reset the page boxes, because nothing outside the box was deleted. Keeping your original is simpler.

**Why are the margins in points and not pixels?** A PDF has no fixed pixel size; it can be shown at any zoom. Points are its built-in unit, the same at every size.
