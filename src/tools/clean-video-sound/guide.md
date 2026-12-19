---
name: Clean sound
num: 4627
shelf: everyday
code: T2327
section: short-video
title: "Clean sound: remove hiss and hum from a video and set its loudness in one step"
summary: "One button for a video's own sound: removes hiss and mains hum, shapes the voice, evens out the volume and sets it to -14 LUFS. The picture is copied without re-encoding. Listen before and after."
status: live
ads: false
order: 4627
icon: mic
works: offline
updated: 2026-12-19
related: [audio-repair, loudness-normaliser, extract-audio, add-audio-to-video]
sources:
  - "Noise reduction by spectral subtraction (S. F. Boll, IEEE Trans. ASSP 27(2), 1979); hum notches (R. Bristow-Johnson, Audio EQ Cookbook); loudness measured with ITU-R BS.1770 / EBU R 128 and set with a true-peak limiter. -14 LUFS is the level commonly quoted for streaming and social video; platforms change how they treat loudness, so check each one. Reading and writing video uses mediabunny (MPL-2.0). Code is fibub's own."
flow:
  - { icon: file, label: "Open" }
  - { icon: mic, label: "Clean" }
  - { icon: download, label: "Save" }
---

## What it does

Phone videos often have a hiss from the microphone, a hum from a fridge or lights, and a voice that is too quiet or jumps between loud and soft. This tool fixes the sound of the video in one step: it learns the background noise from the quietest half second and takes it away, removes 50 or 60 Hz mains hum if it finds any, shapes the voice (less rumble and mud, more clarity), turns the harsh S sounds down, evens out the volume with a gentle compressor and sets the loudness to the level social apps like.

The picture is copied without being re-encoded, so it keeps its quality; only the sound changes. For a full tour of what each step does, see [[audio-repair]]; to just set loudness see [[loudness-normaliser]]; to work on the sound alone, [[extract-audio]].

## How to use it

1. Open a video that has a voice in it. Keep a moment of silence at the start if you can: noise reduction learns from it.
2. Leave the settings as they are, or change them (below).
3. Press **Clean the sound**. A progress bar and plain labels show each step.
4. Listen to the original and the cleaned sound, then press **Save the video with clean sound**.

## What each setting does

- **Background noise**: how much hiss, fan or room noise to take away. Strong can sound watery on quiet voices; Normal is a safe start.
- **Harsh S sounds**: turns down sharp "sss" sounds that make speech tiring.
- **Loudness**: -14 LUFS suits TikTok, Reels and Shorts; -16 matches podcasts; -18 is quieter.
- **Remove mains hum**: finds a 50 or 60 Hz buzz and removes it and its harmonics.
- **Voice EQ** and **Gentle compression**: clearer, steadier speech.

## Worked example

A video measured at -22 LUFS needs +8 dB to reach -14 LUFS. The tool raises the level with a limiter so the loudest peaks stay under -1 dB and nothing clips, then reports "Loudness went from -22.0 to -14.0 LUFS".

## FAQs

**Does it change the picture?** No. The video packets are copied as they are.

**Why does the saved file use WebM or MP4?** MP4 with AAC sound where your browser can make it, otherwise WebM with Opus.

**Is my video uploaded?** No. Everything runs on this device.

**Can it remove background chatter or traffic?** It removes steady noise (hiss, hum, fans). Changing sounds like chatter need a different kind of tool.
