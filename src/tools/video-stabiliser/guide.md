---
name: Video stabiliser
num: 4628
shelf: everyday
code: T2328
section: short-video
title: "Video stabiliser: smooth shaky phone footage (free, no upload)"
seoTitle: "Free video stabiliser for shaky phone footage"
summary: "Smooth shaky video by tracking how the camera moved, steadying the path and cropping just enough to hide the edges. A smoothing slider, before and after preview, MP4 download. Runs in your browser; nothing is uploaded."
status: live
ads: false
order: 4628
icon: target
works: offline
updated: 2026-12-19
related: [video-editor, video-trimmer, crop-video, video-motion-tracker]
sources:
  - "Method: block matching (sum of absolute differences, refined to a fraction of a pixel with a parabola) on small grey frames, a robust similarity fit (shift, turn, zoom) to the block moves, and a smoothed camera path, as in standard digital video stabilisation (for example Matsushita et al., 2006, 'Full-frame video stabilization with motion inpainting', IEEE TPAMI 28(7))."
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C)."
flow:
  - { icon: file, label: "Open video" }
  - { icon: target, label: "Track" }
  - { icon: sliders, label: "Smoothing" }
  - { icon: download, label: "Download" }
---

## What it does

Phone footage shot while walking, or without a tripod, jitters. This tool looks at your video frame by frame, works out how the camera moved between frames, separates the quick shake from the slow movement you meant, and shifts, turns and scales every frame to cancel the shake. The shifted frames have empty edges, so the picture is zoomed in just enough to hide them, and the zoom changes gently so it never jumps.

The tracking runs in a background thread (a Web Worker) with a progress bar and a Cancel button, so the page stays usable. You see a before and after preview, a number for how much the shake dropped, and exactly how much was cropped. The result is an MP4 with the original sound, with no watermark, and your video never leaves your device. To cut or crop the video first use the [[video-trimmer]] or [[crop-video]]; for a full edit use the [[video-editor]].

## How to use it

1. Press **Choose a shaky video** (or drop a file). The tracking starts at once; it takes a few seconds for a short clip.
2. Press **Play** and tick **Show the original** to compare.
3. Move **Smoothing**. More is steadier but crops more.
4. Pick **Edges**: zoom in to hide them, or keep the whole picture.
5. Press **Make the steady video** and download.

## What each setting does

- **Smoothing**: how far the camera path is averaged, up to about one second each side. 0 changes nothing.
- **Zoom in just enough**: the crop needed for the worst frame in each stretch, eased over time.
- **Keep the full picture**: no crop, but black edges can show where the frame was shifted.
- **Also steady tilting and zoom wobble**: corrects a rolling horizon and breathing as well as shifts.
- **Size**: the longest side of the result; 720 is faster.

## Worked example

A clip shaken by about ±8 pixels on a 320-pixel-wide frame moves about 2.2% of the width from frame to frame. At 50% smoothing the same clip moves 0.4% from frame to frame, with a crop of about 6% (zoom 1.07×). The page shows both numbers for your clip.

## FAQs

**Is anything uploaded?** No. Tracking and the new video are made on your device.

**It did not help much.** Footage with a plain wall or sky gives the tracker nothing to follow, and very fast motion or motion blur is hard. Try a higher smoothing value.

**Why did my video get cropped?** Straightening the picture moves it, which leaves empty edges; the zoom hides them. Choose "Keep the full picture" to see them.

**Does it keep the sound?** Yes, unchanged.

**Frame rate and length?** Analysis and result use up to 30 frames per second (a 60 fps clip becomes 30 fps). Clips under 3 minutes work best.

**Does it fix rolling-shutter wobble (jelly)?** No, only whole-frame shift, tilt and zoom.
