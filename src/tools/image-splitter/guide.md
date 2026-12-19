---
name: Image splitter
num: 3120
shelf: everyday
code: T1101
section: images-icons
title: "Image splitter: cut a picture into a grid for Instagram or a poster on A4 sheets"
summary: "Cut one picture into equal pieces (Instagram grids like 3 by 3) or into a poster that prints across A4 or Letter sheets with an overlap to glue. Download a ZIP of pictures or a PDF of pages."
status: live
ads: false
order: 3120
icon: scissors
works: offline
updated: 2026-12-05
related: [image-resizer, photo-watermark, compress-file, carousel-maker]
sources:
  - "Fibub's own arithmetic. A4 is 210 by 297 mm and US Letter 8.5 by 11 in; pieces are cut on whole pixels with no pixel lost."
  - "Instagram grids: the app shows newest posts at the top left, so the piece numbered post 1 should be uploaded first. App layouts change; check the app."
flow:
  - { icon: image, label: "Picture" }
  - { icon: scissors, label: "Cut" }
  - { icon: eye, label: "Preview" }
  - { icon: download, label: "Download" }
---

## What it does

This page cuts one picture into smaller ones. In equal-pieces mode you choose columns and rows (3 by 3 for an Instagram profile grid, 3 by 1 for a panorama carousel) and get one picture per piece. In poster mode you choose how many sheets of A4 or Letter paper go across, and it works out how many go down, adds an overlap you can glue, and makes a PDF with one sheet per page.

The picture never leaves your browser. If the picture is far too big, shrink it first with [[image-resizer]]; to mark every piece with your name use [[photo-watermark]], and [[compress-file]] makes the ZIP smaller.

## How to use it

1. Choose or drop a picture. A red dashed preview shows where it will be cut.
2. For a grid, press a quick choice such as 3 × 3 or type columns and rows. For a poster, choose sheets across, paper, turning, blank edge and overlap.
3. Download the ZIP of pictures, or the PDF of pages.

## What each setting does

- **Columns and rows**: how many pieces across and down, up to 20 each. Edges are rounded so every pixel is used.
- **Posting order**: numbers files so that post 1 is the bottom-right piece. Upload in that order and the grid builds correctly.
- **Sheets across**: how many pages wide the poster is; the height follows from the picture's shape.
- **Blank edge**: the margin your printer cannot print on, 10 mm is a safe start.
- **Overlap**: the strip repeated on neighbouring sheets so you can glue them without a gap.

## Worked example

A 900 by 600 picture cut 3 columns by 3 rows gives 9 pieces of 300 by 200 pixels. Cut 3 by 2 it gives 6 pieces of 300 by 300 pixels, which suits square posts. For a poster of a 1200 by 600 picture on A4 with 10 mm edges and 10 mm overlap, 3 sheets across are 3 × 190 − 2 × 10 = 550 mm wide, and the picture is 275 mm tall, which fits on one row of 277 mm: 3 sheets in all.

## FAQs

**Why are my Instagram pieces in a strange order?** The app shows the newest post first. Upload post 1, then 2, and so on.

**Print size looks wrong?** Print the PDF at 100% (actual size), not "fit to page".

**Will quality drop?** PNG pieces keep every pixel. The poster PDF uses high-quality JPG.
