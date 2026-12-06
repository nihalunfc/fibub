---
title: "How pictures are stored inside a PDF, and why some come out as PNG"
seoTitle: "How pictures are stored inside a PDF file"
summary: "What an image object in a PDF is, why a JPEG comes out untouched but other pictures become PNG, and why a logo used on every page is listed only once."
tools: [extract-pdf-images, file-converter, image-resizer, compress-file]
updated: 2026-12-06
sources:
  - "PDF image objects (XObject, Subtype Image), the DCTDecode (JPEG), JPXDecode (JPEG 2000) and FlateDecode filters, and the PNG-style predictors are defined in ISO 32000-1:2008 sections 7.4 and 8.9. The PNG file format is the W3C PNG specification. Checked 2026-12-05. Check the official source for the full text."
---

A PDF looks like a printed page, but inside it is a set of instructions: draw this text here, this line there, and paint this picture in that box. The pictures are kept as separate objects, so they can be taken back out whole, often at a higher resolution than the page shows. This article explains how those objects work and what Extract PDF images does with each kind. To turn whole pages into pictures instead, use the [[file-converter]]; to shrink or crop what you saved, the [[image-resizer]]; and to make the PDF itself smaller, [[compress-file]].

## What it is

A PDF page has a **content stream**, a list of drawing commands, and a **resources** list that names the things the commands use: fonts and **XObjects** ("external objects"). An XObject with the subtype **Image** is a picture: a width and height in pixels, a colour space (grey, RGB or CMYK), and the pixel data, packed with a **filter**.

The filter decides what the tool can do:

- **DCTDecode** is JPEG. The bytes inside the PDF are a complete JPEG file, so the tool saves them exactly as they are, with no loss and no re-compression.
- **JPXDecode** is JPEG 2000, also saved as it is, as a .jp2 file.
- **FlateDecode** is plain pixels squeezed with the same method as ZIP files, sometimes after a "predictor" that stores each row as differences from the row above. The tool unpacks the pixels, undoes the predictor and writes a new **PNG**, adding a soft mask, if there is one, as the see-through channel.
- **CCITT fax and JBIG2** are used for black-and-white scans. They are listed but cannot be rebuilt in the browser.

Two more facts explain most surprises. First, a picture is stored **once** and drawn by reference, so a logo on every page is a single object; the tool lists it once with all its pages. Second, the page decides the **displayed** size, crop and rotation. A 2,000-pixel photo shown in a 5 cm box is still 2,000 pixels inside the file, and that is what you get back.

Raw pixels take width × height × channels bytes: a 2,000 × 1,500 RGB picture is 2,000 × 1,500 × 3 = 9,000,000 bytes, about 8.6 MB, before any packing.

## How to use it

1. Open the tool page and choose a PDF. It is read on your device; nothing is uploaded.
2. Wait for the list. Each card shows a preview, its number, the page or pages it appears on, its size in pixels and its format.
3. Use **Skip pictures smaller than** (64, 200 or 500 pixels wide) to hide bullets, lines and icons.
4. Press the download button on a card to save one picture.
5. Press **Download all as a ZIP** to save every picture still shown.

## A worked example

We built a 4-page leaflet in Node: a 240 × 80 logo with soft edges on every page, a 1,200 × 800 photo on page 2, a 2,000 × 1,500 photo on page 3, and a 32 × 32 bullet icon on pages 1 and 4. The photos were placed as JPEGs, the logo and icon as PNGs.

- The tool finds **4 pictures** in the 4 pages, not 8 placements: the logo is listed once, on **pages 1, 2, 3, 4**, and the icon once, on **pages 1, 4**.
- The two photos come out as **image-03-page-2.jpg** and **image-04-page-3.jpg**, byte for byte the JPEG data that went in.
- The logo is rebuilt as **image-01-page-1.png**, with its see-through edges kept, in 621 bytes. The icon becomes a 96-byte PNG.
- With **Skip pictures smaller than 64 pixels wide**, the icon is hidden and 3 pictures remain; at 500 pixels only the 2 photos remain.

