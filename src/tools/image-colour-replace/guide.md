---
name: Colour swap
num: 3543
shelf: everyday
code: T1443
section: images-icons
title: "Colour swap: replace a colour in an image or make it transparent"
summary: "Open a picture, click the colour you want to change, and swap it for another colour or make it transparent. Adjust how close a colour must be, set the whole image's opacity and download a PNG. Nothing is uploaded."
seoTitle: "Replace a colour in an image: free, on your device"
status: live
ads: false
order: 3543
icon: image
works: offline
updated: 2026-12-07
related: [background-remover, photo-palette, image-resizer, colour-converter]
sources:
  - "Colour distance is the straight-line distance between two colours in sRGB (red, green, blue), shown as a percent of the distance from black to white (about 441.7). It is a simple method that is easy to predict; it is not the perceptual CIE method (checked 2026-12-07)."
flow:
  - { icon: image, label: "Open" }
  - { icon: pointer, label: "Pick" }
  - { icon: sliders, label: "Match" }
  - { icon: download, label: "Download" }
---

## What it does

Colour swap changes one colour in a picture into another. Open an image, click the colour you want to change (or type its hex code), and every pixel close enough to it is recoloured, or made see-through. It is handy for turning a white logo background transparent, changing a flat blue to your brand colour, or fixing a scanned signature.

You see the original and the result side by side, then download the result as a PNG, which keeps transparency. The picture stays on your device and is never uploaded. For photos with complicated edges use [[background-remover]], to find the colours already in a picture use [[photo-palette]], and to shrink the result use [[image-resizer]].

## How to use it

1. Choose an image from your device.
2. Click the colour to replace on the left picture, or type a hex code such as #ffffff.
3. Drag Tolerance until all the pixels you want are caught.
4. Pick a new colour, or choose Transparent.
5. Check the right-hand picture, then press Download PNG.

## What each setting does

- **Tolerance**: how close a pixel must be to the picked colour to be changed. 0 means exact matches only. A few percent catches the slight differences from compression. High values start catching other colours.
- **Soft edges**: fades the change out near the edge of the tolerance, so edges look less jagged.
- **Keep shading**: recolours while keeping each pixel's light and dark differences, which suits gradients and photos.
- **Replace with**: any colour, or Transparent to cut it out.
- **Whole-image opacity**: makes the entire picture see-through, from 100 percent (solid) down to 0.

## Worked example

Open a logo on a white background. Click the white; the colour box shows #ffffff. Set Tolerance to 5 percent and choose Transparent. White and off-white pixels become see-through, and the count under the pictures tells you how many changed. Download the PNG and place it on any coloured page. If a grey halo remains around letters, raise Tolerance a little and turn on Soft edges.

## FAQs

**Why is there a halo around my shape?** Edges are blends of the two colours, so they sit between the colours. Raise Tolerance and turn on Soft edges.

**Why is the download a PNG?** PNG keeps transparency without losing quality. JPG cannot hold see-through pixels.

**Does it change the original file?** No. Your file is only read, and the result is saved as a new download.

**Why is a very large photo slower?** The tool works on every pixel, so a 20-megapixel image takes a moment. The preview is smaller and quick; the download uses the full size.
