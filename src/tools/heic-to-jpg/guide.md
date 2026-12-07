---
name: HEIC to JPG
num: 3156
shelf: documents
section: images-scans
code: T1137
title: "HEIC to JPG: convert iPhone photos to JPG or PNG, many at once"
summary: "Turn iPhone HEIC and HEIF photos into JPG or PNG on your own device, many at a time, and download them together as a ZIP. Nothing is uploaded."
seoTitle: "HEIC to JPG converter: many photos at once, free"
status: live
ads: false
order: 3156
icon: convert
works: offline
updated: 2026-12-05
related: [image-resizer, file-converter, compress-file, metadata-cleaner, bulk-image-resizer]
flow:
  - { icon: image, label: "Add HEIC" }
  - { icon: sliders, label: "JPG or PNG" }
  - { icon: zip, label: "Get ZIP" }
---

## What it does

iPhones and some Android phones save photos as **HEIC** (also called HEIF), a format that is about half the size of JPG at the same quality. The trouble is that many websites, Windows apps, printers and form uploads do not accept it. This tool turns HEIC photos into ordinary **JPG** (works everywhere) or **PNG** (lossless, bigger) right in your browser.

Browsers other than Safari cannot read HEIC on their own, so the page loads a small decoder (libheif, compiled to WebAssembly) the first time you choose a file. It is part of the page's own files, so it works with no internet once the page is open, and your photos are never uploaded. Pick as many photos as you like; each is converted one after another and you can download them one by one or all together as a ZIP. If you want smaller pictures afterwards, use the [[image-resizer]] or the [[bulk-image-resizer]], and to share a photo without its location, run it through the [[metadata-cleaner]].

## How to use it

1. Choose your HEIC photos, or drop them on the box. You can add more later.
2. Pick **JPG** or **PNG**. For JPG, set the quality (90 is a good balance).
3. Watch each photo change to "Done". Download single photos with their buttons, or press **Download all (ZIP)**.

## What each option does

- **JPG**: small files that open anywhere. Photos have no see-through parts, so nothing is lost.
- **PNG**: no quality loss, but files are several times bigger than JPG.
- **Quality**: higher is sharper and bigger. 90 looks the same as the original to most eyes; 70 makes files much smaller.
- **Location and camera details**: the converted picture is drawn fresh, so it does not carry the GPS location or camera details of the original.

## Worked example

You have 40 iPhone photos of about 2.5 MB each (100 MB). Converted to JPG at quality 90 they come out at roughly 3 to 4 MB each, and a little under 150 MB as a ZIP. At quality 75 they are about half that. A photo that is 4032 x 3024 pixels keeps exactly that size; use the [[bulk-image-resizer]] if you want them all smaller as well.

## FAQs

**Why does Safari not need the decoder?** Safari can open HEIC itself, but this page uses the same decoder everywhere so the result is the same.

**Does it keep Live Photo video or depth?** No. You get the main still picture only.

**Is it slow?** The first photo waits for the decoder to load (about 2 MB). A 12 megapixel photo then takes a second or two on a phone.

**Can it open a JPG or PNG too?** Yes. Other pictures your browser can open are converted the same way.
