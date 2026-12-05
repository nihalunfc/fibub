---
name: Signature maker
num: 3121
shelf: documents
code: T1102
section: pdf-sign
title: "Signature maker: draw or type your signature and save it as a transparent PNG or SVG"
summary: "Draw your signature with a finger, pen or mouse, or type your name in a handwriting-style font. Save it as a see-through PNG or an SVG to place on documents, then use it in Sign PDF."
status: live
ads: false
order: 3121
icon: pencil
works: offline
updated: 2026-12-05
related: [sign-pdf, passport-photo, watermark-pdf, background-remover]
sources:
  - "Fibub's own drawing code. Strokes are smoothed with quadratic curves through the midpoints of the points you draw; the PNG is trimmed to the ink with 6 px of space around it."
  - "Whether an electronic or image signature is legally accepted depends on the document and the country. Check the official source or the party asking for it."
flow:
  - { icon: pencil, label: "Draw" }
  - { icon: eye, label: "Preview" }
  - { icon: download, label: "Save" }
  - { icon: file, label: "Sign PDF" }
---

## What it does

Draw your signature on the pad, or type your name and pick a handwriting-style font, and the page makes a clean signature on a see-through background. Download it as a PNG (works in Word, Google Docs, Canva and most editors) or as an SVG (sharp at any size). The picture is trimmed to the ink, so it drops straight onto a signature line.

Everything stays on your device: the pad, the text and the files are never sent anywhere, and there is nothing to sign up for. Place the PNG on a document with [[sign-pdf]]; to mark photos or pages with your name instead, use [[watermark-pdf]].

## How to use it

1. Choose Draw or Type.
2. To draw, sign on the pad. Use Undo to remove the last stroke or Clear to start again. To type, enter your name and pick a style and size.
3. Choose the ink colour. Black and dark blue look the most natural on paper.
4. Pick the PNG size (Normal is fine for most documents; Large for print) and press Download.

## What each setting does

- **Pen width**: from 1 to 12 pixels. Thinner looks neater; thicker survives shrinking.
- **Style (typed)**: fonts already on your device. They differ between Windows, Mac, Android and iPhone, so the PNG is the exact picture of what you see.
- **Slant**: adds italic to the typed name.
- **PNG size**: 1×, 2× or 4× the size shown on screen.
- **SVG**: for a drawn signature it is the exact path; for a typed one it names the font, so it may look different on another device (use the PNG to be safe).

## Worked example

Drawing a wave 160 pixels wide and 80 pixels tall with a 4 px pen gives a PNG of about 176 by 96 pixels at 1× (the ink plus 6 pixels of space on each side), 352 by 192 at Normal (2×) and 704 by 384 at Large (4×), with transparent corners. Dropping it on a line in a PDF leaves the page visible through the gaps.

## FAQs

**Is my signature stored?** No. It only exists in this page until you close it. Download it if you want to keep it, and treat the file like a key: anyone with it can paste it on documents.

**Will it be legally valid?** An image of a signature is accepted for many everyday forms but not all. Courts, banks and governments may require a specific method. Check with whoever asked for the signature.

**Why does my typed signature look plain?** Your device may not have a handwriting font. Try another style, or draw it.
