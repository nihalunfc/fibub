---
name: Photo LUTs
num: 4652
shelf: everyday
code: T2352
section: images-icons
title: "Photo LUTs: apply .cube LUTs and colour looks to photos, free"
summary: "Give a photo a film or feed look with one tap, or load your own .cube LUT file. Ten built-in looks, a strength slider, nothing uploaded and no watermark."
status: live
ads: false
order: 4652
icon: sliders
works: offline
updated: 2026-12-19
related: [photo-editor, batch-photo-editor, image-colour-picker, photo-palette]
sources:
  - "The .cube format follows Adobe's Cube LUT Specification 1.0 (red changes fastest; LUT_1D_SIZE, LUT_3D_SIZE, DOMAIN_MIN, DOMAIN_MAX). The ten looks are fibub's own colour curves, not copied from any app."
flow:
  - { icon: image, label: "Add photo" }
  - { icon: sliders, label: "Pick look" }
  - { icon: curve, label: "Strength" }
  - { icon: download, label: "Download" }
---

## What it does

A LUT (look-up table) is a saved colour recipe: for every colour going in, it says which colour comes out. Film-style presets, Instagram-like filters and the "orange and teal" movie look are all LUTs. Many editors charge for preset packs; here you can try ten looks made in code, or load any .cube file you already own, see it on your photo straight away and download the result as JPG, PNG or WebP with no watermark.

The photo never leaves your device. Looks are worked out in your browser with smooth (trilinear) blending between table entries, so there are no colour bands. Edit the picture first in the [[photo-editor]], and use the [[batch-photo-editor]] to give a whole set of photos the same look.

## How to use it

1. Press **Choose a photo** (or **Try a sample picture** to see how it works).
2. Tap a look. Each button shows a small preview of your own photo with that look.
3. Slide **Strength** down if the look is too strong. 100 is the full look, 0 is your original.
4. Hold **Hold to see the original** to compare.
5. To use your own LUT, press **Load a .cube file**. Both 3D and 1D .cube files work.
6. Download the photo. **Download look as .cube** saves the chosen look so you can use it in a video editor or another app.

## What each setting does

- **Looks**: Warm glow adds gold, Cool blue adds ice, Teal and orange pushes shadows to teal and highlights to orange, Faded film lifts the blacks, Black and white and Noir make mono pictures, Vivid pop boosts colour, Matte gives soft blacks, Sunset pink and Forest green tint the shadows and highlights.
- **Strength**: mixes the look with the original, from 0 to 100%.
- **Format**: JPG is smallest, PNG keeps every detail, WebP is small and modern.
- **Load a .cube file**: your own LUT, applied the same way. If the file is damaged you get a plain message saying what is wrong.

## Worked example

A plain mid-grey pixel (128, 128, 128) goes through **Warm glow** at full strength and comes out as (141, 129, 113): more red, less blue, which reads as warm. At 50% strength it comes out as (135, 129, 120), halfway between the original and the look. **Black and white** leaves grey as (128, 128, 128) because it has no colour to remove.

## FAQs

**Does it work with LUTs from my editing app?** Yes, if they are .cube files. Many apps export .cube. A LUT made for log video can look odd on an ordinary photo; lower the strength or pick another.

**Why does my LUT look different here?** .cube files assume the colours of the footage they were made for. Photos from a phone are already in a standard colour space, so a LUT built for flat log footage will look too strong.

**Is the picture kept or sent anywhere?** No. Everything happens in your browser and works offline once the page has loaded.

**What size can I save?** The full size of your photo, up to 8000 pixels on the long side.