Had the 2,000 × 1,500 photo been stored as raw RGB pixels instead of JPEG, the PNG would start from 9,000,000 bytes of data, and how small it ended up would depend entirely on the picture.

## Checked with the tools

The example PDF was made with pdf-lib, then read by the tool's own `listImages()` and `imageFile()` in `src/lib/docs/pdfimages.ts`, which gave the counts, page lists, file names and PNG sizes above. The photos were small JPEG stand-ins with the right pixel sizes, so their file sizes are not quoted.

The chart uses the tool's own PNG writer, `encodePng()`, on square test pictures. A smooth fade packs down to a few KB; random noise cannot be packed at all and is as big as the raw pixels. Real photos fall between, which is why a photo saved as PNG can be many times bigger than the PDF it came from.

<!-- fig:png -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="At 800 x 800 pixels the raw pixels are 1875 KB; the PNG is 1876.2 KB for noise and 11.4 KB for a smooth fade." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How big the saved PNG is</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How big the saved PNG is</text><line x1="58" x2="546" y1="231.8" y2="231.8" style="stroke:var(--line)"/><text x="52" y="235.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.1" y2="186.1" style="stroke:var(--line)"/><text x="52" y="190.1" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="140.4" y2="140.4" style="stroke:var(--line)"/><text x="52" y="144.4" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="94.7" y2="94.7" style="stroke:var(--line)"/><text x="52" y="98.7" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="127.7" x2="127.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="127.7" y="259" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="267.1" x2="267.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="267.1" y="259" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="406.6" x2="406.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="406.6" y="259" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Picture width and height (pixels, square)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">File size (KB)</text><path d="M58 229.1L127.7 221L197.4 207.7L267.1 188.9L336.9 164.8L406.6 135.4L546 60.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><path d="M58 229.1L127.7 221L197.4 207.6L267.1 188.9L336.9 164.8L406.6 135.3L546 60.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 231.7L127.7 231.7L197.4 231.6L267.1 231.5L336.9 231.3L406.6 231.2L546 230.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:4 4"/><text x="74" y="40" style="fill:var(--muted)">Raw pixels (w x h x 3)</text><line x1="242.4" x2="254.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="258.4" y="40" style="fill:var(--muted)">PNG of random noise</text><line x1="405.2" x2="417.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="421.2" y="40" style="fill:var(--muted)">PNG of a smooth fade</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Size of the PNG file the tool writes (its own encodePng) for square test pictures, against the raw RGB pixel count. Noise cannot be squeezed; smooth areas shrink a lot. Made-up test pictures, not real photos.</figcaption></figure>
<!-- /fig:png -->

## Where it is used

- **Design and marketing.** Recover a logo or product photo from a brochure when the original files are lost.
- **Research.** Pull microscope images or photos out of a paper's PDF to look at them closely (respect the paper's licence).
- **Scanned documents.** A scanned PDF usually holds one picture per page, so extracting gives back the page scans.

## Common mistakes

- **Expecting charts and diagrams.** Charts drawn as lines and text are not pictures, so they are not listed. Convert the page to an image instead.
- **Thinking a picture is missing.** A logo used on 20 pages appears once. Read its page list.
- **Assuming the PNG is smaller.** Photos stored as raw pixels make large PNGs. Shrink them afterwards, or save as JPG with an image tool.
- **Expecting the page crop.** Cropping, rotation and masks applied by the page are not baked in. Crop the saved picture yourself.
- **Using pictures you do not own.** Extracting is easy; reusing is a copyright question. Ask the owner.

## Questions people ask

**Why is the picture bigger than it looks on the page?** The page scales it down to fit its box. The file keeps all the pixels it was given.

**Can it rebuild a JPEG at better quality?** No. A JPEG comes out exactly as stored. Quality lost when the PDF was made cannot be recovered.
