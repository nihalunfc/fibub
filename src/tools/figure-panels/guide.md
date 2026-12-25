---
name: Figure panels
num: 3310
shelf: science
code: T1287
section: figures-and-data-presentation
title: "Figure panels: combine images into a multi-panel journal figure (A, B, C)"
summary: "Drop in 1 to 12 images, set the grid, gap and panel labels, pick a journal column width (85, 114 or 174 mm) and download the figure as a 300 or 600 dpi PNG, a PDF or an SVG. Nothing is uploaded."
status: live
ads: false
order: 3310
icon: image
works: offline
updated: 2026-12-06
related: [plot-maker, figure-checker, collage-maker, poster-layout]
sources:
  - "Column widths 85, 114 and 174 mm are common single, 1.5 and double column sizes; journals differ (for example 89 and 183 mm, or 90, 140 and 190 mm), so check your journal's artwork guide and use the custom width if needed."
  - "Pixels = millimetres / 25.4 x dpi. A PNG records its dpi in a pHYs chunk so Word and journal systems place it at the right size. The layout, crop and labels are written by fibub; the PDF is made with pdf-lib."
  - "Images you open are read on this page only. They are never uploaded or stored."
flow:
  - { icon: image, label: "Images" }
  - { icon: table, label: "Grid" }
  - { icon: pencil, label: "Labels" }
  - { icon: download, label: "Download" }
---

## What it does

You have four microscope photos, a plot and a schematic, and the journal wants one figure with panels A to F at a set width. This page puts them in a grid, adds the panel letters, and gives you a file at the exact size and resolution the journal asks for. It replaces the usual detour through PowerPoint, Inkscape or Illustrator for the everyday case.

Add 1 to 12 images (PNG, JPEG, SVG or WebP). They go into a grid of equal cells in the order you chose. Each panel can fill its cell (cropping the edges) or show the whole image. Zoom in and drag the picture in the preview to choose what stays in. Labels, a caption under the figure and the gap between panels are set once for the whole figure. Plots from [[plot-maker]] work well as panels; run the finished figure through [[figure-checker]] to see its dpi and how it looks in greyscale.

## How to use it

1. Press **Add images** and pick up to 12 files, or use the 4 example images to see how it works.
2. Choose the **number of columns**, the **figure width** (single, 1.5 or double column, or a custom width in mm) and the **gap**.
3. Select a panel (tap it in the preview or in the strip) to change its fit, zoom and crop, or to move it earlier or later. Drag a thumbnail onto another to swap them.
4. Pick the **label style** (A B C, a b c, (a), (A), A.), size, position and colour. Add a caption if you want one under the figure.
5. Download the **PNG** (at 300 or 600 dpi), the **PDF** or the **SVG**.

## What each setting does

- **Columns**: how many panels per row; rows follow automatically.
- **Figure width**: the printed width in millimetres. The height comes from the grid, so it is shown beside the pixel size.
- **Gap**: white space between panels, in mm.
- **Panel shape**: the width to height of every cell (4:3, 1:1, 3:2, 16:9, 3:4 or 2:3).
- **Resolution**: 300 dpi suits most photos; 600 dpi suits line art. The PNG stores the dpi in its file.
- **Fill the cell / Show the whole image**: crop to fill, or letterbox on light grey.
- **Labels**: black or white text, or on a white or black box, so labels stay readable on any picture.

## Worked example

Four panels in 2 columns at double-column width (174 mm) with a 2 mm gap and 4:3 cells: each cell is (174 - 2) / 2 = 86 mm wide and 64.5 mm high, so the figure is 2 x 64.5 + 2 = 131 mm tall. At 300 dpi that is 2055 x 1547 pixels; at 600 dpi it is 4110 x 3094. In a single column (85 mm) the same grid is 85 x 64.3 mm, 1004 x 759 px. The page also warns when a panel has fewer pixels than the dpi needs at that size.

## FAQs

**Are my images uploaded?** No. Everything is done in your browser and works offline once the page has loaded.

**Does the PDF keep my original pixels?** Yes for PNG and JPEG panels: they are placed in the PDF as they are, clipped to the cell. SVG and WebP panels are converted to PNG at your chosen dpi first. Labels and captions are real text.

**Why does the SVG have images inside it?** The images are embedded so the file is self contained. Open it in Inkscape or Illustrator to edit the labels.

**What if my caption has Greek letters?** The PNG and SVG show them. In the PDF, a caption with characters the standard PDF fonts cannot write is placed as a sharp picture of the text.

**Can I have more than 12 panels?** Not here. Split the figure in two, or combine two panels first.
