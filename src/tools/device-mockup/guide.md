---
name: Device mockups
num: 4658
shelf: everyday
code: T2358
section: creator-images
title: "Device mockup maker: put a screenshot on a phone, laptop or poster"
summary: "Drop a screenshot onto a generic phone, tablet, laptop, monitor or framed poster, tilt it in perspective, add a shadow and background, and download a PNG. Free, no watermark, nothing uploaded."
status: live
ads: false
order: 4658
icon: phone
works: offline
updated: 2026-12-19
related: [screenshot-framer, post-designer, image-resizer, collage-maker, carousel-maker]
sources:
  - "Perspective tilt uses a standard projective (homography) transform with a camera at 2.2 times the device size, sampled with bilinear interpolation. Device shapes are generic rectangles with rounded corners drawn by fibub; no brand logos, names or distinctive product shapes. Output sizes 1080 x 1080, 1080 x 1350, 1080 x 1920 and 1920 x 1080 are common social sizes; check the official source of the platform you post to (checked 2026-12-19)."
flow:
  - { icon: image, label: "Screenshot" }
  - { icon: phone, label: "Pick device" }
  - { icon: sliders, label: "Tilt, shadow" }
  - { icon: download, label: "PNG" }
---

## What it does

A flat screenshot looks plain; the same screen on a phone or laptop looks like a product. Device mockups places your screenshot or design on a simple, generic device, tilts it in 3D-style perspective if you like, adds a soft shadow and a background colour, and saves a PNG up to 2,400 pixels wide. It is made for app and website screenshots, thumbnails, portfolio pieces, product pages and posters.

The devices are plain shapes drawn by this page, with no brand marks, so there is nothing to credit or pay for and nothing is added to your picture. Everything runs in your browser. To simply add a border to a screenshot use the [[screenshot-framer]]; for a full post around it, the [[post-designer]]; to resize the result use the [[image-resizer]].

## How to use it

1. Choose a screenshot, or drop or paste one. Until then an example screen is shown.
2. Pick a **Device**: phone, tablet, laptop, monitor or poster.
3. Press a tilt preset (**Flat**, **Turn left**, **Turn right**, **Hero**) or use the two sliders.
4. Set **Shadow**, **Size in the picture**, the **Device colour** and the **Background**, or tick **Transparent background**.
5. Choose the **Picture size** and press **Download PNG**.

## What each setting does

- **Turn left or right** (−60 to 60°) turns the device about its vertical axis; the near side gets bigger, the far side smaller.
- **Tip up or down** tilts it forwards or backwards.
- **Screenshot fit**: *Fill the screen* crops the edges so there are no bars; *Show the whole picture* keeps everything and adds black bars when the shape differs.
- **Transparent background**: the PNG has no background, so you can place it on any design. The shadow stays.

## Worked example

A 1000 × 500 landscape screenshot on the phone screen (treated here as 400 wide and 800 tall) with *Fill the screen* is scaled by 1.6 to 1600 × 800 and shifted 600 units left, so the middle 400 units show and the sides are cropped. With *Show the whole picture* it is scaled by 0.4 instead, to 400 × 200, with black bars above and below.

## FAQs

**Why use generic devices?** Real products' shapes and logos are protected. These look like modern devices without copying any one.

**Is the image uploaded?** No. The page works offline once loaded.

**Can I get a transparent PNG?** Yes, tick Transparent background.

**Why is the tilted edge a little soft?** The tilt resamples the picture; the download is drawn at higher detail than the preview.
