---
name: Photo to sketch
num: 3721
shelf: documents
code: T1591
section: images-scans
title: "Photo to sketch: turn a photo into a pencil drawing, free"
summary: "Turn any photo into a pencil sketch, line art, charcoal, cartoon or colour pencil drawing. Runs in your browser, so your picture is never uploaded."
status: live
ads: false
order: 3721
icon: pencil
works: offline
updated: 2026-12-08
related: [photo-editor, meme-maker, collage-maker]
sources:
  - "Pencil sketch method: greyscale, invert, Gaussian blur, then colour-dodge blend (standard image-processing recipe). Checked 2026-12-07."
  - "Edge detection: the Sobel operator, a standard 3x3 gradient filter. Checked 2026-12-07."
flow:
  - { icon: image, label: "Pick photo" }
  - { icon: pencil, label: "Choose look" }
  - { icon: sliders, label: "Adjust" }
  - { icon: download, label: "Download" }
---

## What it does

Photo to sketch turns a picture into a drawing. Pick one of five looks: a soft pencil sketch, clean line art, smudgy charcoal, a flat-colour cartoon, or a colour pencil drawing. Sliders let you change how dark, how soft and how detailed the lines are, and a switch shows the original so you can compare.

Everything happens inside your browser. Your photo is never uploaded and the tool keeps working with no internet once the page has loaded. Big photos are made smaller (up to about 2000 pixels on the long side) so the preview stays quick. If you want to crop or brighten the picture first, or add words afterwards, try [[photo-editor]], [[meme-maker]] or [[collage-maker]].

## How to use it

1. Choose a photo from your phone or computer.
2. Tap an effect. The picture changes at once.
3. Move the sliders until it looks right. Tick "Show the original photo" to compare.
4. Pick PNG or JPG and press Download sketch.

## What each setting does

- **Pencil sketch**: greyscale shading like a soft pencil on white paper.
- **Line art**: only dark outlines on white, like a coloring-book page.
- **Charcoal**: darker tones with thick, bold edges.
- **Cartoon**: colours are reduced to a few flat steps and outlined in dark lines.
- **Colour pencil**: the pencil shading tinted with pale colours from your photo.
- **Strength**: how dark the shading is (for cartoon, how many colour steps).
- **Blur**: how wide the shading is. Small gives fine detail, large gives broad soft shading.
- **Edge threshold**: how strong an edge must be to get a line. Raise it to drop small details such as skin texture or grass.
- **Format**: PNG keeps every pixel exact. JPG makes a smaller file.

## Worked example

Take a flat grey picture with nothing in it. The pencil sketch is pure white, because there is nothing to shade. Now take a picture that is black on the left half and white on the right half. The edge detector finds the straight line between them at full strength (255 out of 255), so line art draws a black line exactly there and leaves the rest white. Real photos work the same way, only with many more edges.

## FAQs

**Is my photo uploaded anywhere?** No. The picture is processed by your own device and never leaves it.

**Which photos give the best sketch?** Clear, well-lit pictures with a plain background, such as portraits and objects. Very dark or blurry photos give faint results, so try raising Strength.

**Why does line art look too busy or too empty?** Change the Edge threshold. Lower it for more lines, raise it for fewer.

**Can I download a big file?** The sketch is saved at the size shown under the preview, up to about 2000 pixels on the long side.

**Does it work on a phone?** Yes. Pick a photo from your gallery or take one with the camera.
