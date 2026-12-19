---
name: Vertical video
num: 4605
shelf: everyday
code: T2305
section: short-video
title: "Vertical video maker: turn a wide video into 9:16 for Reels, Shorts and TikTok"
seoTitle: "Make a video vertical (9:16) with blurred background, free"
summary: "Turn a landscape video into a 9:16 video for Reels, Shorts and TikTok with a blurred copy, a colour or zoom behind it, without cutting anyone off. Nothing is uploaded."
status: live
ads: false
order: 4605
icon: phone
works: offline
updated: 2026-12-19
related: [crop-video, social-image-resizer, video-compressor, auto-reframe]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). The blur, fitting and drawing are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: phone, label: "Pick 9:16" }
  - { icon: sliders, label: "Set fill" }
  - { icon: download, label: "Download" }
---

## What it does

Most phones and cameras record wide 16:9 video, but Reels, YouTube Shorts and TikTok fill the screen with tall 9:16 video. Cropping a wide video to tall throws away two thirds of the picture, so people at the edges disappear. This tool keeps the whole picture: it puts the wide video in the middle of a tall frame and fills the space above and below with a soft, blurred copy of the same video, a plain colour, or a zoom that fills the frame. It runs on your device with your browser's own video encoder, so the video is never uploaded and no watermark is added.

It also works the other way: choose 16:9 to put a tall phone video on a wide YouTube frame. To cut the video shorter first, use the [[video-trimmer]]; to pick exactly what stays instead, use [[crop-video]]; to make the finished file smaller, the [[video-compressor]].

## How to use it

1. Press **Open a video**. The preview shows the result straight away, in the 9:16 shape.
2. Choose the **Shape** and what goes **Behind the video**.
3. Use **Zoom**, **Move up or down** and **Move left or right** to frame it. Press **Play preview** or drag the time bar to check it.
4. Press **Make the video**, watch the result on the page, then **Download** it.

## What each setting does

- **Shape**: 9:16 (1080 × 1920) for Reels, Shorts and TikTok; 4:5 (1080 × 1350) for the Instagram feed; 1:1 square; 16:9 for YouTube.
- **Behind the video**: a blurred copy (the look most creators use), a colour you pick, or no bars at all: the video is zoomed until it fills the frame and the sides are cut.
- **Zoom**: makes the video bigger than "just fits" so it covers more of the tall frame. 100% shows all of it.
- **Move up or down / left or right**: slides the video in the frame, for example to leave room for a title at the top.
- **Blur strength**: how soft the background copy is.
- **Quality**: 1080 wide is the full size the apps show; 720 wide is quicker to make and smaller to send.

The sound is copied across unchanged.

## Worked example

A 1920 × 1080 clip in a 1080 × 1920 frame at 100% zoom is scaled by 1080 ÷ 1920 = 0.5625, so it shows at 1080 × 607.5 pixels. That leaves (1920 − 607.5) ÷ 2 = 656 pixels of blurred background above and below. At 200% zoom the video is 2160 × 1215, so 540 pixels are cut from each side and the bars shrink to 352 pixels. The test for this tool opens a 320 × 240 clip and checks the result is 720 × 1280 and still 2 seconds long.

## FAQs

**Is my video uploaded?** No. The whole job runs in your browser on this device.

**Why is it slower than playing the video?** Every frame is drawn again and encoded. A 60-second 1080p clip usually takes about as long as playing it on a recent phone or laptop; 720 is faster.

**Which browsers work?** Recent Chrome, Edge and Safari, and Firefox 130 or later. Chrome and Edge save MP4; some browsers save WebM, which every app here accepts.

**Will Instagram or TikTok crop my video?** Not when it is 9:16. Keep text away from the bottom fifth and right edge, where the apps put their buttons.
