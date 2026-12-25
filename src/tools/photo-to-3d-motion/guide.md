---
name: 3D photo motion
num: 4649
shelf: everyday
code: T2349
section: ai-photo
title: "3D photo effect: make a still photo move with depth (parallax video)"
seoTitle: "3D photo motion: turn a photo into a parallax video"
summary: "An AI model on your device works out how far away every part of a photo is, then a virtual camera moves so near things shift more than far ones. Pick a move and shape, preview it live, and save an MP4. Nothing is uploaded."
status: live
ads: false
order: 4649
icon: camera
works: offline
updated: 2026-12-25
related: [zoom-video, portrait-blur, slideshow-maker, vertical-video-maker]
sources:
  - "On-device AI: models run in your browser with Transformers.js by Hugging Face (Apache-2.0) on ONNX Runtime Web by Microsoft (MIT), both served by fibub and credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Depth: Depth Anything V2 Small (Yang et al., 'Depth Anything V2', NeurIPS 2024), Apache-2.0, ONNX build by onnx-community. Only the Small model is used: the larger ones are licensed for non-commercial use only."
  - "Parallax: each output pixel looks back into the photo shifted by the camera move times how near it is (two refinement steps), fibub's own code. Video written with Mediabunny (MPL-2.0) and the browser's WebCodecs."
flow:
  - { icon: file, label: "Open photo" }
  - { icon: eye, label: "AI depth" }
  - { icon: play, label: "Pick move" }
  - { icon: download, label: "Download" }
---

## What it does

The "3D photo" effect turns a flat picture into a short clip where the camera seems to glide around the subject: the person or object in front moves a little more than the background, and your eye reads that as depth. Creators use it to bring still photos, travel shots and product pictures to life in Reels, Shorts and TikTok. Usually it needs a paid app or a phone with a depth camera.

Here an open AI model, Depth Anything V2, looks at your photo and guesses how far away every pixel is. The tool then moves a virtual camera and redraws every frame on your own device, and writes a video file. Nothing is uploaded. To add slow zooms to video clips use [[zoom-video]], to blur the background of a still use [[portrait-blur]], and to join several 3D photos into one clip use the [[slideshow-maker]].

## How to use it

1. Press **Download the AI model** once (about 52 MB including the AI runtime; kept in this browser).
2. Press **Open a photo**. The depth appears in a few seconds and a live preview starts.
3. Choose a **Camera move**, the **Depth strength**, the **Still point**, the **Length** and the **Shape**.
4. Tick **Show the depth map** to see what the AI found: white is near, black is far.
5. Press **Make the video** and download it.

## What each setting does

- **Camera move**: dolly in, swing left to right, circle around (loops cleanly), rise up, or pull back.
- **Depth strength**: how far the nearest things move, as a share of the width. 2 to 4% looks natural; more is dramatic but stretches edges.
- **Still point**: which distance stays still. 50% pivots around the middle; 100% pins the subject and swings the background around it.
- **Length**: 3, 5 or 8 seconds at 30 frames a second.
- **Shape**: keep the photo's shape, or crop the centre to vertical 9:16, square or wide 16:9. Videos are 1080 pixels on the long side.

## Worked example

A portrait photo with circle around, 3% strength and the still point at 50%: on a 1080-pixel-wide vertical video, the nearest point moves up to about 3% of 1080, around 32 pixels, either side of the middle depth, while the far background moves the same amount the other way, and the 5-second clip ends where it began so it loops on Reels.

## FAQs

**Why do edges stretch?** The photo has no pixels for what was hidden behind the subject, so the tool stretches the neighbouring pixels. Use less depth strength or move the still point closer to the subject.

**Is my photo uploaded?** No. The depth model and the video encoder run in your browser.

**Which photos work best?** A clear subject in front of a background that is some way behind it: people, pets, products, landscapes with a foreground.

**Is there sound?** No. Add music afterwards in the [[video-editor]].
