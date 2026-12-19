---
name: Speed ramp
num: 4613
shelf: everyday
code: T2313
section: short-video
title: "Speed ramp video editor: slow motion, fast motion and freeze frames"
seoTitle: "Speed ramp video online, slow-mo and freeze frame"
summary: "Change the speed inside one clip with keyframes from 0.25x to 4x and smooth ramps, use presets like slow-mo in the middle or hit the beat, and add freeze frames with text. Sound follows or is muted."
status: live
ads: false
order: 4613
icon: curve
works: offline
updated: 2026-12-19
related: [video-speed, reverse-video, video-trimmer, zoom-video]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing, effects and sound handling are fibub's own. Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: curve, label: "Set speeds" }
  - { icon: play, label: "Preview" }
  - { icon: download, label: "Download" }
---

## What it does

A speed ramp is the effect where a clip runs at normal speed, drops into slow motion for the big moment, then snaps back. Paid editors hide it in their pro plans. Here you draw it: the timeline shows speed against the original clip's time, and you tap to add a speed point and drag it up (faster) or down (slower). Speeds go from 0.25x to 4x, and between points the speed changes along a smooth S-curve, so there is no sudden jump.

You can also freeze a frame for a chosen time and put text over it, and the sound follows the picture. Voices keep their pitch by default (the sound is time-stretched piece by piece), or you can let the pitch change like a record player. For a plain change of speed over a whole clip use [[video-speed]]; to run a clip backwards, [[reverse-video]]; and to cut it first, the [[video-trimmer]].

## How to use it

1. Press **Open a video**. A slow-motion-in-the-middle preset is already applied.
2. Pick another **preset** (fast intro, hit the beat, speed up the end) and press **Use this preset**, or tap the timeline to add points yourself.
3. For a freeze, scrub to the moment and press **Freeze at the preview time**, then type the text if you want any.
4. Press **Play preview**, then **Make the speed ramp** and **Download**.

## What each setting does

- **Speed points**: the speed reached at that second of the original clip. Between points the speed holds, then ramps.
- **Ramp length**: how long each change takes. Longer is smoother.
- **Hit the beat**: give the tempo and the first beat; between beats the clip runs at 3x, and each beat lands in 0.4x slow motion.
- **Sound**: follows with natural voices, follows like a record, or none.

## Worked example

A 6 second clip at a steady 2x lasts 3 seconds. At 0.5x it would last 12 seconds. A 1.5 second freeze adds exactly 1.5 seconds, so 6.0 s becomes 7.5 s. The checks for this tool use those numbers, and also confirm that a 440 Hz tone stays at 440 Hz when sped up 2x in keep-pitch mode and doubles to 880 Hz in record mode.

## FAQs

**Is slow motion smooth?** The tool shows each real frame for longer; it does not invent extra frames, so very slow parts look steppy on fast action.

**Is the sound silent during a freeze?** Yes.

**Why does the speed stop at 4x?** Above that, speech is no longer understandable; the range is 0.25x to 4x.

**Is my video uploaded?** No.
