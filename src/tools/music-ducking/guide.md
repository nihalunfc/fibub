---
name: Music ducking
num: 4608
shelf: everyday
code: T2308
section: short-video
title: "Add background music to a video that lowers itself when you talk"
seoTitle: "Auto duck background music under voice in video, free"
summary: "Add background music to a talking video and it turns itself down whenever someone speaks, then back up in the gaps (auto-ducking). The picture is copied untouched. Nothing is uploaded."
status: live
ads: false
order: 4608
icon: wave
works: offline
updated: 2026-12-19
related: [add-audio-to-video, loudness-normaliser, extract-audio]
sources:
  - "Speech detection by short-term RMS level against the clip's own loudest part, with attack, hold and release ramps: fibub's own code."
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Video+music" }
  - { icon: wave, label: "Set levels" }
  - { icon: download, label: "Download" }
---

## What it does

Music under a voice-over makes a video feel finished, but at a steady level it either drowns the speech or disappears in the gaps. Editors fix this with "ducking": the music dips whenever someone talks and comes back up when they stop. This tool does that automatically. It listens to your video's own sound, finds where people are speaking, and lowers the music just there, with smooth fades. The picture is copied exactly as it is, so it is quick and loses nothing. It all happens on your device.

To set the overall loudness afterwards use the [[loudness-normaliser]]; to replace the sound entirely, [[add-audio-to-video]]; to save a video's sound as a file, [[extract-audio]].

## How to use it

1. Open the **talking video** and the **music**.
2. The preview draws the music level along the bottom: high where it plays full, low under speech.
3. Adjust **Music level** and how far to **turn music down while talking**.
4. Press **Mix the sound**, listen, then **Download**.

## What each setting does

- **Music level**: how loud the music is in the gaps. −12 dB sits nicely under most voices.
- **Turn music down while talking by**: the dip under speech. −14 dB is a common choice; −20 dB or more for quiet voices.
- **How quiet speech still counts**: in dB below the loudest part of the voice. Raise it to catch soft speech; lower it if breaths and room noise trigger the dip.
- **Fade back up over**: how slowly the music returns after speech.
- **Voice level**: raise or lower the original sound.
- **Skip the start of the music** and **Repeat the music**: where the song starts and whether it loops to fill the video. The music fades out over the last 1.5 seconds.

## Worked example

With music at 0 dB and a −14 dB dip, a 1-second sentence pulls the music down to 10^(−14/20) = 0.2 of its level within 0.15 seconds, holds it there while the person talks and for 0.3 seconds after, then lifts it back to full over the fade-back time. fibub's tests check these exact levels on a test signal, and check in the page that a deeper dip makes the speech part quieter.

## FAQs

**Can I use any song?** Use music you have the right to use, such as your own or royalty-free tracks.

**My video has no sound.** Then the music plays at its normal level throughout.

**Is anything uploaded?** No. Both files stay on your device.
