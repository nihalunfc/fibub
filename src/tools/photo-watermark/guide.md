---
name: Photo watermark
num: 3118
shelf: everyday
code: T1099
section: images-icons
title: "Photo watermark: add text or a logo to many photos at once, free"
summary: "Stamp your name, a copyright line or a logo on many photos at once. Choose position, size, opacity and tilt, or tile it across the picture, see a preview, then download one photo or a ZIP."
status: live
ads: false
order: 3118
icon: image
works: offline
updated: 2026-12-05
related: [watermark-pdf, image-resizer, compress-file, collage-maker, screenshot-framer, meme-maker, video-watermark]
sources:
  - "Fibub's own drawing code using the browser's canvas. The mark is drawn into a copy of each photo; originals are never changed."
  - "A visible watermark discourages casual copying and shows who made a picture. It cannot stop someone who is determined to crop or edit it out. Check your local copyright rules if you need legal protection."
flow:
  - { icon: image, label: "Photos" }
  - { icon: sliders, label: "Style" }
  - { icon: eye, label: "Preview" }
  - { icon: zip, label: "ZIP" }
---

## What it does

Pick your photos, type the words or choose a logo, and the page stamps it on every picture the same way. You can place it in any of nine spots, make it larger or fainter, turn it, or repeat it across the whole photo so it is hard to crop away. The preview updates as you move the sliders.

Your photos never leave your device; they are drawn on a hidden canvas in your browser. After stamping, shrink the files with [[image-resizer]] or [[compress-file]], and for documents use [[watermark-pdf]].

## How to use it

1. Choose or drop your photos. Phone photos are turned the right way up automatically.
2. Pick Text or Logo. For text, type the words and choose a font and colour. For a logo, choose an image file; a PNG with a see-through background looks best.
3. Set the size, opacity and position. Tick "Repeat across the whole photo" for a pattern.
4. Press "Add to all photos". Download each one, or the ZIP when there are several.

## What each setting does

- **Size**: how wide the mark is, as a share of the photo's width, so it looks the same on big and small photos.
- **Opacity**: 100% is solid, lower lets the photo show through. 40 to 60% is a good start.
- **Turn**: tilts the mark up to 90 degrees either way. Tiles turn together.
- **Position and distance from the edge**: nine spots; the distance is a share of the shorter side.
- **Repeat**: fills the photo with copies; the spacing slider changes the gaps.

## Worked example

On a 1000 by 800 photo, a mark set to 30% is 300 pixels wide. With the bottom-right spot and a 3% edge distance (3% of 800 = 24 px), the mark's right edge sits 24 px in from the right edge of the photo. A 600 by 400 photo gets a mark of 180 px, so it looks in proportion. PNG photos stay PNG; others are saved as JPG.

## FAQs

**Is my photo uploaded?** No. Everything runs in your browser and works offline once the page has loaded.

**Does the original change?** No. You get new files named `-watermarked`.

**Why is the file bigger or smaller?** Saving recompresses a JPG, so the size changes a little.
