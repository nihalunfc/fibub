---
name: Prompter recorder
num: 4631
shelf: everyday
code: T2331
section: short-video
title: "Teleprompter recorder: record to camera while your script scrolls above the lens"
summary: "Record yourself with your script scrolling over the top of the camera preview, close to the lens, so your eyes stay on the camera. The script is not in the recording. Speed control and countdown included."
status: live
ads: false
order: 4631
icon: book
works: offline
updated: 2026-12-19
related: [teleprompter, webcam-recorder, video-trimmer, video-compressor]
sources:
  - "Recording uses the browser's own camera and MediaRecorder features (W3C Media Capture and Streams, MediaStream Recording). Typical English speaking rates about 120 to 180 words a minute; 150 is used as the default. Code is fibub's own."
flow:
  - { icon: pencil, label: "Script" }
  - { icon: camera, label: "Camera on" }
  - { icon: play, label: "Record" }
---

## What it does

Reading a script off a separate screen makes your eyes drift away from the camera. This tool puts the scrolling script in a dark band along the top of the camera preview, right next to the lens, so you can read it while still looking at the viewer. The script is only on the page, not in the recording: the saved video shows just you.

It is the [[webcam-recorder]] with a teleprompter added. If you only need to read from a script without recording, use the [[teleprompter]]; to tidy the take afterwards, use [[video-trimmer]].

## How to use it

1. Type or paste your script in the box. Set the speed and text size.
2. Press **Turn on camera and microphone** and allow access.
3. Choose a countdown (3 seconds is the default), then press **Record**. The script starts moving when the countdown ends.
4. Tap the script to pause or restart it; press **Stop** to finish.
5. Watch the result, download it, or record again.

## What each option does

- **Speed**: words a minute. 150 is a relaxed pace; 170 to 180 for fast short videos. The scroll speed is worked out from this, the text size and the width of the preview.
- **Text size**: bigger is easier to read from arm's length; smaller keeps more lines in view.
- **Countdown**: the same countdown also gives you a few seconds to find your first words.
- **Mirror, grid, quality, camera and microphone**: same as the webcam recorder.

## Worked example

A 150-word script at 150 words a minute takes 60 seconds. Paste it, leave Speed at 150, record, and the last word reaches the reading line close to the 60-second mark. If you finish early, raise the speed by 10 or 20.

## FAQs

**Is the script in my video?** No. It is a layer on the page; only the camera picture and your microphone are recorded.

**Why does the script scroll at a different pace from my reading?** Scrolling is steady. Say a paragraph aloud against the timer in the [[script-timer]] and set Speed to your own words a minute.

**Is anything uploaded or saved?** No. The script and the recording stay on this device.
