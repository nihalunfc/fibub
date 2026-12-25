---
name: SVG optimiser
num: 4684
shelf: everyday
code: T2384
section: images-icons
title: "SVG optimiser: make SVG files smaller without changing the look"
summary: "Paste SVG code or open many files, remove what drawing programs leave behind, and compare before and after. Runs in your browser with SVGO."
status: live
ads: true
order: 4684
icon: shrink
works: offline
updated: 2026-12-25
related: [svg-to-png, image-to-svg, favicon-maker, code-beautifier]
seoDescription: "Free SVG optimiser: shrink SVG files in your browser, compare before and after pixel by pixel, keep titles for accessibility and download a ZIP."
sources:
  - "The optimising is done by SVGO 4.1.0 (MIT licence, github.com/svg/svgo) with its default plugin set, running on your device."
flow:
  - { icon: file, label: "Open SVG" }
  - { icon: sliders, label: "Set detail" }
  - { icon: shrink, label: "Shrink" }
  - { icon: eye, label: "Compare" }
---

## What it does

An SVG saved from a drawing program is full of things a browser never uses: editor settings, comments, empty groups, and numbers with nine decimal places. This tool removes them and rewrites the rest in a shorter way. Icons and logos often lose more than half their size, and a page with many of them loads faster.

After each run it draws the old and the new picture at the same size and compares the pixels, so you know whether anything moved. You can work on one piece of code or open many files and download a ZIP. If you need a picture format instead, use [[svg-to-png]], and to turn a logo picture into an SVG first, use [[image-to-svg]].

## How to use it

1. Paste the SVG code, or press "Open SVG files" and choose one or many.
2. Look at the two pictures and the line under the size. It says whether they look the same.
3. Move "Decimal places" down for a smaller file, and back up if the shape changes.
4. Copy the code or download the file. Several files come as one ZIP.

## What each setting does

- **Decimal places**: how exactly points are stored. 3 suits most drawings. 1 or 2 is often fine for icons on a large grid. A small viewBox, such as 0 0 1 1, needs more.
- **Remove width and height**: the picture then fills the space CSS gives it. The viewBox is kept, or made if it is missing, so the shape stays right.
- **Keep ids**: turn this on when your page's CSS, scripts or links use ids inside the SVG.
- **Keep the title and description**: screen readers read these out. Leave it on for pictures that mean something.

## Worked example

Press "Try an example". It is a small bubble drawing with a comment, editor data, layer names and numbers such as 48.500000. The optimiser takes out the comment, the metadata and the empty definitions, turns styles into short attributes and rounds the numbers. The file ends up at less than half its old size, the title "Bubble" is still there, and the two pictures look the same at 300 by 300 pixels.

## Questions

**Is anything uploaded?** No. The optimiser is a program that runs inside this page.

**My animation or styling stopped working. Why?** A script or style was probably using an id that was shortened. Turn on "Keep ids" and run it again.

**Does it also gzip the file?** No. Your web server does that on the way out. A smaller SVG is still smaller after gzip, though by less.

**Why did one file grow?** A file that is already tidy can gain a few bytes. Keep your original in that case.
