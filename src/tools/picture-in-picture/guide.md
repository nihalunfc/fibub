---
name: Picture in picture
num: 4610
shelf: everyday
code: T2310
section: short-video
title: "Picture in picture video: add a face cam or reaction bubble"
seoTitle: "Picture in picture video maker (face cam bubble), free"
summary: "Put a small video, such as your face cam or a reaction, in a corner of a main video as a circle or rounded box with a border. Mirror it, start it later and choose the sound. Nothing is uploaded."
status: live
ads: false
order: 4610
icon: camera
works: offline
updated: 2026-12-19
related: [screen-recorder, video-joiner, crop-video]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Two videos" }
  - { icon: camera, label: "Pick corner" }
  - { icon: sliders, label: "Style it" }
  - { icon: download, label: "Download" }
---

## What it does

Tutorials, game clips and reaction videos feel more personal with your face in the corner. This tool puts a small video on top of a main one: a round bubble like most streamers use, a rounded box, or square corners, with a border in any colour. Choose the corner and size, start the small video a few seconds in, mirror it like a selfie camera, and keep the sound from either video or both. It runs in your browser, so both videos stay on your device.

Record the main video with the [[screen-recorder]] and your face separately with your phone or webcam, then combine them here. For two videos of equal size, use [[split-screen-video]]; to play clips one after another, the [[video-joiner]].

## How to use it

1. Open the **Main video** (for example a screen recording) and the **Small video** (your face cam).
2. Choose the **Corner**, **Shape** and **Size**.
3. Set the border, and **Start the small video after** if it should appear later.
4. Press **Make the video**, check it, then **Download**.

## What each setting does

- **Corner**: where the small video sits.
- **Shape**: a circle (the small video is cropped to a square around its middle), a rounded box or square corners.
- **Size**: the small video's width as a share of the main video's width.
- **Gap from the edge** and **Border**: spacing and a ring around it.
- **Start the small video after**: seconds into the main video before it appears; it disappears when it ends.
- **Sound**: both mixed, or either one, or none.
- **Mirror**: flips it left to right, so text on your shirt reads the same as on a selfie camera.

## Worked example

On a 1920 × 1080 main video, a 16:9 small video at size 30 with a 30-pixel gap in the bottom right is 576 × 324 pixels, placed at x = 1920 − 576 − 30 = 1314 and y = 1080 − 324 − 30 = 726. As a circle it is 576 × 576. The test checks the small (green) clip appears in the bottom right and not the top left.

## FAQs

**How long is the result?** As long as the main video.

**Can I record both at once?** Record your screen and webcam separately, then put them together here.

**Is anything uploaded?** No. Both videos stay on your device.
