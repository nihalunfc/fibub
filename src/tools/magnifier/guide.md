---
name: Magnifier
num: 3703
shelf: everyday
code: T1573
section: screen-sensors
title: "Magnifier: magnifying glass using your phone camera"
summary: "Use your phone camera as a magnifying glass. Zoom in, turn on the light, freeze the picture to read small print, switch to high contrast, invert or grayscale, and save the frozen picture. Nothing is recorded."
status: live
ads: false
order: 3703
icon: sliders
works: offline
updated: 2026-12-08
related: [webcam-test, ocr, reading-ruler]
sources:
  - "Camera access, zoom and torch use the browser's MediaDevices and MediaStreamTrack constraints (W3C Media Capture and Streams, checked 2026-12-07); zoom and torch work only where the camera reports them. The filters are fibub's own: contrast factor 1.8, grayscale by luma weights 0.299, 0.587, 0.114."
flow:
  - { icon: camera, label: "Start" }
  - { icon: search, label: "Zoom" }
  - { icon: download, label: "Save" }
---

## What it does

This tool makes your phone's rear camera into a magnifying glass. Open it, press **Start the camera**, hold the phone over small print, a label, a screw or a circuit board, and slide the zoom bar. If your camera has its own zoom the picture stays sharp. If not, the tool zooms digitally by cropping the picture, which looks softer the more you zoom.

If the camera has a torch, a **Light on** button shows up for dark corners. **High contrast**, **Invert** (white text on black) and **Grayscale** make small or faint print easier to read. Press **Freeze** to hold the picture still, and **Save picture** to keep it with the zoom and filter you chose. Nothing is recorded or uploaded; the picture only leaves the page if you save it. For a plain camera check use [[webcam-test]], to turn printed text into text you can copy use [[ocr]], and for reading line by line use [[reading-ruler]].

## How to use it

1. Press **Start the camera** and allow access. The rear camera is used when the phone has one.
2. Hold the phone steady over the thing you want to read. Slide **Zoom**.
3. Try **High contrast** or **Invert** if the print is faint.
4. Press **Freeze** so you can rest your hands, then change zoom or filters if you like.
5. Press **Save picture** to download a PNG, or **Resume** to go back to the live view.

## What each setting does

- **Zoom**: camera zoom when your phone reports it, digital crop otherwise. The note under the bar says which.
- **Light on**: switches on the camera's torch. It only shows on phones that allow it.
- **High contrast**: makes dark things darker and light things lighter.
- **Invert**: swaps light and dark.
- **Grayscale**: removes colour, which can help with coloured backgrounds.
- **Freeze**: stops the picture; Resume goes live again.

## Worked example

You are reading the small print on a medicine box, 6 points high. Zoom to 3x: the letters now fill three times the width. Turn on High contrast and Light on, press Freeze and read it without shaking. Saving gives a PNG of the cropped, filtered view, about 640 by 360 pixels from a 1280 by 720 frame at 2x digital zoom.

## FAQs

**Why is the picture blurry when I zoom a lot?** On phones without camera zoom the tool crops the picture, so it has fewer pixels. Move closer and use a lower zoom. Many cameras cannot focus very close.

**Why is there no light button?** Browsers only offer the torch where the camera supports it. Android Chrome often does; iPhone Safari does not.

**Is the camera recording?** No. The picture is shown live and not kept. Closing the page or pressing Stop turns the camera off.

**Why does it ask for the camera?** The camera is the magnifier. Nothing is sent anywhere.
