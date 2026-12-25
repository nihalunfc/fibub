---
name: Profile picture maker
num: 3591
shelf: documents
code: T1491
section: images-scans
title: "Profile picture maker: crop a photo to a round avatar, free"
summary: "Open a photo, drag and zoom to frame your face, pick a circle or rounded square, add a border and a background colour, and save a PNG at 400, 800 or 1080 pixels. Private: the photo never leaves your device."
status: live
ads: false
order: 3591
icon: camera
works: offline
updated: 2026-12-07
related: [background-remover, image-resizer, social-image-resizer]
sources:
  - "Output sizes are common avatar sizes; each site has its own limits, so check the official source of the site you upload to (checked 2026-12-07). The crop and drawing are fibub's own, using the browser's canvas."
flow:
  - { icon: image, label: "Open photo" }
  - { icon: crop, label: "Frame it" }
  - { icon: download, label: "Save PNG" }
---

## What it does

This tool turns any photo into a square or round profile picture. You open a photo, drag it around inside the frame, zoom in on your face, choose the shape and save a PNG. It works on your phone or computer and nothing is uploaded: the photo is read and drawn by your own browser.

You can add a coloured border, and choose a colour to show behind the photo or leave it transparent. A transparent background is useful with a round shape, because the corners stay empty instead of turning white or black. If you also want the old background gone from the photo itself, take it off first, then open the result here. If you need other sizes or shapes afterwards, [[background-remover]], [[image-resizer]] and [[social-image-resizer]] pick up where this leaves off.

## How to use it

1. Press Open a photo and choose a picture from your device.
2. Drag the picture to move it. The face should sit in the middle of the frame.
3. Use the Zoom slider to come closer. The photo always fills the frame, so no empty gaps appear at the edges.
4. Pick a shape: circle, rounded square or square.
5. Optionally add a border: slide the width up and pick a colour.
6. Choose the background colour, or switch to transparent.
7. Pick 400, 800 or 1080 pixels and press Download PNG.

## What each setting does

- **Zoom**: 1 means the photo just covers the frame. Higher numbers crop in closer.
- **Shape**: circle cuts a round picture, rounded square softens the corners, square keeps them sharp.
- **Border width and colour**: draws a ring inside the edge of the shape. The width is kept in proportion when you save a larger size, so the picture looks the same at 400 and 1080.
- **Background**: the colour behind the photo. It only shows where the photo has see-through parts or where the shape cuts the corners.
- **Size to save**: the width and height of the PNG in pixels.

## Worked example

Take a 4000 by 3000 pixel photo. At the 400 pixel preview it is scaled to about 533 by 400, so there is 133 pixels of spare width. Dragging the picture right to the edge moves the visible part by up to 67 pixels each way. Set a 10 pixel border at 400 and save at 1080: the border becomes 27 pixels, so it looks the same as in the preview.

## FAQs

**Does my photo get uploaded?** No. The page reads the file on your device and draws it in the browser. It works with no internet once the page has loaded.

**Why is my saved picture square even though I chose a circle?** Image files are always rectangles. With a circle the corners are transparent in the PNG, or filled with your background colour if you chose one. Most sites then show it as a circle.

**Which size should I pick?** Most sites show avatars small and resize them themselves. 400 pixels is plenty for most; use 800 or 1080 for sites that ask for large images. Check the official size rules of the site you upload to.

**Can I keep the photo's own background?** Yes, just leave the photo as it is. If you want it removed, use the background remover first and open the saved PNG here.
