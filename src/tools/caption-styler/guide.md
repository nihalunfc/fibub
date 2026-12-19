---
name: Caption styler
num: 4601
shelf: everyday
code: T2301
section: short-video
title: "Burn captions into video: karaoke, bold pop and boxed styles from an SRT"
seoTitle: "Burn subtitles into video, karaoke captions, free"
summary: "Turn an SRT or WebVTT file into styled captions burned into your video: bold pop, karaoke word highlight, boxed, outline or typewriter. Nothing is uploaded and nothing is added to your video."
status: live
ads: false
order: 4601
icon: bold
works: offline
updated: 2026-12-19
related: [subtitle-fixer, text-on-video, video-trimmer, video-transitions]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing, effects and sound handling are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: bold, label: "Add captions" }
  - { icon: sliders, label: "Style them" }
  - { icon: download, label: "Download" }
---

## What it does

Captions that move with the voice keep people watching, and most paid editors lock the nicer styles behind a subscription. This tool takes subtitles you already have (an SRT or WebVTT file, or text you paste) and burns them into the picture in the looks short-video creators use: big white capitals that pop in, a karaoke highlight that lights up each word as it is said, white text on a dark box, a plain thick outline, a typewriter, or one word at a time. Your browser does all the work, so the video never leaves your device and there is no watermark.

Long subtitle lines do not suit a phone screen, so each caption is cut into short lines of up to a number of words you choose, and the cue's time is shared evenly between its words. That even timing is what drives the karaoke highlight. If you need captions to start with, make the file in a subtitle editor or fix its timing first with [[subtitle-fixer]]; to add a hook or a name as well, use [[text-on-video]], and to shorten the clip, the [[video-trimmer]].

## How to use it

1. Press **Open a video**. Three example captions already show, in the karaoke style.
2. Paste your subtitles into the box, or press **Open an SRT or VTT file**. The line under the box says how many captions were found.
3. Pick a **Style**, a **Position**, and how many **Words per line** (3 or 4 reads best on a phone).
4. Drag the time bar or press **Play preview**, then **Burn in the captions** and **Download**.

## What each setting does

- **Style**: bold pop, karaoke word highlight, boxed, outline, typewriter or one word at a time.
- **Position**: top, middle, lower middle (the default, clear of the buttons phone apps draw over the bottom) or bottom.
- **Words per line**: a cue of 5 words with a limit of 4 is shown as 3 words then 2, never 4 then 1.
- **Size, Font and the four colours**: the size is a share of the picture's width, so captions look the same on any video.
- **Move all captions by**: if the file runs early or late, shift everything by a number of seconds.
- **Capital letters**: on by default for the pop look.

## Worked example

A cue "One two three four five six" lasting 1.8 seconds, with 3 words per line, becomes two pieces: "One two three" from 0 s to 0.9 s and "four five six" from 0.9 s to 1.8 s. Inside each piece the words start 0.3 seconds apart, so in karaoke style the highlight moves to a new word every 0.3 s. The checks for this tool use exactly this cue.

## FAQs

**Does it write the captions for me?** No. It styles captions you already have. Automatic captions are a separate tool.

**Why do my captions show nothing at time 0?** Pop, fade and typewriter styles start from nothing; move the time bar a little to see them.

**Are the exact spoken word times used?** No. SRT files only hold one time per cue, so words share it evenly.

**Is my video uploaded?** No. Everything runs in your browser and works offline once the page has loaded.
