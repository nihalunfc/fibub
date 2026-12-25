---
name: Loop maker
num: 4612
shelf: everyday
code: T2312
section: short-video
title: "Loop video: make a seamless video loop and repeat it"
seoTitle: "Make a seamless video loop online, free"
summary: "Blend the end of a video into its start so it loops with no visible jump, and repeat it as many times as you like. Great for backgrounds, Reels and screens. Nothing is uploaded."
status: live
ads: false
order: 4612
icon: orbit
works: offline
updated: 2026-12-19
related: [video-to-gif, gif-to-mp4, video-trimmer]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: orbit, label: "Blend join" }
  - { icon: download, label: "Download" }
---

## What it does

Short videos replay on their own, so a clip that loops smoothly keeps people watching longer, and a looping background (waves, clouds, a candle, a product turning) needs no visible jump where it starts again. This tool makes the join invisible: the last part of the clip fades into its own start, picture and sound together, so the final frame leads straight back to the first. You can also repeat the loop several times in one file, for platforms or screens that need a longer video.

For a moment that goes forwards then backwards, make a boomerang with [[reverse-video]] first. To cut the clip to the best few seconds, use the [[video-trimmer]]; to share the loop as an animation, use [[video-to-gif]].

## How to use it

1. Press **Open a video**.
2. Set **Blend the join over**: half a second suits most clips; use more for slow scenes.
3. Set **Play it this many times** if you want a longer file.
4. Press **Make the loop**, play it on repeat to check, then **Download**.

## What each setting does

- **Blend the join over**: how long the crossfade is. It is capped at a third of the clip so most of it plays normally.
- **Play it this many times**: copies the finished loop end to end. One is enough for Reels, TikTok and Shorts, which repeat by themselves.
- **Remove the sound**: leaves the loop silent.

## Worked example

A 4-second clip with a 1-second blend becomes a 3-second loop. It plays from 1 s to 4 s of the original, and over its last second the original's first second fades in on top (equal-power for the sound, so the level does not dip). At the very end the picture is the original's 1-second mark, which is exactly where the loop starts again. Played 3 times, the file is 9 seconds long. The test checks a 2-second clip: the loop is 1.5 seconds, 4.5 seconds when repeated 3 times, and the sound is as loud in the second repeat as in the first.

## FAQs

**Why is my loop shorter than my clip?** The blend uses part of the clip twice, so the loop is the clip's length minus the blend.

**Will a moving camera loop?** It loops without a jump, but the blend may show two pictures at once for a moment. Steady shots work best.

**Is anything uploaded?** No. Everything happens in your browser.
