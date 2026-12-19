---
name: AVIF converter
num: 4663
shelf: everyday
code: T2363
section: images-icons
title: "AVIF converter: JPG, PNG and WebP to AVIF and back, free"
summary: "Make photos about half the size with AVIF, or turn AVIF files back into JPG, PNG or WebP. Quality slider, batch with ZIP, size before and after. Runs in your browser; nothing is uploaded."
status: live
ads: false
order: 4663
icon: sliders
works: offline
updated: 2026-12-19
related: [image-resizer, bulk-image-resizer, file-converter, photo-watermark]
sources:
  - "AVIF is the AV1 Image File Format (Alliance for Open Media). Encoding uses @jsquash/avif (Apache-2.0), which compiles libavif and libaom (BSD-2-Clause) to WebAssembly; fibub hosts it itself, with no outside service."
flow:
  - { icon: image, label: "Add pictures" }
  - { icon: convert, label: "Pick type" }
  - { icon: sliders, label: "Quality" }
  - { icon: download, label: "Download" }
---

## What it does

AVIF is a newer picture format that makes photos much smaller than JPG at the same look, often by about half, and it also keeps see-through areas like PNG. It is now supported by current Chrome, Edge, Firefox and Safari, and by most blog and website builders. The catch: browsers cannot save AVIF from a canvas, so most free sites upload your pictures to a server. This tool does not. It loads a small WebAssembly AVIF encoder into the page and converts on your device, then lets you compare sizes before and after.

It goes both ways: JPG, PNG and WebP to AVIF, and AVIF back to JPG, PNG or WebP when something will not open your .avif files. Many pictures at once go into a ZIP. Other tools for the same job are the [[image-resizer]] for one picture and the [[bulk-image-resizer]] for changing sizes in bulk.

## How to use it

1. Choose pictures, or drop them on the page. Up to 200 at once.
2. Pick **Convert to**: AVIF, WebP, JPG or PNG.
3. Set the **Quality**. For AVIF, 55 to 65 is a good start for photos.
4. Press **Convert**. A progress bar shows how far it is; **Cancel** stops it.
5. Each picture shows its size before and after, and how much smaller it is. Download them one by one, or **Download all as ZIP**.

## What each option does

- **Quality**: how much detail to keep. Higher means a larger file. It does not apply to PNG, which is always exact.
- **AVIF effort**: Fast is quick, Balanced is the default, Smallest file tries harder and takes several times longer.
- **Lossless**: keeps every pixel exactly. Files are usually bigger than the original JPG, so only use it for graphics and screenshots you will edit later.
- **File names**: keep the name with a new type, or add -min to it.

## Worked example

A 300 x 200 pixel picture (a colour gradient with a yellow circle) saved as a 62 KB PNG is converted to AVIF at quality 60 and comes out at 951 bytes, 98% smaller. At quality 10 it is 495 bytes. A plain gradient is the easy case; real photos usually come out 30 to 60% smaller than a 90% JPG at quality 60. The file starts with the AVIF signature (ftypavif) and opens again at 300 x 200.

## FAQs

**Which browsers can show AVIF?** Current versions of Chrome, Edge, Firefox and Safari. Older browsers and some apps cannot, so keep a JPG for them.

**Why does it take longer than a JPG?** AVIF squeezes harder, which takes more work. Use the Fast effort for big batches.

**Will it work offline?** Yes, once the page has loaded: the encoder is part of the page, not a service.

**Is a very large picture a problem?** Pictures over 8000 pixels on the long side are scaled down to 8000 first, so a phone does not run out of memory.
