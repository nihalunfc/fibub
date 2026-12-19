---
name: Bulk photo resizer
num: 3160
shelf: everyday
section: images-icons
code: T1141
title: "Bulk image resizer: resize many photos to one size at once"
summary: "Shrink or resize a whole batch of photos in one go: set the long edge, an exact size or a percent, choose the format and quality, rename them with a pattern and download a ZIP. Nothing is uploaded."
seoTitle: "Bulk image resizer: resize many photos at once, free"
status: live
ads: false
order: 3160
icon: shrink
works: offline
updated: 2026-12-05
related: [image-resizer, compress-file, file-converter, heic-to-jpg, collage-maker, avif-converter]
flow:
  - { icon: image, label: "Add photos" }
  - { icon: sliders, label: "Set size" }
  - { icon: pencil, label: "Rename" }
  - { icon: zip, label: "Get ZIP" }
---

## What it does

This is a **bulk image resizer**: you add dozens of photos, choose one size rule, and every photo is resized the same way. It suits a holiday album that is too big to email, a set of product pictures for a shop listing, or a folder of class photos that must all be 1200 pixels wide. You also choose the format (JPG, PNG or WebP) and quality, and rename the whole batch with a pattern such as `{date}-{n}`. The results are saved as a single ZIP.

Everything is done on your device, so the photos are never uploaded, and it works with no internet once the page has loaded. If you only have one picture and want to crop or fit an upload limit, the [[image-resizer]] is the better tool; for iPhone HEIC photos, convert them first with the [[heic-to-jpg]] tool, and to shrink a ZIP or a PDF, use the [[compress-file]] tool.

## How to use it

1. Choose your photos, or drop them on the box.
2. Pick how to size them: **Long edge**, **Exact size** or **Percent**.
3. Pick the format and quality.
4. Type a **name pattern**. The first new name is shown under it.
5. Press **Resize photos**, then **Download ZIP** or save single files.

## What each option does

- **Long edge**: the longer side of every photo becomes this many pixels; the shorter side follows so nothing is squashed. 1600 is a good size for email and the web.
- **Exact size**: every photo becomes a width and height you set. **Fit inside** keeps the shape and may leave one side shorter; **Fill and crop** fills the whole size and trims the edges; **Stretch** forces the size and can distort.
- **Percent**: 50 makes each side half as long (a quarter of the pixels).
- **Do not enlarge**: photos already smaller than the target are kept as they are.
- **Name pattern**: `{n}` is the number (01, 02, ...), `{name}` the old name and `{date}` today's date. The extension is added for you.

## Worked example

A phone photo is 4032 x 3024 pixels. With long edge 1600 the scale is 1600 / 4032 = 0.397, so it becomes 1600 x 1200. With 25 percent it becomes 1008 x 756. For 12 photos with the pattern `trip-{n}`, the names run `trip-01.jpg` to `trip-12.jpg`.

## FAQs

**Does the order of my photos matter?** Numbers follow the order you added the files in.

**Why is a PNG bigger than the original?** PNG keeps every pixel exact, so photos get large. Use JPG or WebP for photos.

**Is there a limit?** Memory on your device. A few hundred photos at a time is fine on a computer; use batches of 30 to 50 on a phone.
