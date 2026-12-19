---
name: Subtitle fixer
num: 3536
shelf: everyday
code: T1436
section: video-audio
title: "Subtitle fixer: shift, stretch and convert SRT and VTT files"
summary: "Fix subtitles that are late, early or drifting. Shift every time, stretch between two sync points, convert SRT and WebVTT, and check reading speed, line length and overlaps."
status: live
ads: false
order: 3536
icon: sliders
works: offline
updated: 2026-12-07
related: [video-trimmer, video-converter, screen-recorder, text-on-video, caption-styler, lyric-video-maker]
sources:
  - "SRT and WebVTT formats: W3C WebVTT specification (w3.org/TR/webvtt1) and the common SubRip text layout (checked 2026-12-07)."
  - "Reading speed and line length limits (17 characters a second for adults, 42 characters a line): Netflix Timed Text Style Guide (partnerhelp.netflixstudios.com, checked 2026-12-07). Check the official source of the service you deliver to."
flow:
  - { icon: file, label: "Open" }
  - { icon: sliders, label: "Fix" }
  - { icon: check, label: "Check" }
  - { icon: download, label: "Download" }
---

## What it does

Subtitle files go wrong in a few common ways. They show up two seconds late, they start fine and slowly drift out of step with the video, or they are in the wrong format for your player. This subtitle fixer opens a .srt or WebVTT (.vtt) file, or pasted text, and fixes the timing right on the page.

You can shift every line by a number of milliseconds, stretch the whole file between two sync points to cure drift, sort and renumber the lines, and save as SRT or WebVTT. A check list shows lines that read too fast, lines that are too long, cues that flash by and cues that overlap. If you also need to cut or re-encode the video, try [[video-trimmer]] and [[video-converter]].

## How to use it

1. Open your subtitle file, or paste its text into the box.
2. If everything is late or early by the same amount, type the shift in milliseconds. Positive shows lines later, negative earlier.
3. If the subtitles start right but are off by the end, fill in the two sync points: the time a line has in the file and the time it should have in the video, for one line near the start and one near the end.
4. Choose the output format, and decide whether to sort and renumber.
5. Read the checks, then download the fixed file or copy the text.

## What each setting does

- **Shift (ms)**: adds or takes away the same time from every line. 1000 ms is one second. Times never go below zero.
- **Sync points**: the first pair fixes where the start of the film lines up, the second pair fixes the end. Lines in between are scaled evenly, which cures drift caused by a different frame rate.
- **Save as**: keep the input format, or convert to SRT (comma before the milliseconds) or WebVTT (a dot, and a WEBVTT header).
- **Sort and renumber**: puts lines in time order and counts them 1, 2, 3.

## Worked example

A line shows from 00:00:01,000 to 00:00:03,000 and the next from 00:00:02,500 to 00:00:04,000. Shift by 2500 ms and the first line becomes 00:00:03,500 to 00:00:05,500. Choose WebVTT and it is written as 00:00:03.500 --> 00:00:05.500 under a WEBVTT header. For drift, say the file's line at 1 second is right but the line at 1 hour (3,600,000 ms) should be at 3,603,600 ms. A line at 30 minutes then moves by 1.8 seconds, because everything is scaled by 1.001.

## FAQs

**Why do my subtitles drift?** The subtitles were made for a video with a different frame rate, for example 23.976 against 25 frames a second. A single shift cannot fix that, but two sync points can.

**Is my file uploaded?** No. It is read and changed in your browser and never sent anywhere.

**What do the reading speed warnings mean?** Over 17 characters a second is hard for many viewers, over 20 is too fast for most. Lengthen the cue, shorten the text or split it.

**Can it open a file with strange characters?** It reads UTF-8 text, which most modern files use. Older files in other encodings may show odd letters; re-save them as UTF-8 first.

**Does it keep styling?** Simple tags such as italics are kept as text. WebVTT notes, styles and positioning settings are dropped.
