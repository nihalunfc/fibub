---
name: PDF page size
num: 3544
shelf: documents
code: T1444
section: pdf-pages
title: "PDF page size changer: make every page A4, Letter, Legal, A3 or A5"
summary: "Change every page of a PDF to A4, Letter, Legal, A3, A5 or your own size. Scale to fit or fill the page, add margins, and keep text sharp. It runs on your device."
seoTitle: "Change PDF page size to A4 or Letter: free, private"
status: live
ads: false
order: 3544
icon: ruler
works: offline
updated: 2026-12-07
related: [organise-pdf, pdf-crop, merge-documents, image-resizer]
sources:
  - "Paper sizes: ISO 216 for A3 (297 x 420 mm), A4 (210 x 297 mm) and A5 (148 x 210 mm); US Letter is 8.5 x 11 in and US Legal 8.5 x 14 in (ANSI/ASME Y14.1 and common US usage). A point is 1/72 inch, as in the PDF specification (ISO 32000) (checked 2026-12-07). Check the official source for any form that has strict size rules."
flow:
  - { icon: file, label: "Open PDF" }
  - { icon: ruler, label: "Pick size" }
  - { icon: download, label: "Download" }
---

## What it does

A PDF made for US Letter looks wrong on A4 paper, and the other way round. This tool puts every page of your PDF onto a new page size: A4, Letter, Legal, A3, A5 or a size you type. The old page is placed on the new one as a vector copy, so text stays sharp and selectable and the file does not turn into blurry pictures.

You choose whether each page is scaled to fit inside the new page, with the whole page visible, or scaled to fill it, which covers the page and trims the overflow. You can add margins too. It also lists the current size of every page so you can spot mixed sizes. The file stays on your device. After that, trim white edges with [[pdf-crop]], reorder pages with [[organise-pdf]] or join files with [[merge-documents]].

## How to use it

1. Choose a PDF. The list shows each page's current size.
2. Pick the new size, and the orientation: keep each page's own, or force portrait or landscape.
3. Choose Fit or Fill, and set margins if you need them.
4. Press Make the new PDF and then Download.

## What each setting does

- **New size**: A4, Letter, Legal, A3, A5 or Custom (width and height in your chosen unit).
- **Orientation**: Keep each page's own turns a wide page into a wide sheet, so nothing is rotated. Portrait or Landscape forces every sheet one way.
- **Fit**: shows the whole old page, centred, with blank bands if the shapes differ. Nothing is cut off.
- **Fill**: covers the whole area inside the margins. The overflow is cropped, so use it only when edges are not important.
- **Margins**: blank space kept around the page on each side, in mm or inches.

## Worked example

A US Letter PDF (8.5 x 11 in, 612 x 792 points) becomes A4 (595.28 x 841.89 points) with Fit and no margins. The width is the limit, so the scale is 595.28 divided by 612, about 97.3 percent, and the page is centred up and down with a little blank space above and below. With Fill the height is the limit instead: the scale is 841.89 divided by 792, about 106.3 percent, and a thin strip at the sides is trimmed.

## FAQs

**Will the text stay selectable?** Yes. The pages are placed as vector content and are not turned into images.

**Is the file size larger?** About the same. Fonts and images are reused, not repeated for every page.

**Why can I not open my PDF?** Files locked with a password cannot be changed here. Remove the password first with the program that made it, if you are allowed to.

**Does it print at the right size?** Print with scaling set to Actual size or 100 percent. Browsers and printers sometimes shrink pages to fit.
