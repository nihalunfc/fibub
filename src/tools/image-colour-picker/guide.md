---
name: Image colour picker
num: 3731
shelf: everyday
code: T1557
section: web-colours
title: "Image colour picker: pick any colour from a photo (HEX, RGB, HSL)"
summary: "Open a photo on your device, tap any spot to read its exact colour as HEX, RGB and HSL, and see the picture's main colours as a palette. Copy any code. The photo never leaves your device."
status: live
ads: false
order: 3731
icon: pointer
works: offline
updated: 2026-12-08
related: [colour-converter, photo-palette, contrast-checker, colour-vision-simulator]
sources:
  - "HEX, RGB and HSL notation: CSS Color Module Level 4 (W3C), w3.org/TR/css-color-4, checked 2026-12-08."
  - "Palette: median cut colour quantisation (Heckbert, 1982), as described on Wikipedia's Median cut page, en.wikipedia.org/wiki/Median_cut, checked 2026-12-08. Colours come from the picture's pixels as your browser draws them; screens, colour profiles and photo edits can change how a colour looks."
flow:
  - { icon: image, label: "Open photo" }
  - { icon: pointer, label: "Tap colour" }
  - { icon: sliders, label: "Palette" }
  - { icon: copy, label: "Copy" }
---

## What it does

Open a picture from your phone or computer and **tap any spot** on it. The page reads the colour of that pixel and shows it as a HEX code (such as #1E90FF), as RGB and as HSL, each with a Copy button. Below the picture it also shows the **main colours** of the whole image as a palette of 3 to 10 swatches, with how much of the picture each covers.

Everything happens in your browser. The photo is drawn on a hidden canvas on your device and is never uploaded, and it works offline once the page has loaded. If you only want a palette, [[photo-palette]] does that; to turn a code into other formats, use [[colour-converter]], and to check text on top of a colour, [[contrast-checker]].

## How to use it

1. Press **Choose a photo** (or drop one in). Press **Try an example** to see how it works without a photo.
2. Tap or click on the picture. A ring marks the spot and the colour is shown below. On a computer you can also drag across the picture to look around.
3. Press Copy next to HEX, RGB or HSL. Your last 12 picks stay in a row; tap one to see it again.
4. Pick how many palette colours you want. Tap a swatch to copy its HEX code.

## What each part does

- **HEX**: six digits for red, green and blue, used in web design.
- **RGB**: the same three amounts, each from 0 to 255.
- **HSL**: hue (the colour wheel angle, 0 to 359), saturation and lightness in percent.
- **Average of a small area**: a single pixel can be noise. The **Sample size** choice averages a 1, 3 or 5 pixel square around your tap.
- **Palette**: median cut. The page splits all the pixels into groups with similar colours and shows the average of each.

## Worked example

Press Try an example and tap the blue block: it reads #1E90FF, rgb(30, 144, 255), hsl(210, 100%, 56%). The example picture is three equal blocks of blue, red and yellow plus a white one, so the palette shows four colours, each covering about 25 percent.

## FAQs

**Why is the colour slightly different from what I see in my photo app?** Photos can have colour profiles and your screen can show them differently. The page reads the pixel values your browser gives it.

**Is my photo uploaded?** No. It is read on your device only.

**Why does a big photo take a moment?** The palette is worked out from a shrunken copy so it stays quick.
