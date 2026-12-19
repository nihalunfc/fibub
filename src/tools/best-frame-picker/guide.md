---
name: Best frame
num: 4640
shelf: everyday
code: T2340
section: ai-photo
title: "Best frame: pick the best thumbnail picture from a video"
seoTitle: "Pick the best frame from a video, free thumbnail picker"
summary: "Scores frames of a video for sharpness, light, faces, open eyes and smiles, shows the best ten and saves any one at full size as JPG or PNG. Runs on your device."
status: live
ads: false
order: 4640
icon: camera
works: offline
updated: 2026-12-19
related: [thumbnail-preview, video-trimmer, photo-editor, crop-video]
sources:
  - "Face finder: MediaPipe BlazeFace (short range), and face expressions (eye blink and mouth smile scores): MediaPipe Face Landmarker, both by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE."
  - "Sharpness: the variance of the Laplacian of brightness, a standard focus measure (Pech-Pacheco et al., 'Diatom autofocusing in brightfield microscopy', ICPR 2000). Scoring weights are fibub's own and are shown below."
  - "Nothing is uploaded. Frames are read and saved by your browser's own video decoder and canvas."
flow:
  - { icon: file, label: "Open video" }
  - { icon: search, label: "Scan" }
  - { icon: star, label: "Top 10" }
  - { icon: download, label: "Save" }
---

## What it does

A good thumbnail is a sharp, bright frame with a clear face, open eyes and a real expression, and finding it by scrubbing through a long video is slow. This tool looks at a frame every half second (or as often as you choose), gives each one a score out of 100, and shows the best ten. Each card says why it scored well, such as "very sharp, face fills 12%, eyes open, smiling, well lit", so you can choose between the top picks instead of trusting a number.

Frames are scored for **sharpness** (a blurred frame has few hard edges), **light** (not too dark or blown out, with real contrast), the **size of the biggest face**, **open eyes** and a **smile**. The last three come from small open AI models that run on your own device. Nothing is uploaded, and the frame you save is the full size of the video with no watermark. Afterwards, check how it looks small with [[thumbnail-preview]], shorten the video first with [[video-trimmer]], or crop the picture with [[photo-editor]].

## How to use it

1. Press **Download the AI models** (only the first time; about 4 MB plus the shared 14 MB runtime).
2. Open a video and choose **Check a frame every** 0.25, 0.5 or 1 second. Shorter is more thorough and slower.
3. Leave **Look for** on Automatic, or choose a good face or just sharp and well lit (for videos with no people).
4. Press **Find the best frames**. A one-minute video at 0.5 s has 120 frames and takes about a minute.
5. Press **Save JPG** or **Save PNG** under the frame you like.

## What each setting does

- **Check a frame every**: how many frames are scored. Very long videos are limited to 600 frames, so the gap grows by itself.
- **Look for, Automatic**: counts faces when the video has any, and only sharpness and light when it has none.
- **Look for, A good face**: always rewards a big face, open eyes and a smile.
- **Look for, Just sharp and well lit**: ignores faces. Use it for products, food and scenery.
- **Save JPG or PNG**: JPG is smaller (quality 95); PNG is lossless and is better if you will edit it further.

## Worked example

A frame with sharpness at the top of the video (1.0), a face that fills 12% of the picture (full marks, since 6% to 30% is best), eyes open at 0.95, a smile at 0.7, and good light. With faces in the video the score is sharpness × 35 + face × 20 + eyes × 15 + smile × 10 + light × 20 = 35 + 20 + 14.25 + 7 + 20 = 96.25, shown as 96. The same frame with the eyes half-closed (0.1) loses 12.75 points, and a blurred copy (sharpness 0.2) loses 28. With no faces anywhere in the video, the score is only sharpness × 60 + light × 40.

## FAQs

**Is my video uploaded?** No. The two small AI models are files fibub serves to your browser once; they run on your device and the video never leaves it.

**Why are the top frames at least 1 second apart?** So you get ten different moments instead of ten neighbours of the same one.

**Can I trust the score?** It is a guide. Sharpness can favour busy backgrounds, and a smile score cannot know what you want to say. Look at the picks yourself and use the reasons under each.

**Can it open any video?** It opens what your browser can play: MP4 (H.264), MOV from many phones, and WebM. Try Chrome or Edge if yours will not open.
