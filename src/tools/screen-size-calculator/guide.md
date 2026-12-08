---
name: Screen size
num: 3519
shelf: everyday
code: T1419
section: screen-sensors
title: "Screen Size Calculator: width, height, PPI and best viewing distance"
summary: "Type a screen's diagonal and shape to get its width, height, area and pixel density, compare two screens, and see how far away to sit. Also simplifies any resolution to its aspect ratio."
status: live
ads: false
order: 3519
icon: ruler
works: offline
updated: 2026-12-07
related: [screen-test, photo-print-sizer, unit-converter, projector-throw-calculator, tv-mount-height, px-to-pt-converter]
sources:
  - "Width and height from the diagonal and aspect ratio (Pythagoras). Pixels per inch = diagonal in pixels divided by diagonal in inches. Viewing angles: SMPTE recommends a screen filling about 30 degrees of view, THX about 40 degrees, as described on Wikipedia's Optimum HDTV viewing distance and THX pages, checked 2026-12-07. The 1 arcminute pixel limit is the usual 20/20 sight figure. Treat distances as comfort guides."
flow:
  - { icon: ruler, label: "Diagonal" }
  - { icon: sliders, label: "Shape" }
  - { icon: calculator, label: "Size" }
  - { icon: eye, label: "Distance" }
---

## What it does

A TV or monitor is sold by its diagonal, but you need its width and height to know if it fits a wall or desk. This calculator turns a diagonal and shape (aspect ratio) into width, height and area, and with the pixel count into pixels per inch (PPI), which tells you how sharp it looks.

You can compare a second screen, such as a 55 inch 16:9 against a 65 inch 21:9, and see which is wider, taller and larger in area. A separate box simplifies any resolution, for example 1366 x 768, into its aspect ratio. To check a new screen once it is on your desk, use [[screen-test]]; for printing photos to size, see [[photo-print-sizer]]; for other lengths, [[unit-converter]].

## How to use it

1. Type the diagonal in inches and pick the shape. Use "Other" if yours is not listed.
2. Type the resolution to get PPI and a sharpness distance.
3. Read the width, height, area and the best viewing distance.
4. Type Screen B to compare. Press Copy result to share.

## What each setting does

- **Diagonal**: the corner to corner length, in inches, as in the shop listing.
- **Shape**: the ratio of width to height. 16:9 is most TVs, 21:9 is ultra wide.
- **Resolution**: the pixel count. More pixels on the same size gives a higher PPI and a sharper image.
- **SMPTE 30 degrees**: sit so the screen's width fills about 30 degrees of your view. A relaxed distance.
- **THX 40 degrees**: fills about 40 degrees. A closer, cinema-like distance.

## Worked example

A 55 inch 16:9 TV is 47.9 inches wide and 27.0 inches tall, with an area of about 1,293 square inches. A 65 inch 21:9 screen is 59.8 inches wide and 25.6 inches tall, so it is wider but shorter. For the 55 inch TV, the THX distance is about 5.5 ft and the SMPTE distance about 7.5 ft. A 24 inch 1920 x 1080 monitor has 91.8 PPI.

## FAQs

**Does the diagonal include the frame?** No. It is the visible picture only, which is how screens are sold.

**What is a good PPI?** About 90 PPI is common for a desktop monitor, 160 or more is crisp, and phones reach 400 or more because you hold them close.

**Why is 1366 x 768 not exactly 16:9?** It is 683:384, very close to 16:9 (1.778). The tool shows the exact ratio and the nearest common one.

**Should I sit exactly at the distance shown?** No. It is a guide. Sit where it is comfortable and the picture looks sharp.
