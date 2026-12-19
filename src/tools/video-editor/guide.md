---
name: Video editor
num: 4606
shelf: everyday
code: T2306
section: short-video
title: "Video editor: join, trim, add text and music, export MP4 (free, no watermark)"
seoTitle: "Free online video editor, no watermark"
summary: "Put videos and photos on one timeline, trim, split, change speed and volume, add text and music, then export a 9:16, 16:9, 1:1 or 4:5 MP4. Runs in your browser; nothing is uploaded and nothing is stamped on your video."
status: live
ads: false
order: 4606
icon: scissors
works: offline
updated: 2026-12-19
related: [video-joiner, video-trimmer, text-on-video, add-audio-to-video, slideshow-maker, beat-sync-video]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Timeline, fades, text looks and mixing are fibub's own."
  - "Shapes are the common short-video shapes: 9:16 (TikTok, Instagram Reels, YouTube Shorts), 1:1 and 4:5 (Instagram feed), 16:9 (YouTube). Apps change their limits and recommended sizes: check the official help page of the app you post to. Not checked against any app's page; the sizes here are only the shapes."
flow:
  - { icon: file, label: "Add clips" }
  - { icon: scissors, label: "Trim, text" }
  - { icon: wave, label: "Music" }
  - { icon: download, label: "Export" }
---

## What it does

This is a small editor for short videos that fits on a phone. You add several videos and photos, and they sit in one row (the timeline) in the order you picked them. Tap a clip to trim where it starts and ends, change its speed between 0.5× and 2×, turn its own sound up or down, split it where the playhead is, copy it or delete it. Drag the grip under a clip, or use the Earlier and Later buttons, to change the order. Add text with a ready-made look (bold white with a black outline, yellow pop, a box behind, and more) and an animation (pop, typewriter, slide, karaoke), and set when each text shows. Add one music track with its own volume and fades.

When you are happy, pick the shape (9:16 for Reels, Shorts and TikTok, 16:9 for YouTube, 1:1 or 4:5 for the Instagram feed), how clips of another shape should fit, and press **Make the video**. You get an MP4 (or WebM if your browser cannot make MP4), with no watermark. Your files never leave your device, and the project is only kept in memory while the page is open. For one job at a time there are simpler tools such as the [[video-joiner]] and [[video-trimmer]], and for pictures with music the [[slideshow-maker]].

## How to use it

1. Press **Add videos or photos** and pick several at once. Each one becomes a tile. Photos stay 3 seconds by default.
2. Press **Play** to watch it, or slide the playhead. The preview is drawn with the same code as the final video, so what you see is what you get.
3. Tap a tile. Move the **Starts at** and **Ends at** sliders to trim. Move the playhead and press **Split at playhead** to cut one clip into two, then delete the part you do not want.
4. Under **Text**, press **Add text at the playhead**, type your words, and choose the look, animation, place and size.
5. Under **Music**, add a song, set its volume and a fade out so it does not stop suddenly.
6. Under **Export**, choose the shape and fit, then **Make the video**. You can **Cancel** at any time. Download the result.

## What each setting does

- **Starts at / Ends at**: the part of the original video that is kept.
- **Speed**: 0.5× is slow motion, 2× is double speed. The sound follows the speed and keeps its pitch.
- **Volume of this clip**: 0% mutes it, 100% is as recorded, up to 200%. If the mix would clip, the whole sound is turned down a little and the page tells you.
- **Fill the screen**: a clip of another shape is cropped to fill the picture. **Show all of it** keeps the whole picture with black bars, or with a blurred copy of itself behind.
- **Fade through black between clips**: each clip fades in and out over this many seconds. Use 0 for hard cuts.
- **Size**: 1080 is the full size. 720 is smaller and makes the video faster.
- **Save project file**: a small text file of your edits (order, trims, text). It has no video in it. Open it later and add the same files again.

## Worked example

You have a 6 s clip of a dish being plated, a 4 s clip of the first bite and one photo. Keep the first clip from 1 s to 5 s at 2× speed: that is 4 s of video lasting 2 s. The bite clip stays 4 s, the photo shows for 3 s, so the timeline is 2 + 4 + 3 = 9 s. Add a text "Ready in 10 minutes" from 0.5 s to 3 s, a music track at 60% with a 1.5 s fade out, choose 9:16 and press **Make the video**. The result is a 9 s, 1080 × 1920 video.

## FAQs

**Is anything uploaded?** No. Your browser reads the files, draws every frame on this device and encodes the video itself. The page also works offline once it has loaded.

**Does it add a watermark?** No. There is no fibub mark on your video.

**Why is my phone slow or does it stop?** Long or 4K clips need a lot of memory. Try the smaller size (720), shorter clips, or fewer clips at once.

**Which formats can I add?** Whatever your browser can play: MP4, MOV and WebM videos, JPG, PNG and WebP photos, and MP3, WAV, M4A or OGG music.

**Can I come back tomorrow?** The project lives only in this page. Press **Save project file** and later **Open project file**, then add the same video files again; the edits come back.

**Why is the sound missing on some browsers?** A few browsers cannot encode AAC; then the file is a WebM with Opus sound, which plays in most apps but is not accepted everywhere. Use Chrome, Edge or Safari for MP4.
