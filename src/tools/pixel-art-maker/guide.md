---
name: Pixel art maker
num: 3592
shelf: everyday
code: T1492
section: images-icons
title: "Pixel art maker: draw pixel art online, free"
summary: "Draw pixel art on a grid from 8 by 8 to 64 by 64 with a pencil, eraser, fill, eyedropper and mirror drawing. Turn a small image into pixels and save a PNG up to 32 times bigger."
status: live
ads: false
order: 3592
icon: pencil
works: offline
updated: 2026-12-07
related: [drawing-pad, favicon-maker, photo-palette, cross-stitch-calculator]
sources:
  - "Preset palettes: Basic 16 is a classic paint-style set; Gameboy uses the four well-known green shades of the original handheld; Pastel and Greys are fibub's own sets (checked 2026-12-07). Drawings are fibub's own."
flow:
  - { icon: pencil, label: "Draw" }
  - { icon: image, label: "Or open" }
  - { icon: download, label: "Save PNG" }
---

## What it does

This is a small pixel art studio in your browser. Pick a grid size, choose a colour and tap or drag on the squares to paint. You can draw sprites, icons, tiny game characters or cross-stitch patterns, then save the result as a crisp PNG.

Mirror drawing paints the opposite side for you as you draw, which makes faces, ships and symmetrical sprites fast. You can also open a small photo and turn it into pixels, then tidy it up by hand. For free-hand sketching use [[drawing-pad]]; to turn a finished design into a browser tab icon use [[favicon-maker]]; and [[photo-palette]] helps you pick colours from a photo.

## How to use it

1. Choose a grid size: 8, 16, 24, 32, 48 or 64 squares across.
2. Pick a palette and tap a colour, or choose your own and press Add to palette.
3. Use the Pencil to paint, the Eraser to clear, Fill to colour a whole connected area, and the Eyedropper to pick up a colour already on the grid.
4. Turn on Mirror to draw both halves at once.
5. Made a mistake? Undo and Redo step backwards and forwards.
6. Pick a save size (1x to 32x) and press Download PNG.

## What each setting does

- **Grid**: more squares means finer detail. Changing it starts a fresh canvas (Undo brings the old one back).
- **Mirror**: left-right copies your strokes across the middle line, top-bottom copies across the horizontal line, both does all four corners.
- **Open an image**: shrinks the picture onto the grid by averaging colours. Tick Snap to the palette to limit it to the colours of the chosen palette.
- **Save size**: each square becomes this many pixels, so 16 squares at 10x gives a 160 by 160 PNG.
- **Transparent background**: empty squares stay see-through. Untick it for white.
- **Copy as CSS box-shadow**: copies one box-shadow rule that draws the art on a web page, for developers.

## Worked example

On an 8 by 8 grid with Mirror set to left-right, tap the square in column 2, row 3. The square in column 7, row 3 is painted too. Saving at 4x gives a 32 by 32 pixel PNG, because 8 squares times 4 pixels is 32.

## FAQs

**Is my drawing saved?** Only while the page is open. Download the PNG to keep it. Nothing is uploaded.

**Why does the PNG look sharp, not blurry?** Each square is saved as a block of exact pixels, with no smoothing.

**Can I edit a PNG I saved earlier?** Open it with Open an image. Pick the same grid size as before so each square comes back as one pixel block.

**How big can it be?** A 64 by 64 grid saved at 32x makes a 2048 by 2048 pixel image.
