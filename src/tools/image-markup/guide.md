---
name: Image markup
num: 3560
shelf: documents
code: T1460
section: images-scans
title: "Image markup: annotate a screenshot with arrows, text and blur"
summary: "Open or paste a screenshot or photo, then add arrows, boxes, text, highlights, step numbers and blurred boxes. Crop, undo, and download or copy the result."
status: live
ads: false
order: 3560
icon: pencil
works: offline
updated: 2026-12-07
related: [image-resizer, blur-faces, screenshot-framer, perspective-warp, object-eraser]
sources:
  - "Drawing uses the standard HTML canvas API (WHATWG HTML Standard, checked 2026-12-07). The blur is a mosaic (pixelation) that replaces each block with its average colour. Code and drawings are fibub's own."
flow:
  - { icon: image, label: "Open" }
  - { icon: pencil, label: "Mark up" }
  - { icon: download, label: "Save" }
---

## What it does

Image markup lets you draw on a screenshot or photo: arrows, boxes, ovals, lines, freehand pen, text, a highlighter, numbered step badges, and a blur box that hides private details such as names, numbers or faces. You can crop, undo and redo, then download a PNG or JPG or copy the picture to paste into a chat or document.

Everything runs on this page. The picture is never uploaded, and it keeps working offline once loaded. Each mark is kept as a separate item and redrawn each time, so you can select one and delete it without damaging the picture. To change the size of the final picture use [[image-resizer]], to hide faces automatically try [[blur-faces]], and for a polished frame around a screenshot use [[screenshot-framer]].

## How to use it

1. Choose a picture, or paste one with Ctrl+V (Cmd+V on a Mac). You can also drop a file on the page.
2. Pick a tool. Pick a colour and line width. For text, type the words in "Text to place" first, then tap the picture.
3. Draw by dragging with a mouse or a finger. Step numbers count up on their own.
4. Use Undo and Redo. To remove one mark, choose Select, tap it and press Delete selected. With nothing selected, Delete removes the last mark.
5. Download PNG, Download JPG or Copy picture.

## What each tool does

- **Arrow, Line, Box, Oval**: drag from one corner or end to the other.
- **Pen**: freehand drawing.
- **Text**: places the words you typed at the spot you tap.
- **Highlight**: a see-through colour block over text.
- **Step number**: a numbered circle for guides, 1, 2, 3 and so on.
- **Blur box**: pixelates the area under the box into large blocks so details cannot be read. Use a big enough box and check the result before sharing. Blur only what is under the box in the exported file.
- **Crop**: drag the part to keep. Remove crop brings the whole picture back.

## Worked example

Open a 1000 x 600 screenshot. Pick Arrow, drag it onto a button, then pick Step number and tap twice: you get badges 1 and 2. The counter shows "3 marks". Press Undo and it shows "2 marks". Pick Blur box and cover an email address, then Download PNG.

## FAQs

**Is the blur safe for passwords or ID numbers?** It pixelates heavily, but the safest choice for secrets is to cover them with a solid Box or crop them out. Always zoom into the saved file to check.

**Why is a very large picture smaller?** Pictures over 4096 pixels on the longest side are shrunk so the page stays fast.

**Can I move a mark after drawing it?** Not yet. Select it, delete it and draw it again.

**Does it work on a phone?** Yes. Drawing works with touch, and the canvas does not scroll while you draw.
