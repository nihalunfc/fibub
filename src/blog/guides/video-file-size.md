---
title: "Why a video is as big as it is: bitrate, length and how to fit an upload limit"
seoTitle: "Why Videos Are So Big: Bitrate, Length and Size Limits"
summary: "How bitrate and length decide a video's size, why audio and the container add a little, and how to pick a bitrate that fits an email or upload limit."
tools: [video-file-size, download-time, video-compressor, aspect-ratio-calculator]
updated: 2026-12-08
sources:
  - "Size = (video kbps + audio kbps) x seconds / 8, plus container overhead. Standard arithmetic; 1 MB = 1,000,000 bytes. The 2 percent overhead is a rough, editable default."
  - "Upload limits (email about 25 MB, WhatsApp video about 16 MB, Discord free about 10 MB) were not re-opened on 2026-12-08 and change often: check the official source of the service. Bitrates for 480p to 4K are typical example figures, not a standard."
---

A 10 minute phone video can be 100 MB or 1 GB, and nothing about the scene changed. The difference is the bitrate, how many bits the encoder spends on each second. This guide explains how size, bitrate and length fit together, for anyone who has hit an upload limit or run out of phone storage. Once you know the size, [[download-time]] tells you how long it takes to send; the [[video-compressor]] can shrink the file; and the [[aspect-ratio-calculator]] helps you choose the picture size.

## What it is

A video file is a stream of data plus a wrapper. The size comes almost entirely from one multiplication:

size in bytes = (video bitrate + audio bitrate) x seconds / 8

Bitrate is in bits per second (usually kilobits, kbps, or megabits, Mbps); dividing by 8 turns bits into bytes. The **container** (MP4, MKV, MOV) adds a little for indexes and headers, about 1 to 3 percent, which the calculator lets you set.

The same formula runs in reverse. Given a limit, **video bitrate = limit x 8 / seconds - audio bitrate** (after removing overhead). And the **length that fits** is the limit x 8 divided by the total bitrate.

Three practical facts follow. Size grows in a straight line with length: twice as long, twice as big. It grows in a straight line with bitrate. And a higher resolution does not set the size by itself; it only needs a higher bitrate to look good.

Variable bitrate files spend more on busy scenes and less on still ones, so the bitrate you choose is an average and the real file lands within 5 to 10 percent of the estimate.

## How to use it

1. Choose a tab: file size, bitrate for a limit, or how long fits.
2. Type the video bitrate or choose a typical value, the audio bitrate and the length.
3. Enter the limit in MB or GB, or pick a common one and change it if the service has moved.
4. Read the answer, and aim a little under a bitrate result, because real files drift.

## A worked example

A 10 minute screen recording at 8 Mbps video and 128 kbps audio is (8,000 + 128) kbps x 600 s / 8 = 609.6 MB. With 2 percent overhead it is about 621.8 MB, which is 593 MiB.

Now you want to email a 2 minute clip within 25 MB. After removing 2 percent overhead the file can hold 25,000,000 / 1.02 x 8 / 120 s = 1,634 kbps in all. Audio takes 128, leaving about 1,506 kbps, or 1.5 Mbps, for the picture. That is a thin stream, enough for a small 480p or 720p clip but not a detailed 4K one.

Or the other way: at 2 Mbps video and 128 kbps audio, 25 MB lasts about 92 seconds.

## Checked with the tools

Every number above comes from the calculator's own code (`src/lib/everyday/video-file-size.ts`) run in Node: `sizeBytes()` gave 609.6 MB and 621.8 MB, `videoKbpsFor()` gave 1,506 kbps and `secondsFor()` gave 92 s. The chart asks `videoKbpsFor()` for the highest video bitrate that fits 25 MB and 100 MB for clips from 10 seconds to 10 minutes, with 128 kbps audio and 2 percent overhead.

<!-- fig:limit -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="For a 2 minute clip the video bitrate must be at most 1.51 Mbps to fit 25 MB and 6.41 Mbps to fit 100 MB, with 128 kbps audio and 2 % overhead. At 10 minutes the figures fall to 0.2 and 1.18 Mbps." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Highest video bitrate that fits, by clip length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Highest video bitrate that fits, by clip length</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Clip length (seconds)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Video bitrate (Mbps)</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="172.2" text-anchor="end" style="fill:var(--muted)">a typical 1080p bitrate, 8 Mbps</text><path d="M66.1 55.5L74.3 159.4L82.4 194.1L94.6 217.2L106.8 228.7L131.2 240.3L155.6 246L204.4 251.8L253.2 254.7L302 256.4L399.6 258.4L546 259.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M66.1 -568L74.3 -152.4L82.4 -13.8L94.6 78.6L106.8 124.8L131.2 170.9L155.6 194.1L204.4 217.2L253.2 228.7L302 235.6L399.6 243.6L546 249.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">25 MB limit</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="179.2" y="40" style="fill:var(--muted)">100 MB limit</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Highest video bitrate that still fits a 25 MB and a 100 MB limit as the clip gets longer, from videoKbpsFor() with 128 kbps audio and 2 percent overhead. The curve is steep for short clips and flat for long ones: a 10 minute video in 25 MB can only afford about 0.2 Mbps.</figcaption></figure>
<!-- /fig:limit -->

## Where it is used

- **Sending clips.** Checking a video will fit an email or chat limit before exporting.
- **Storage planning.** How many hours of footage fit on a card or a drive.
- **Streaming and servers.** Estimating data use and bandwidth for a lesson or a meeting recording.
- **Editing.** Picking an export bitrate that matches the platform's upload cap.

## Common mistakes

- **Mixing bits and bytes.** Bitrates are in bits; file sizes are in bytes. Divide by 8.
- **Forgetting audio.** At low video bitrates the audio is a real share.
- **Using MiB for a limit.** Services mostly count decimal MB; a few percent matters when you are close.
- **Aiming exactly at the limit.** Leave 5 to 10 percent spare.
- **Keeping the resolution too high.** At a tiny bitrate, a lower resolution often looks better than a high one starved of bits.

## Questions people ask

**Why is my 4K file not four times the size of the 1080p one?** The encoder is free to use whatever bitrate you set. 4K usually uses a higher one, but it is not locked to the pixel count.

**Does a lower frame rate save space?** A little: fewer frames per second need fewer bits, though the saving is smaller than half.

**Does the length or the bitrate matter more?** They matter equally: both multiply.
