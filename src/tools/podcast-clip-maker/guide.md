---
name: Podcast clips
num: 4632
shelf: everyday
code: T2332
section: short-video
title: "Podcast clip maker: turn audio into a video with waveform and captions"
seoTitle: "Podcast audio to video with waveform, free online"
summary: "Make a shareable MP4 from audio and a cover picture, with moving bars or a wave line, title and name, optional captions from an SRT and a progress bar, in 9:16, square or 16:9. Nothing is uploaded."
status: live
ads: false
order: 4632
icon: mic
works: offline
updated: 2026-12-19
related: [audiogram, subtitle-fixer, audio-trimmer, caption-styler]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing, effects and sound handling are fibub's own. Nothing is uploaded."
flow:
  - { icon: mic, label: "Open audio" }
  - { icon: crop, label: "Trim" }
  - { icon: sliders, label: "Style it" }
  - { icon: download, label: "Download" }
---

## What it does

Social apps do not play a bare audio file, so podcasters turn their best 30 seconds into a video. This tool takes your audio (or the sound of a video), an optional cover picture, and makes an MP4 with a cover card that pulses with the loudness, animated bars or a wave line moving to the sound, your title and show name, optional captions and a progress bar. Pick tall 9:16 for Reels, Shorts and TikTok, square for feeds or wide 16:9 for YouTube.

Trim first: set where the clip starts and ends in seconds, and only that part is drawn and kept. Captions come from an SRT or WebVTT file whose times are from the start of the original audio, so trimming does not break them; fix timing with [[subtitle-fixer]]. To cut the audio itself use the [[audio-trimmer]]; for another waveform style, [[audiogram]].

## How to use it

1. Press **Open the audio**. A preview appears at once, with a plain card in place of a cover.
2. Optional: **Add a cover picture**. It fills the card, and a blurred copy can be the background.
3. Type the **title** and **name**, pick the shape and colours, and set **Start** and **End**.
4. Paste captions if you have them, then press **Make the clip** and **Download**.

## What each setting does

- **Moving picture of the sound**: bars, mirrored bars, a wave line or none. Low sounds sit on the left, high on the right.
- **Bar colour and background colour**: the bar colour also colours the progress bar.
- **Progress bar**: shows how far through the clip you are.
- **Caption style and words per line**: the same looks as [[caption-styler]].

## Worked example

A 4 second tone trimmed from 1 s to 3 s makes a 2.0 second clip. In the tall shape the picture is 1080 by 1920 pixels, and at 1 s of a 4 s clip the progress bar is a quarter full. An end time before the start gives the shortest clip of half a second, not an error. The checks use a pure 300 Hz tone and confirm that bars light up for it.

## FAQs

**What is the longest clip?** 10 minutes; drawing every frame takes time, so keep clips short for sharing.

**Can I use a video's sound?** Yes. Open the video file as the audio.

**Does the sound change?** No, it is the same sound, trimmed.

**Is anything uploaded?** No. Everything happens on your device.
