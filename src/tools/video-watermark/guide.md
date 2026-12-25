---
name: Video watermark
num: 4623
shelf: everyday
code: T2323
section: short-video
title: "Add a watermark or logo to a video"
seoTitle: "Add logo or watermark to video online, free"
summary: "Put your logo and @handle on a video in any corner, with size, opacity, a soft shadow, a fade, or a watermark that moves between corners so it is hard to crop out. Nothing is uploaded."
status: live
ads: false
order: 4623
icon: copy
works: offline
updated: 2026-12-19
related: [photo-watermark, logo-maker, video-compressor]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: image, label: "Add logo" }
  - { icon: sliders, label: "Place it" }
  - { icon: download, label: "Download" }
---

## What it does

Reposted clips travel far, and your name should travel with them. This tool puts your logo, your @handle, or both on a video: in a corner, in the centre, or moving between corners every few seconds so it cannot simply be cropped away. Set its size and how see-through it is, add a soft shadow so it shows on both light and dark scenes, and fade it in and out if you like. The work happens in your browser, so the video never leaves your device, and fibub adds no mark of its own.

For photos, use [[photo-watermark]]. If you need a simple logo first, the [[logo-maker]] makes one; to shrink the finished video, the [[video-compressor]].

## How to use it

1. Press **Open a video**.
2. Type your handle in **Text**, add a PNG logo with **Add a logo**, or both.
3. Choose **Where**, then set **Size**, **See-through** and **Gap from the edge**.
4. Press **Add the watermark**, check it, then **Download**.

## What each setting does

- **Text**: your name or handle; leave empty for logo only.
- **Where**: a corner, the centre, or moving: bottom right, top left, top right, bottom left, changing every 6 seconds.
- **Size**: the logo's height as a share of the picture's shorter side.
- **See-through**: 100 is solid; 50 to 70 is subtle but readable.
- **Gap from the edge**: keeps the mark clear of rounded phone corners and app buttons.
- **Soft shadow**: helps white text show on bright scenes.
- **Fade in and out**: seconds to fade at the start and end.

## Worked example

On a 1080 × 1920 video with size 14 and a gap of 4, the logo is 14% of 1080 = 151 pixels tall and sits 43 pixels from the right and bottom edges. A 200 × 100 pixel mark at a 40-pixel gap starts at x = 1080 − 200 − 40 = 840 and y = 1920 − 100 − 40 = 1780, which is one of the tool's checks.

## FAQs

**Which logo files work?** PNG with a see-through background looks best; JPG and WebP work too.

**Will TikTok or Reels cover it?** Their buttons sit on the right and bottom. Top left or a moving mark is safest.

**Is my video uploaded?** No. Nothing leaves your device.
