---
name: Perspective warp
num: 4659
shelf: everyday
code: T2359
section: images-icons
title: "Perspective warp: straighten photos of pages and screens, free"
summary: "Drag four corners to flatten a page, whiteboard or screen photographed at an angle, or to place a picture onto a surface with correct perspective. Nothing is uploaded."
status: live
ads: false
order: 4659
icon: sliders
works: offline
updated: 2026-12-19
related: [image-resizer, photo-editor, screenshot-framer, image-markup]
sources:
  - "Maths: a 4-point homography (direct linear transform), the standard method for perspective correction. The page sizes use ISO 216 A4 (210 x 297 mm), whose ratio also fits US Letter closely enough for display. All code is fibub's own."
flow:
  - { icon: image, label: "Add photo" }
  - { icon: pointer, label: "Drag corners" }
  - { icon: crop, label: "Flat result" }
  - { icon: download, label: "Download" }
---

## What it does

Perspective warp fixes pictures taken at an angle. In **Straighten** mode you drag four corners onto a page, whiteboard, receipt, menu or screen, and the tool cuts it out as a flat, square picture, like a scanner would. In **Put a picture onto a surface** mode you do the reverse: choose a photo of a laptop screen, poster or frame, then drag the corners onto the surface and your picture is bent to fit it, with correct perspective.

The tool works out a homography, the exact 3x3 transform that maps four points to four points, and samples every pixel with smooth blending, so lines stay straight and text stays sharp. Nothing is uploaded. For cropping first use the [[image-resizer]]; to add a frame around a flat screenshot use the [[screenshot-framer]], and to mark up the result the [[image-markup]] tool.

## How to use it

1. Choose a mode. Then **Choose a photo** (or **Try a sample**).
2. Drag the numbered round handles to the four corners. They go clockwise from the top left: 1 top left, 2 top right, 3 bottom right, 4 bottom left. The blue outline turns red if the corners cross over.
3. In straighten mode the flat result appears at once. Pick a **Shape** such as A4 page or 16:9 screen if you know what the thing should be.
4. In place mode choose the picture to place. See-through lets the surface show through a little, which helps with glass and screens.
5. **Download** as PNG, JPG or WebP. **Reset corners** starts again.

On a keyboard, click the picture, press Tab to choose the next corner and the arrow keys to nudge (hold Shift for bigger steps).

## What each setting does

- **Natural shape**: the width and height are the average of the opposite sides you drew.
- **A4 / Letter, 16:9, 4:3, Square**: forces that proportion, using the same long side. Use it when you know the real proportions, because a photo cannot tell how deep a page really is.
- **See-through**: how much of the surface shows through the placed picture.

## Worked example

You photograph a page whose corners are at (300, 150), (620, 190), (590, 420) and (270, 360). The top edge is about 322 pixels long and the bottom edge 326, the left edge 212 and the right edge 232, so the natural result is 324 by 222 pixels, a bit wider than tall. If you know it is a portrait page, choose **A4 / Letter page (tall)**: the long side stays 324 and the width becomes 229 (324 x 210 / 297).

## FAQs

**Why is my straightened page stretched?** A photo does not hold the real depth of a page. If it looks stretched, choose the shape you know is right (A4, 16:9...).

**Can I use it on a phone?** Yes. The handles are big and the page does not scroll while you drag one. Drag from slightly outside a corner so your finger does not hide it.

**Is the picture kept or sent anywhere?** No. It works offline once loaded.

**What is the largest picture?** Photos are limited to 6000 pixels on the long side for saving, and straightened results to 4000.
