---
name: Zoom effects
num: 4614
shelf: everyday
code: T2314
section: short-video
title: "Zoom effects for video: punch-in, Ken Burns pan and shake"
seoTitle: "Video zoom effect online, punch-in and Ken Burns"
summary: "Add punch-in zooms, slow push-ins, Ken Burns pans and shake on impact with camera keyframes on a timeline, easing and presets. Nothing is uploaded and no watermark is added."
status: live
ads: false
order: 4614
icon: target
works: offline
updated: 2026-12-19
related: [video-effects, text-on-video, speed-ramp, video-transitions]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing, effects and sound handling are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: target, label: "Set zooms" }
  - { icon: play, label: "Preview" }
  - { icon: download, label: "Download" }
---

## What it does

A fast punch-in on the punchline, a slow push toward a face, a drift across a still scene: these camera moves make a flat clip feel edited. This tool lets you place camera keyframes on a timeline. Each keyframe says that at this second the camera is at this zoom (1x is the whole picture, up to 4x) looking at this spot. Between keyframes the camera moves with the ease you pick: smooth, even, snap (fast start, soft landing) or late.

Shakes add a jolt that fades away, good for hits and drops. The preview is drawn with the same code as the final video. Crop is always inside your picture, so no black edges appear, even with a shake. For colour looks and glitch effects use [[video-effects]]; for words on screen, [[text-on-video]]; for speed changes, [[speed-ramp]].

## How to use it

1. Press **Open a video**. A punch-in preset is applied.
2. Pick a **preset**: slow push-in, Ken Burns pan, punch-in every few seconds, or punch and shake, then **Use this preset**.
3. Tap the timeline to add a keyframe, drag a dot to move it, or edit the numbers underneath.
4. Add a **shake** at the preview time wherever there is an impact.
5. Press **Make the zoom video**, then **Download**.

## What each setting does

- **Zoom**: 1x shows everything, 2x shows the middle half of the width.
- **Across and Down**: where the camera looks, 0 to 1. The crop is kept inside the picture.
- **Arrives with**: the ease used to reach this keyframe.
- **Shake lasts and power**: how long it jolts and how hard.

## Worked example

On a 1000 by 500 pixel picture, a camera at 2x looking at the middle shows a 500 by 250 crop starting at x 250, y 125. Looking at the top-left corner (0, 0) it is moved inside the picture, to start at 0, 0. Zooming from 1x to 4x over 2 seconds is 2x after 1 second, because zoom moves on a log scale so each second feels the same.

## FAQs

**Does zooming blur the picture?** A deep zoom shows fewer real pixels, so use 2x or less on low-resolution clips.

**Is the sound kept?** Yes, unchanged.

**Can I zoom a still photo?** Turn it into a video first, then zoom.

**Is my video uploaded?** No.
