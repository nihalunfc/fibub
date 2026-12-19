---
name: Video effects
num: 4615
shelf: everyday
code: T2315
section: short-video
title: "Video effects: VHS, glitch, RGB split, film grain and black and white"
seoTitle: "Add VHS, glitch and film effects to video, free"
summary: "Give a video a VHS tape, glitch, RGB split, film grain, noir, retro film, vignette or black and white look, with a strength slider and an optional time range. Nothing is uploaded."
status: live
ads: false
order: 4615
icon: wave
works: offline
updated: 2026-12-19
related: [photo-editor, video-trimmer, video-compressor, zoom-video]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: wave, label: "Pick effect" }
  - { icon: sliders, label: "Strength" }
  - { icon: download, label: "Download" }
---

## What it does

Retro and glitch looks are everywhere on TikTok, Reels and music videos, and most phone editors lock the good ones behind a subscription. This tool adds them to your own video for free: a worn VHS tape with colour bleed, scan lines and a rolling tracking band; digital glitches that tear rows sideways; an RGB split; moving film grain; black and white, noir and soft retro film; and a vignette. Each effect has a strength slider, you can stack a second effect, and you can limit the effect to part of the video, for example a glitch on the beat drop.

For colour grading and LUTs, use [[video-colour-grade]]; to make a wide video tall first, [[vertical-video-maker]]; to shrink the result for sending, the [[video-compressor]].

## How to use it

1. Press **Open a video**. The preview shows the VHS look straight away.
2. Pick an **Effect** and set its **Strength**. Add a **Second effect** if you like.
3. To use it only for a moment, set **Only from** and **Only to** in seconds.
4. Press **Play preview** to see it move, then **Apply the effect** and **Download**.

## What each setting does

- **VHS tape**: colour bleed, slight blur, scan lines, a wobble and a tracking band that rolls down the picture.
- **Glitch**: random bands jump sideways with a colour shift, changing several times a second, with quiet moments between.
- **RGB split**: red and blue pulled apart, like a cheap lens.
- **Film grain**: fine moving noise; **Retro film** adds soft contrast, warmth and a vignette; **Noir** is high-contrast black and white with grain.
- **Strength**: from a hint (0.1) to full (1).
- **Quality**: 720p renders about twice as fast as 1080p.

## Worked example

On a 1080 × 1920 video, RGB split at strength 0.7 moves red 7 pixels right and blue 7 pixels left. Film grain at strength 1 adds noise with an average of zero, so the picture keeps its brightness. The test turns a clip black and white at full strength and checks that a pixel's red, green and blue values become equal.

## FAQs

**Does the effect look the same every time?** Yes. Glitches and grain follow the video's time, so the preview and the final file match.

**Is the sound changed?** No, it is copied unchanged.

**Is my video uploaded?** No. All of it runs in your browser.
