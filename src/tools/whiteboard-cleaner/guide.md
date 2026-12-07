---
name: Whiteboard cleaner
num: 3559
shelf: documents
code: T1459
section: images-scans
title: "Whiteboard cleaner: straighten and clean a photo of a board or note"
summary: "Straighten a photo of a whiteboard, blackboard or paper note by dragging four corners, then whiten the background and boost the writing. Save as PNG or PDF."
status: live
ads: false
order: 3559
icon: camera
works: offline
updated: 2026-12-07
related: [scan-to-pdf, image-resizer, ocr]
sources:
  - "Perspective straightening uses the standard four-point homography (direct linear transform). Background clean-up is a divide by the estimated board colour. fibub's own code (checked 2026-12-07). Drawings are fibub's own."
flow:
  - { icon: camera, label: "Add photo" }
  - { icon: crop, label: "Corners" }
  - { icon: download, label: "Save" }
---

## What it does

A photo of a whiteboard is rarely square on. It is skewed, shaded on one side and a bit grey. This tool fixes that in your browser. You drag four corners onto the board and it stretches that area into a flat rectangle, as if you had stood right in front of it.

It then works out the colour of the board, divides it out so the background turns white, and boosts the writing. Marker colours are kept, so red stays red and blue stays blue. Blackboard mode swaps light and dark so chalk becomes dark ink on a white page. You can save a PNG or add the result to a PDF. If you want the text, run it through [[ocr]]. For whole pages with edge detection see [[scan-to-pdf]], and to shrink the file for sharing use [[image-resizer]].

## How to use it

1. Choose a photo. It is opened on your device only.
2. Drag the four round handles onto the corners: top left, top right, bottom right, bottom left. On a keyboard, focus a handle and use the arrow keys (Shift for bigger steps).
3. Pick Whiteboard or paper, or Blackboard. Adjust the Contrast slider.
4. Press "Straighten and clean". Changing a setting afterwards updates the result.
5. Download the PNG, or add it to a PDF page.

## What each setting does

- **Whiteboard or paper**: keeps dark writing on a light background.
- **Blackboard**: inverts first, so light chalk on a dark board becomes dark ink on white.
- **Contrast**: higher makes the background whiter and the writing darker. Too high can lose faint lines.
- **Clean the background**: turn off to only straighten the photo.

## Worked example

You photograph a whiteboard from the left, so it looks like a trapezoid with the right edge shorter. You drag the corners onto its four corners. The tool measures the longer of each pair of opposite edges to choose the output size, then maps every output pixel back to the photo. A grey shaded left side becomes white and a blue marker line stays dark blue.

## FAQs

**Does my photo get uploaded?** No. It is read and processed in your browser, and it works offline once the page is open.

**Why is the result a bit smaller than my photo?** Photos are limited to 2400 pixels on the longest side to keep it fast on phones.

**The corners will not move to the right place.** They must stay in order around the board without crossing. The tool tells you if they cross.

**Can I fix writing that is too faint?** Raise the contrast. For very faint marker, retake the photo with less glare.

**Can I make a multi-page PDF?** Each download makes one page. Join pages with a PDF merge tool afterwards.
