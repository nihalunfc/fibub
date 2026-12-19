---
name: Old photo fixer
num: 4650
shelf: everyday
code: T2350
section: ai-photo
title: "Old photo fixer: remove dust and scratches and fix faded colour"
summary: "Clean a scanned or old photo: take out white dust and scratches, smooth grain, bring back faded and yellowed colours, and sharpen. Before and after slider, saved at full size, nothing uploaded."
status: live
ads: false
order: 4650
icon: image
works: offline
updated: 2026-12-19
related: [photo-editor, image-resizer, background-remover, photo-print-sizer, object-eraser]
sources:
  - "Dust removal: pixels far from the local median brightness are replaced by the median (median filter, Tukey 1977). Grain: bilateral filter (Tomasi and Manduchi, ICCV 1998). Colour: per-channel levels at the 0.5% and 99.5% points, then the grey-world assumption (Buchsbaum, 1980). Sharpening: unsharp mask. fibub's own code, no AI model (checked 2026-12-19)."
flow:
  - { icon: image, label: "Add photo" }
  - { icon: sliders, label: "Adjust" }
  - { icon: eye, label: "Compare" }
  - { icon: download, label: "Download" }
---

## What it does

Photos from albums, shoeboxes and flatbed scanners pick up white dust, thin scratches, film grain and a yellow or red cast as the dyes fade. This tool fixes the common problems in one pass and shows a before and after slider so you can see exactly what changed. It uses classic image maths in your browser, not AI, so it never invents faces or details. Nothing is uploaded and it works offline once the page has loaded.

Scan at 300 to 600 dpi first if you can, then clean here. For a bigger flaw such as a tear or a person to remove, use the [[object-eraser]], and for crop, brightness or black and white use the [[photo-editor]]. To print the result at a standard size, use the [[photo-print-sizer]].

## How to use it

1. Choose a scanned or photographed print, or drop or paste it. Photos over 4,000 pixels on the long side are shrunk to 4,000 for saving.
2. Drag across the picture to slide between the **Before** and **After** view.
3. Move the four sliders until it looks right. The preview updates a moment after you let go.
4. Press **Fix and download full size**. The full photo is processed with the same settings and saved as JPG, PNG or WebP.

## What each setting does

- **Dust and scratches**: finds pixels much lighter or darker than their surroundings and replaces them with the local median. Higher catches fainter specks but can also remove very fine real detail such as stars or sand.
- **Smooth grain and noise**: an edge-keeping blur. It softens grain but leaves outlines, so faces keep their shape.
- **Fix faded colour**: stretches each colour channel to the full range and then makes the picture's average colour neutral. This undoes yellowing and restores contrast.
- **Make the average colour neutral**: turn this off for sepia prints or sunset photos, where the warm average is wanted.
- **Sharpen**: restores some crispness after smoothing.

## Worked example

A faded print has an average red of 155 and an average blue of 95, a strong yellow-red cast. After the colour fix at 100% the averages are both 128 and the brightest red reaches 250 or more (these are the figures the page's own check uses on a test gradient). Three white specks on grey of 120 are replaced by 120 and counted as repaired specks.

## FAQs

**Can it colourise a black and white photo?** No. That needs AI and is not part of this tool. The colour fix only corrects colour that is already there.

**Why does the preview look different from the saved photo?** The preview uses a smaller copy for speed. The full photo uses the same settings on more pixels, so grain and specks are slightly finer.

**Will it remove cracks and folds?** Thin ones, yes, if they are lighter or darker than their surroundings. Wide tears need the object eraser.

**Is my photo uploaded?** No. It stays on your device.
