---
name: SVG to PNG
num: 3584
shelf: everyday
code: T1484
section: images-icons
title: "SVG to PNG: convert SVG code or files to PNG, JPG or WebP"
summary: "Open or paste SVG, choose the size or a 1x to 8x scale, pick a see-through or coloured background, and save PNG, JPG or WebP. Batch many SVGs into a zip, all in your browser."
status: live
ads: false
order: 3584
icon: convert
works: offline
updated: 2026-12-07
related: [favicon-maker, image-resizer, image-to-svg, svg-optimiser]
sources:
  - "SVG 1.1 and SVG 2 (W3C): viewBox, width and height, and the rule that SVG drawn as an image cannot load outside resources (W3C SVG 2 'Secure static mode'; MDN 'SVG as an image', checked 2026-12-07). CSS length units: 96 px per inch (W3C CSS Values 3)."
flow:
  - { icon: file, label: "Add SVG" }
  - { icon: sliders, label: "Size" }
  - { icon: convert, label: "Export" }
  - { icon: download, label: "Save" }
---

## What it does

This tool turns SVG vector graphics into ordinary picture files: PNG, JPG or WebP. Open one or more SVG files, or paste SVG code, and it shows each one's size and viewBox. You choose the output size, from a 1x to 8x scale or an exact width and height, and whether the background is see-through or a colour. Your browser draws the SVG and saves the picture, so nothing is uploaded and it works offline.

If you add several SVGs, they are exported together as one zip file. For a full set of website and app icons use the [[favicon-maker]], to shrink or convert ordinary photos use the [[image-resizer]], and to go the other way and trace a picture into vector shapes use the [[image-to-svg]].

## How to use it

1. Press **Open SVG files** or paste the code into the box. The size and viewBox are listed.
2. Read any heads-up about outside pictures or fonts.
3. Choose how to set the size, the format and the background.
4. Press **Export**, then **Download**.

## What each setting does

- **Size by**: scale multiplies the SVG's own size (2x doubles it). Width or height sets one side and keeps the shape. Width and height sets both, which can stretch the picture.
- **Save as**: PNG is sharp and can be see-through. JPG is smaller but cannot be see-through. WebP is small and can be see-through. JPG and WebP have a quality slider.
- **Transparent background**: leave it ticked for PNG or WebP with no background. Untick it to pick a colour. JPG always needs a colour.
- **DPI**: pixels are what count in a PNG. For print, multiply inches by DPI (3 inches at 300 DPI is 900 pixels).

## Worked example

An SVG with width 100, height 50 and viewBox 0 0 200 100 is 100 × 50 pixels. At 4x it exports as 400 × 200 pixels. Choosing width 300 keeps the shape and gives 300 × 150.

## FAQs

**Why is my picture or font missing?** A browser drawing an SVG as a picture will not load pictures or fonts that live outside the file. Embed the picture as a data address, or convert text to outlines in your drawing program.

**What if my SVG has no size?** Add a viewBox, for example viewBox="0 0 100 100". The tool needs it to know the shape.

**Is it safe to open an SVG from someone else?** Yes here. The SVG is drawn as a picture, and scripts inside it do not run.

**Why is the zip not smaller?** PNG and JPG files are already compressed, so zipping them barely helps.
