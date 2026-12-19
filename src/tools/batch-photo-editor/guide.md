---
name: Batch editor
num: 4651
shelf: everyday
code: T2351
section: images-icons
title: "Batch photo editor: edit many photos at once with one recipe, free"
summary: "Apply one filter, colour look and set of adjustments to up to 300 photos, resize them and download a ZIP. Save the recipe to use again. Nothing is uploaded."
status: live
ads: false
order: 4651
icon: sliders
works: offline
updated: 2026-12-19
related: [photo-editor, bulk-image-resizer, photo-watermark, image-resizer]
sources:
  - "Adjustments use the photo editor's pixel maths and the photo LUT looks, both written by fibub."
flow:
  - { icon: image, label: "Add photos" }
  - { icon: sliders, label: "Set recipe" }
  - { icon: zip, label: "Edit all" }
  - { icon: download, label: "Get ZIP" }
---

## What it does

Batch editor makes one edit and applies it to every photo you give it. Pick a filter and a colour look, nudge exposure, contrast, saturation, warmth and sharpness, choose a size and a format, and the whole set is edited and downloaded as one ZIP. It is the "sync settings to 100 photos" step creators pay for in photo apps, done in your browser without uploading anything.

It reuses the same maths as the photo editor and the photo LUT tool, so the look you tune on one photo is exactly what every other photo gets. Tune a single picture first in the [[photo-editor]], try colour looks in [[photo-lut]], and use the [[bulk-image-resizer]] when you only need to change sizes.

## How to use it

1. **Choose your photos** (up to 300) or drop them on the page. **Try sample pictures** shows how it works.
2. Under **Look**, pick a filter and a colour look, then slide the adjustments. The preview shows the photo you tapped in the row of small pictures. Hold **Hold to see the original** to compare.
3. Under **Size and type**, choose the longest side (for example 1080 px for Instagram), the file type and quality, and a name pattern.
4. Press **Edit all and make ZIP**. A bar shows progress and **Cancel** stops it, without saving a half-finished set.
5. Press **Save recipe file** to keep your settings as a small file and **Load recipe file** to use them again next time.

## What each setting does

- **Filter**: the same filters as the photo editor (Warm, Cool, Fade, Mono, Vivid, Sepia, Dramatic, Soft).
- **Colour look**: ten looks made in code, such as Teal and orange or Faded film, mixed in by **Look strength**.
- **Exposure, Contrast, Saturation, Warmth, Sharpen**: added on top of the filter. The result is kept inside each slider's range.
- **Longest side**: shrinks big photos so the longest edge is this many pixels. Photos that are already smaller are never enlarged.
- **File names**: a pattern with {name}, {n} and {date}, for example {name}-edited or trip-{n}.

## Worked example

You have 40 phone photos at 4000 x 3000. Choose the **Warm** filter, add 10 Contrast, set the longest side to 1080 and save as JPG at 90%. Each photo becomes 1080 x 810, and the filenames follow {name}-edited: IMG_001-edited.jpg, IMG_002-edited.jpg and so on. With Warm (+30 warmth) and +90 warmth on top, the warmth slider stops at its limit of 100 instead of going beyond it.

## FAQs

**Does it keep my originals?** Yes. Nothing is changed on your device; you download new files.

**What if one photo fails?** The others are still saved and the page tells you how many failed. A photo that is huge can run a phone out of memory; shrink it with the longest-side setting.

**Can I use it on a phone?** Yes. Very large batches are faster on a computer.

**Are my photos uploaded?** No. Everything happens in your browser and works offline once the page has loaded.
