---
name: Grayscale PDF
num: 3535
shelf: documents
code: T1435
section: pdf-edit
title: "Grayscale PDF: convert a PDF to black and white for printing"
summary: "Turn a PDF into grayscale or pure black and white for cheaper printing, right in your browser. Choose 150, 200 or 300 dpi and see the file size before and after. Nothing is uploaded."
status: live
ads: false
order: 3535
icon: sliders
works: offline
updated: 2026-12-07
related: [pdf-crop, organise-pdf, compress-file]
sources:
  - "Gray values use the ITU-R BT.601 luma weights (0.299 R + 0.587 G + 0.114 B), checked 2026-12-07. Pages are drawn with pdf.js and rebuilt with pdf-lib in your browser."
flow:
  - { icon: file, label: "Choose PDF" }
  - { icon: sliders, label: "Pick style" }
  - { icon: download, label: "Download" }
---

## What it does

Colour printing costs more than black and white, and colour backgrounds use a lot of ink. This grayscale PDF tool draws every page of your PDF in your browser, turns the colours into shades of gray (or into pure black and white), and builds a new PDF from the result. Pick 150, 200 or 300 dots per inch and see the file size before and after.

Because each page becomes a picture, the text can no longer be selected or searched. Nothing is uploaded, and your original is never changed. After this, [[pdf-crop]] can trim margins, [[organise-pdf]] can reorder or remove pages, and [[compress-file]] can shrink the result further.

## How to use it

1. Choose a PDF or drop it on the box. The page count and size appear, with a preview of page 1.
2. Pick Grayscale or Black and white only. In black and white mode, move the threshold until the preview looks right.
3. Pick the quality: 150 for drafts, 200 for normal documents, 300 for fine print or diagrams.
4. Press Make grayscale PDF. The file downloads and the size before and after is shown.

## What each setting does

- **Grayscale**: each pixel becomes a gray from its brightness (green counts most, blue least, as our eyes see it). Photos keep their detail.
- **Black and white only**: pixels lighter than the threshold become white and the rest black. A higher threshold makes more black. It is best for text, forms and line drawings.
- **Dots per inch**: more dots give sharper pages and bigger files. 200 is a good balance for office printing.

## Worked example

A red square on a white page has brightness 0.299 x 255 = 76 out of 255, so it prints as a dark gray. A green square comes out at 150 and a blue one at 29, which is why blue looks nearly black. With black and white only at the threshold 128, the red square (76) becomes black and the green (150) becomes white.

## FAQs

**Will my text still be selectable?** No. The pages become pictures. Keep your original if you need to search or copy the text.

**Why is the new file bigger?** Pictures of pages can be larger than a text PDF. Try 150 dpi, or black and white only, which compresses well.

**Can it handle a password-protected PDF?** No. Remove the password first, then convert it.

**Is it private?** Yes. The PDF is read and rebuilt in your browser and is never sent anywhere.

**Why does a very large page look softer?** Very big pages are held to a pixel limit so phones do not run out of memory.
