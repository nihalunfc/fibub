---
name: Drawing pad
num: 3579
shelf: everyday
code: T1479
section: images-icons
title: "Drawing pad: free online drawing board with pen, shapes and fill"
summary: "A simple online sketch pad with a pressure-aware brush, eraser, shapes, fill bucket and undo. Draw with a mouse, pen or finger and save the result as a PNG."
status: live
ads: false
order: 3579
icon: pencil
works: offline
updated: 2026-12-07
related: [image-markup, colour-converter, meme-maker]
sources:
  - "Built by fibub. Pointer pressure uses the W3C Pointer Events standard (w3.org/TR/pointerevents), checked 2026-12-07."
flow:
  - { icon: pencil, label: "Draw" }
  - { icon: pointer, label: "Shapes, fill" }
  - { icon: download, label: "Save PNG" }
---

## What it does

The drawing pad is a quick online whiteboard for sketches, diagrams, signatures practice, kids' drawing and annotating ideas. The canvas fills the page width and works with a mouse, a stylus or a finger. With a pressure-sensitive pen, a light touch draws a thin line and a firm press draws a thick one.

You get a brush, eraser, line, rectangle, ellipse and a fill bucket, twelve ready colours plus a colour picker, and a size slider. Undo and redo keep a limited number of steps so the page stays fast. You can open a photo to draw on and save the result as a PNG. Everything stays on your device. To add text or arrows to a photo, try [[image-markup]], to find an exact colour code use [[colour-converter]], and for captions on pictures [[meme-maker]].

## How to use it

1. Choose a tool and a colour, then draw on the canvas.
2. For lines, rectangles and ellipses, press, drag and let go. The shape shows while you drag.
3. Use Fill, then tap inside an area to colour it.
4. Press Undo if you slip. Press Save PNG when you are done.

## What each setting does

- **Size**: line width in pixels for the brush, eraser, line and shape outlines.
- **Background**: white, transparent (a chequered pattern shows through) or a grid. The saved PNG matches, and a transparent background saves with real transparency.
- **Pen pressure**: when on, a pen that reports pressure changes the line width. Mouse and finger always draw at full size.
- **Fill shapes**: rectangles and ellipses are filled with the colour, not just outlined.
- **Eraser**: removes your drawing and shows the background again.
- **Fill**: fills the touching area of your drawing. It allows a small colour difference so soft line edges are covered. A gap in an outline lets the colour leak out, so close the shape first.
- **Open an image**: puts a picture on the canvas to draw on. Large pictures are scaled down to 2400 pixels on the long side.

## Worked example

Draw a rectangle outline with the Rectangle tool, then choose the Fill tool and a red colour and tap inside it. The inside turns red and the outline stays. Press Undo once and the red goes away. Press Redo and it returns. Under the hood, the fill spreads left and right along each row of pixels from where you tapped and stops at pixels that are a different colour.

## FAQs

**Why do I get a leaking fill?** There is a gap in your outline. Even a one pixel gap lets the colour escape. Undo, close the gap and fill again.

**Does it work on a phone?** Yes. The canvas does not scroll while you draw on it, but the rest of the page scrolls as normal.

**How many undo steps are there?** Between 5 and 40, depending on the size of the canvas, to keep memory use low.

**Are my drawings uploaded?** No. Drawing and saving happen in the page.

**Why is pressure not working?** It needs a pen or tablet that sends pressure to the browser. Mice and most fingers do not.
