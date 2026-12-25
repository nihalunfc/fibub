---
name: Upload checker
num: 4626
shelf: everyday
code: T2326
section: short-video
title: "Upload checker: will my video be accepted by TikTok, Reels or YouTube Shorts?"
summary: "Open a video and see at once whether its length, size, shape, resolution, frame rate and codec fit TikTok, Instagram Reels, Stories, YouTube Shorts and YouTube. Each problem links to the fibub tool that fixes it."
status: live
ads: false
order: 4626
icon: check
works: offline
updated: 2026-12-19
related: [video-info, video-compressor, crop-video, video-trimmer, video-converter]
sources:
  - "TikTok Help Center (upload video); Instagram Help Center and Meta Business Help Center (Reels and Stories specs); YouTube Help (create Shorts, upload videos). Checked 2026-12-19, but the live official pages could not be opened to confirm each figure, so every limit is editable: check the official source. Reading the file uses mediabunny (MPL-2.0); the checks are fibub's own."
flow:
  - { icon: file, label: "Open" }
  - { icon: check, label: "Check" }
  - { icon: shrink, label: "Fix" }
---

## What it does

Posting a video and finding out it is too long, too big or the wrong shape wastes time. This tool reads your file on this device (the same reader as [[video-info]]) and checks it against the limits of five places: TikTok, Instagram Reels, Instagram Stories, YouTube Shorts and normal YouTube. A row for each check shows what you have, what the app wants and whether it passes, works but could be better, or needs a fix.

When something fails, the row links straight to the fibub tool that fixes it: [[video-trimmer]] for length, [[video-compressor]] for file size, [[crop-video]] for shape and [[video-converter]] for frame rate, codec or file type.

## How to use it

1. Open your video (or drop it on the box). It is read here and never uploaded.
2. Look at the row of apps. A tick means everything passes, an exclamation mark means it works but could be better, a cross means something must change.
3. Tap an app to see its table. Follow the link beside any failed row.
4. If an app changed its rules, open **Edit this app's limits** and type the new numbers.

## What each check means

- **Length**: the longest video the app accepts from a normal upload.
- **File size**: the biggest file accepted. TikTok's limit differs by device and account, so a cautious 500 MB is used.
- **Shape**: the width to height ratio. 9:16 (vertical) is best for Reels, Stories, TikTok and Shorts; other shapes still upload but get bars or crops, so they show as "could be better".
- **Resolution**: the shorter side in pixels; a low-resolution upload looks soft.
- **Frame rate**: higher than the limit is converted or rejected.
- **Video codec and file type**: H.264 in an MP4 works everywhere.

## Worked example

A clip that is 200 seconds long, 1080 × 1920, H.264 and 50 MB passes everything on TikTok but fails the Reels length limit of 180 seconds: it is 20 seconds too long (0:20). The row says "Cut it down by 0:20" and links to the video trimmer.

## FAQs

**Where do the limits come from?** From each app's help pages, checked 2026-12-19. I could not open every official page to confirm each figure, so treat them as a guide and check the official source; every limit can be edited here.

**Does it upload my video?** No. It only reads the file's details in your browser.

**Why does it say the codec failed for a MOV from my phone?** Some phones save H.265 or other formats. The apps usually accept them, but converting to MP4 with H.264 is the safest.
