---
name: Video storyboard
num: 4634
shelf: everyday
code: T2334
section: short-video
title: "Video storyboard: make a contact sheet of frames from a video as PNG or PDF"
summary: "Turn a video into one sheet of frames with timestamps: a set number evenly spaced, or one every few seconds. Choose columns and size, then save a PNG or PDF to share, review or plan edits."
status: live
ads: false
order: 4634
icon: table
works: offline
updated: 2026-12-19
related: [frame-grabber, video-info, video-to-gif]
sources:
  - "Frames are decoded in the browser with mediabunny (MPL-2.0) and drawn on a canvas; the PDF is made with pdf-lib (MIT). Layout and timing maths are fibub's own."
flow:
  - { icon: file, label: "Open" }
  - { icon: table, label: "Pick frames" }
  - { icon: download, label: "Save" }
---

## What it does

A storyboard or contact sheet shows a whole video at a glance: a grid of small pictures, each with the time it comes from. Editors use it to plan cuts, teams use it to review a video without watching it, and creators use it to pick a cover frame or write a shot list. This tool decodes frames on your device, lays them out in a grid and gives you the sheet as a PNG picture or a PDF page.

To save single full-size frames instead, use the [[frame-grabber]]; to see the video's details first, use [[video-info]]; to turn a part into an animation, [[video-to-gif]].

## How to use it

1. Open a video. Twelve frames spread evenly appear at once.
2. Choose how to pick frames: a set number evenly spaced, or one every few seconds.
3. Choose columns (2 to 6), frame size and a title, and whether to print the time under each frame.
4. Press **Save PNG** or **Save PDF**.

## What each option does

- **A set number, evenly spaced**: the video is cut into equal slices and the middle of each is taken, so the first and last frames are not black fades.
- **One every few seconds**: starts at 0:00 and steps by your number. Up to 120 frames.
- **Columns**: more columns make a wider, shorter sheet.
- **Frame size**: 240, 320 or 480 px per frame; bigger is sharper and makes a larger file.
- **Title**: printed at the top. Leave it empty for no title.

## Worked example

A 60-second video with 12 frames gives one frame every 5 seconds, taken at 2.5, 7.5, 12.5 seconds and so on (shown as 0:02, 0:07, 0:12 ...). With 3 columns of 320 px the sheet is 1024 px wide: 20 px margins, three 320 px frames and two 12 px gaps (40 + 960 + 24). Twelve frames fill 4 rows.

## FAQs

**Why is the last frame not at the very end?** Frames are taken just before the end so the picture is a real frame, not a black end.

**Is my video uploaded?** No. Frames are decoded and drawn on your device.

**The PDF has one big page. Can I print it?** Yes. It is one page the shape of the sheet, so it prints scaled to fit.

**It says it cannot read the frames.** Your browser may not support that video's codec. Try an MP4 with H.264 or a WebM, or another browser.
