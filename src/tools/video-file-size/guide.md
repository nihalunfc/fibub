---
name: Video file size
num: 4085
shelf: everyday
code: T1785
section: video-audio
title: "Video file size calculator: size from bitrate and length, or bitrate for a limit"
seoTitle: "Video File Size Calculator: Bitrate, Length, Limit"
summary: "Estimate a video's file size from bitrate and length, find the bitrate that fits an upload limit, or see how many minutes fit. Audio and overhead included."
status: live
ads: false
order: 4085
icon: play
works: offline
updated: 2026-12-08
related: [download-time, video-compressor, aspect-ratio-calculator, projector-throw-calculator]
sources:
  - "Size = (video kbps + audio kbps) x seconds / 8, plus container overhead. Standard arithmetic; 1 MB = 1,000,000 bytes. The 2 percent overhead is a rough, editable default."
  - "Starting-point bitrates (480p 1.5, 720p 5, 1080p 8, 4K 35 Mbps) are typical example figures, not a standard; services publish their own recommendations. Upload limits shown (email about 25 MB, WhatsApp video about 16 MB, Discord free about 10 MB) were not re-opened on 2026-12-08 and change often: check the official source of the service."
flow:
  - { icon: sliders, label: "Bitrate" }
  - { icon: clock, label: "Length" }
  - { icon: calculator, label: "Size" }
  - { icon: check, label: "Fits?" }
---

## What it does

A video file is mostly its bitrate multiplied by its length. This calculator does the sum three ways: the file size from the bitrate and length, the highest video bitrate that still fits a size limit, and how many minutes fit in a given size. Audio and container overhead are included, so the answer is closer to what your editor will actually export.

Everything runs in your browser. Once you know the size, [[download-time]] tells you how long it takes to send, and the [[video-compressor]] can shrink a file to reach a limit. The [[aspect-ratio-calculator]] helps you choose the picture size to export.

## How to use it

1. Pick a tab: File size, Bitrate for a size limit, or How long fits.
2. Type the video bitrate (Mbps or kbps) or choose a typical one, the audio bitrate in kbps, and the length in hours, minutes and seconds.
3. For the limit tabs, type the size limit or pick a common one. Edit it if the service has changed.
4. Read the answer and open "Show the working" for the sum. Press Copy result to share it.

## What each setting does

- **Video bitrate**: how much data per second the picture uses. Higher looks better and makes bigger files.
- **Audio bitrate**: 128 kbps is a common stereo choice; 0 means no sound.
- **Container overhead**: the extra bytes for the MP4 or MKV wrapper, indexes and so on. Editable.
- **Size limit**: counts in decimal megabytes or gigabytes.

## Worked example

A 10 minute video at 8 Mbps with 128 kbps audio: (8,000 + 128) kbps x 600 s / 8 = 609.6 MB, and with 2 percent overhead about 621.8 MB. To fit a 2 minute clip in a 25 MB email limit with 128 kbps audio, the video can use about 1,506 kbps, or 1.5 Mbps. At 2 Mbps video, 25 MB holds about 92 seconds.

## FAQs

**Why is my real file a bit different?** Most exports use variable bitrate, so the bitrate you choose is a target. Treat the answer as within about 5 to 10 percent.

**Is it MB or MiB?** Upload limits are usually decimal MB. The page also shows MiB.
