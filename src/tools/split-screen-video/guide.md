---
name: Split screen
num: 4609
shelf: everyday
code: T2309
section: short-video
title: "Split screen video: two videos side by side or top and bottom"
seoTitle: "Put two videos side by side (split screen), free"
summary: "Put two videos together on one screen, one above the other or side by side, in 9:16, 16:9 or square, with a line between and the sound from one or both. Nothing is uploaded."
status: live
ads: false
order: 4609
icon: table
works: offline
updated: 2026-12-19
related: [video-joiner, crop-video, screen-recorder]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Two videos" }
  - { icon: table, label: "Pick layout" }
  - { icon: sliders, label: "Sound" }
  - { icon: download, label: "Download" }
---

## What it does

Split screens are how creators react to a clip, compare two takes, show a recipe next to the result, or stitch a duet with a friend. This tool puts two videos on one screen: one above the other (best for tall 9:16 Reels and TikToks) or side by side (best for 16:9 YouTube). Each video fills its half, or shows whole with bars, with a line of any colour between them. Choose whose sound to keep, or mix both. It all runs in your browser, so neither video is uploaded.

For a small face-cam in a corner instead, use [[picture-in-picture]]. To play one video after another, use the [[video-joiner]]; to choose which part of each video shows, crop them first with [[crop-video]].

## How to use it

1. Open the **First video** and the **Second video**.
2. Choose the **Layout** and **Shape**.
3. Choose whose **Sound** to keep and whether the result stops with the shorter video.
4. Press **Make the split screen**, check it, then **Download**.

## What each setting does

- **Layout**: one above the other gives each video a 1080 × 960 half of a tall frame; side by side gives each half of a wide frame.
- **Fit each video**: fill its half (edges cut) or show all of it with bars.
- **Sound**: the first, the second, both mixed (each turned down a little so they do not clip), or none.
- **Length**: stop when the shorter one ends, or go on to the longer one with the other's last frame held.
- **Start the second video after**: delays the second one, for a reaction that starts late.
- **Line between**: thickness and colour of the divider.

## Worked example

In a 1080 × 1920 frame with a 6-pixel line, the two halves are each 1080 × 957 pixels. A 2-second first video with the second starting 1 second later, set to "go on to the longer", makes a 3-second video. The test opens two clips, checks the second (green) clip is in the bottom half with a white line between, and checks the 720 × 1280, 3-second result.

## FAQs

**Can the videos be different sizes?** Yes. Each is scaled to its half.

**Can I have three videos?** Not yet. Make two first, then split the result with a third.

**Is anything uploaded?** No. Everything happens on your device.
