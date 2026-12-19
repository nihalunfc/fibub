---
name: Auto reframe
num: 4604
shelf: everyday
code: T2304
section: short-video
title: "Auto reframe: turn a wide video into a tall one that follows the face"
seoTitle: "Auto reframe video to 9:16, free and private"
summary: "Turn a wide 16:9 video into a tall 9:16, 4:5 or square one that follows the person. Check the camera path, drag keyframes to fix it, and save an MP4 with no watermark."
status: live
ads: false
order: 4604
icon: crop
works: offline
updated: 2026-12-19
related: [vertical-video-maker, video-background-remover, crop-video, video-trimmer]
sources:
  - "Face finder: MediaPipe BlazeFace (short range) and body points: MediaPipe Pose Landmarker (lite), both by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE."
  - "Camera path: a critically damped follow (fibub's own code, src/lib/ai/mask.ts), so the crop glides instead of jumping."
  - "Shapes: 9:16, 4:5 and 1:1 are the usual sizes for Reels, TikTok, Shorts and the Instagram feed. Platforms change their limits, so check the official source of the app you post to."
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: target, label: "Follow" }
  - { icon: curve, label: "Fix path" }
  - { icon: download, label: "Download" }
---

## What it does

Phones watch tall video, but cameras, screen recordings and old uploads are wide. A fixed centre crop cuts off the speaker the moment they step to one side. This tool crops the wide picture to a tall (or square) window and moves the window so the person stays in it. An open AI model finds the biggest face in the video about five times a second; if there is no clear face it uses the body, and when it sees nobody it stays where it last saw someone.

The result is a camera path, drawn as a line on a timeline under the preview. A good path glides like a camera operator would. Where it looks wrong, tap the timeline to pin a **keyframe** and drag it where the crop should be; the crop glides between your keyframes. Everything runs on your own device, and the video is never uploaded. If you would rather keep the whole wide picture and fill the rest with a blur, use [[vertical-video-maker]]; to cut a plain crop use [[crop-video]]; to shorten the clip first use [[video-trimmer]].

## How to use it

1. Press **Download the AI models** (only the first time, about 6 MB plus the 14 MB runtime).
2. Open your video. Pick the **New shape**: 9:16 for Reels, TikTok and Shorts, 4:5 or 1:1 for the Instagram feed.
3. Press **Follow the person**. A minute of video takes about 30 to 60 seconds to look through.
4. Move the preview slider or press **Play preview** and watch the line. Tap the timeline to pin keyframes wherever the crop is wrong; drag a dot to move it; double-tap a dot to remove it.
5. Press **Make the video**, watch it, then **Download**.

## What each setting does

- **New shape**: the shape of the finished video. A wide video can only move left and right; a tall video turned square can only move up and down.
- **Smoothness**: low follows every move closely, high is slow and film-like. Medium suits most talking videos; use low for fast sports.
- **Quality**: 720p is faster to make; 1080p keeps more detail where the source has it. The tool never enlarges beyond the original picture.
- **Remove my keyframes**: goes back to the automatic path.

## Worked example

A 1920 × 1080 interview. For 9:16 the window is 1080 × 0.5625 = 607.5 pixels wide and the full 1080 pixels high, so it can sit anywhere along 1312.5 pixels of travel. If the speaker is at the middle of the picture, the left edge of the window is at (1920 − 607.5) / 2 = 656.25 pixels. If they walk to the far right edge, the window stops at the right edge, 1312.5 pixels, so it never shows black. The result is made at 405 × 720 on 720p, or 608 × 1080 at the source's own size.

## FAQs

**Is my video uploaded to an AI service?** No. The models are small files fibub serves to your browser once. After that the work happens on your device.

**What if two people talk?** It follows the biggest face. Pin keyframes on the timeline to switch to the other person at the right moment, or pick a wider shape such as 4:5.

**Why does the crop look a little behind the person?** Smoothness trades speed for steadiness. Lower it, or pin a keyframe slightly ahead of the move.

**Does it add a watermark?** No. The sound is kept as it was, and nothing is added to the picture.
