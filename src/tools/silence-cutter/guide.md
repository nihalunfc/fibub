---
name: Silence cutter
num: 4602
shelf: everyday
code: T2302
section: short-video
title: "Remove silence from video automatically (jump cuts) in your browser"
seoTitle: "Remove silence from video, jump cut tool, free"
summary: "Finds the pauses in a talking video by loudness, shows them on a waveform, lets you untick any cut, and joins the rest with small sound crossfades. Reports the time saved. Nothing is uploaded."
status: live
ads: false
order: 4602
icon: scissors
works: offline
updated: 2026-12-19
related: [video-trimmer, audio-repair, text-on-video, speed-ramp]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing, effects and sound handling are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: wave, label: "See pauses" }
  - { icon: check, label: "Untick cuts" }
  - { icon: download, label: "Download" }
---

## What it does

Jump cuts keep a talking video moving: you remove every dead pause and what is left feels quick. Doing that by hand means hunting through the timeline. This tool listens to the sound, marks every pause it finds in red on a waveform, and cuts them all in one go. Each cut is a tickbox, so you can keep a pause that is dramatic or funny.

A pause is judged against how loud you actually speak, not against a fixed number: the tool measures your speech level (the loudness of the loud parts, in 20 millisecond steps) and treats anything a set number of decibels quieter as silence. That way a quiet voice or a noisy room both work. Afterwards the kept parts are joined with a tiny crossfade (about 12 ms) at each cut, so there are no clicks. For uneven recordings, run [[audio-repair]] first; to cut a clip to a start and end, use the [[video-trimmer]], and to speed up or slow down parts, [[speed-ramp]].

## How to use it

1. Press **Open a talking video**. The waveform appears with the pauses in red, and a line tells you how much time is saved.
2. Move the three sliders until the red parts are only the pauses you want gone.
3. Untick any cut in the list (or tap its red part on the waveform) to keep it.
4. Press **Cut the pauses**, check the result and **Download**.

## What each setting does

- **A pause is quieter than the speech by (dB)**: the lower it is, the more you cut. 28 dB suits most rooms; use less if breathing and room noise count as speech.
- **Shortest pause to cut**: pauses shorter than this stay. 0.4 s keeps natural gaps between words.
- **Keep this much pause on each side**: leaves breathing room so word endings are not clipped. 0.12 s is a good start.

## Worked example

A 6-second test clip has speech from 0 to 1 s, 2 to 2.5 s, 3 to 4 s and 5 to 5.5 s. With the defaults the tool finds 4 pauses and cuts about 2.1 seconds, so 6.0 s becomes about 3.9 s, a saving of 35%. Raising the shortest pause to 0.6 s leaves only the two 1 second pauses to cut. Unticking the first cut puts its 0.76 s back.

## FAQs

**Why are some pauses not found?** They may be shorter than the shortest pause, or too noisy. Lower the dB gap or the minimum length.

**Is the picture kept in step with the sound?** Yes. The same cut list is used for both.

**What if the video has no sound?** There is nothing to measure, so the tool says so. Use the trimmer instead.

**Is my video uploaded?** No. It stays on your device.
