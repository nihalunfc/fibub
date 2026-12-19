---
name: Reverse video
num: 4611
shelf: everyday
code: T2311
section: short-video
title: "Reverse video: play a video backwards or make a boomerang"
seoTitle: "Reverse a video or make a boomerang online, free"
summary: "Play a video backwards, or forwards then backwards like a boomerang, with the sound reversed too or removed. Choose the part to use. Nothing is uploaded."
status: live
ads: false
order: 4611
icon: convert
works: offline
updated: 2026-12-19
related: [video-speed, video-to-gif, video-trimmer]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: convert, label: "Pick mode" }
  - { icon: download, label: "Download" }
---

## What it does

Reversed clips are a classic short-video trick: water jumping back into a glass, a jump landing back on the board, or a "rewind" moment in a tutorial. A boomerang plays a moment forwards and then backwards, which makes a few seconds feel like a loop. This tool makes either from your own video. It reads the video in short chunks and turns each chunk around, so even long clips stay quick, and it all happens in your browser on this device.

Pick just the moment you want with **Use from** and **Use to**, or trim it first with the [[video-trimmer]]. To make the reversed part slow motion, run the result through [[video-speed]]; to share it as an animation, turn it into a GIF with [[video-to-gif]].

## How to use it

1. Press **Open a video**.
2. Choose **Backwards only**, **Boomerang** (forwards, then backwards) or **Backwards, then forwards**.
3. Choose whether the sound plays backwards too or is left out.
4. Optionally set **Use from** and **Use to** to use only part of the clip.
5. Press **Make the video**, check it, then **Download**.

## What each setting does

- **Make**: backwards only keeps the length; the two boomerang styles are twice as long because the clip plays twice.
- **Sound**: reversed sound sounds like speech played backwards, which can be fun; "No sound" suits music you will add later.
- **Use from / to**: the part of the video to use, in seconds. Empty "to" means the end.

## Worked example

A 2-second clip reversed is still 2 seconds long, and its first frame is the original's last frame. As a boomerang it becomes 4 seconds: 2 seconds forwards, then the same 2 seconds backwards. With "Use from" 5 and "Use to" 8 on a longer video, only those 3 seconds are used, so a boomerang is 6 seconds. The test for this tool checks both lengths and compares frames to make sure the order really is reversed.

## FAQs

**Why does reversing take a little longer than playing?** Videos are stored to be played forwards. The tool decodes each half-second forwards, then hands the frames out in reverse.

**Is the picture quality kept?** The picture is encoded again at high quality and the size stays the same (up to 1920 pixels on the long side).

**Can I loop it many times?** Use the [[video-loop-maker]] on the boomerang to repeat it.

**Is anything uploaded?** No. It runs fully in your browser.
