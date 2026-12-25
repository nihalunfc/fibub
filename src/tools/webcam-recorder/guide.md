---
name: Webcam recorder
num: 4630
shelf: everyday
code: T2330
section: short-video
title: "Webcam recorder: record yourself from your camera and microphone, free and in the browser"
summary: "Record from your camera and microphone with a countdown, rule-of-thirds grid, mirror, mic level meter and a choice of 720p, 1080p or 4K. Saves MP4 where your browser can, else WebM. Nothing is uploaded."
status: live
ads: false
order: 4630
icon: camera
works: offline
updated: 2026-12-19
related: [screen-recorder, voice-recorder, video-trimmer, video-compressor]
sources:
  - "Recording uses the browser's own camera and MediaRecorder features (W3C Media Capture and Streams, MediaStream Recording). Code is fibub's own."
flow:
  - { icon: camera, label: "Camera on" }
  - { icon: target, label: "Frame it" }
  - { icon: play, label: "Record" }
---

## What it does

Record a talking-head clip, a voiceover to camera or a quick take without installing anything. The page asks your browser for the camera and microphone, shows a live preview with a microphone level meter, counts you in, records, and gives you a file to download. The recording is made and kept by your browser on your device; fibub never sees it.

For a script that scrolls over the picture while you speak, use the Prompter recorder ([[teleprompter-recorder]]). After recording, cut the start and end with [[video-trimmer]] and shrink the file with [[video-compressor]]; to record your screen instead use [[screen-recorder]].

## How to use it

1. Press **Turn on camera and microphone** and allow access when your browser asks.
2. Frame yourself using the preview. Tick the rule-of-thirds grid and put your eyes on the top line.
3. Speak and watch the Mic bar: it should move well into the middle, not hit the end.
4. Choose a countdown, then press **Record**. Press **Stop** when done.
5. Watch the result and download it, or record again.

## What each option does

- **Countdown**: 3, 5 or 10 seconds so you can get ready. Cancel it any time.
- **Quality**: 720p keeps files small, 1080p suits most videos, 4K only if your camera can do it.
- **Camera and microphone**: pick another device if you have several (webcams, headsets).
- **Mirror the preview**: like a selfie camera, so moving left looks natural. The saved video is not flipped unless you tick **Also flip the saved video**.
- **Grid**: thirds lines to help framing; they are not recorded.

## Worked example

At 1080p the recording uses about 8 Mbit/s, which is 1 MB a second, so a 60-second take is about 60 MB. At 720p it is about 4 Mbit/s: 30 MB a minute.

## FAQs

**MP4 or WebM?** The page saves MP4 where your browser can make it (Safari, recent Chrome), otherwise WebM, which plays in Chrome, Firefox and most editors. The result line tells you which.

**Is it uploaded?** No. The recording stays on your device until you save it.

**The camera says it is blocked.** Allow the camera and microphone in your browser's address bar, and close other apps that use the camera.

**Does it work on a phone?** Yes, in a modern phone browser; hold the phone upright for a vertical video.
