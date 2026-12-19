---
name: Slideshow maker
num: 4620
shelf: everyday
code: T2320
section: short-video
title: "Slideshow maker: turn photos and music into an MP4 video"
seoTitle: "Free photo slideshow maker with music, no watermark"
summary: "Turn photos and a song into a video with slow zoom (Ken Burns), transitions and captions, in 9:16, 16:9, 1:1 or 4:5. It can fit the show to the length of the music. Runs in your browser; nothing is uploaded."
status: live
ads: false
order: 4620
icon: image
works: offline
updated: 2026-12-19
related: [video-editor, images-to-gif, add-audio-to-video, video-joiner, beat-sync-video]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Motion, transitions and captions are fibub's own."
  - "Shapes are the common short-video shapes (9:16 for Reels, Shorts and TikTok, 1:1 and 4:5 for the Instagram feed, 16:9 for YouTube). Apps change their recommended sizes: check the official help page of the app you post to. Not checked against any app's page."
flow:
  - { icon: image, label: "Add photos" }
  - { icon: wave, label: "Music" }
  - { icon: sliders, label: "Style" }
  - { icon: download, label: "Download" }
---

## What it does

A slideshow is the quickest way to turn a set of photos into a video for Reels, Shorts, TikTok or a family keepsake. Add your photos, put them in order, optionally add a caption to each, and the page makes a video where every photo moves slowly (a gentle zoom and drift, often called the Ken Burns effect) and changes to the next with a cross-fade, a slide or a zoom. Add a song and tick **Make the slideshow as long as the music** and the time on each photo is worked out for you so the pictures and the song end together.

The result is an MP4 (or WebM if your browser cannot make MP4) with no watermark, made on your own device: your photos and music are never uploaded. For clips as well as photos, or to add text on a timeline, use the [[video-editor]]; to cut clips to the beat of a song use [[beat-sync-video]]; and for a short looping picture use [[images-to-gif]].

## How to use it

1. Press **Add photos** and choose as many as you like. Each gets a row.
2. Type a caption if you want one, set the seconds, and use the arrows to reorder.
3. Optionally press **Add music**. If you want the show to match the song's length, tick the box.
4. Pick the shape, transition and caption look. Press **Play** to preview.
5. Press **Make the video** and download it.

## What each setting does

- **Photos of another shape**: fill the screen (edges cut), show the whole photo with bars, or show it whole over a blurred copy of itself (usually the nicest for portrait or landscape photos in a different shape).
- **Transition and length**: how one photo hands over to the next. The next photo starts while the last one ends, so the total is shorter than the sum of the times.
- **Slow zoom and drift**: the photo moves 18% in or out over its time, in a different direction for each photo.
- **Time for every photo**: sets all photos at once; you can still change any row.
- **Caption look and animation**: the same ready-made looks as the video editor.

## Worked example

Five photos at 3 s each with a 0.6 s transition last 5 × 3 − 4 × 0.6 = 12.6 s. With a 20 s song and **fit to the music**, each photo gets (20 + 4 × 0.6) ÷ 5 = 4.48 s so the show lasts exactly 20 s.

## FAQs

**Is anything uploaded?** No, everything happens on your device.

**Does it add a watermark?** No.

**Why are my large photos shrunk?** Photos over 2400 pixels on the long side are reduced to save memory; this is more than a 1080 video can show.

**What if my music is shorter than the show?** The sound simply ends; the video goes on. Tick the fit option to avoid that.

**Can I use my own order?** Yes: ▲ and ▼ on each row.
