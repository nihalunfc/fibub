---
name: Colour grade
num: 4616
shelf: everyday
code: T2316
section: short-video
title: "Colour grade video: looks, sliders and .cube LUTs"
seoTitle: "Colour grade a video and apply LUTs online, free"
summary: "Colour grade a whole video: one-tap looks, brightness, contrast, warmth, vibrance, shadows and highlights, plus any .cube LUT with a strength slider and a before/after preview. Nothing is uploaded."
status: live
ads: false
order: 4616
icon: sliders
works: offline
updated: 2026-12-19
related: [photo-editor, video-converter, video-compressor]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
  - "The .cube format: Adobe Cube LUT Specification 1.0 (2013). LUT files stay on your device."
flow:
  - { icon: file, label: "Open video" }
  - { icon: sliders, label: "Grade it" }
  - { icon: eye, label: "Compare" }
  - { icon: download, label: "Download" }
---

## What it does

A consistent colour look is what makes a feed feel professional. This tool grades a whole video the way paid editors do: start from a look (warm and bright, cool and clean, punchy, soft film, moody, teal and orange, black and white), fine-tune it with sliders, and add any 3D LUT in the common .cube format, from a free LUT pack or exported from Premiere, DaVinci Resolve or Final Cut. The preview splits the picture down the middle so you see before and after side by side. Everything runs in your browser; the video and the LUT stay on this device.

For stylised looks such as VHS and grain, use [[video-effects]]; to grade photos, the [[photo-editor]]; to change the file type afterwards, the [[video-converter]].

## How to use it

1. Press **Open a video**.
2. Choose **Start from a look**, then move any slider.
3. Optionally press **Add a .cube LUT** and set its strength.
4. Compare left (before) and right (after) in the preview, then **Grade the video** and **Download**. The split is only in the preview, never in the file.

## What each setting does

- **Brightness (stops)**: +1 doubles the light, −1 halves it.
- **Contrast**: stretches or squeezes tones around the middle grey.
- **Colour strength** (saturation) and **Vibrance** (boosts only dull colours, so skin stays natural).
- **Warm or cool** and **Green or magenta**: white balance fixes.
- **Shadows / Highlights**: lift or lower the darkest and brightest parts.
- **LUT strength**: blends the LUT with the slider result, 0 to 100%.

## Worked example

A pixel at red 100, green 50, blue 20 with brightness +1 stop becomes 200, 100, 40. A pixel at red 200, green 100, blue 50 with colour strength −1 becomes grey at its brightness, 0.2126 × 200 + 0.7152 × 100 + 0.0722 × 50 = 117.6. An inverting LUT turns 255, 0, 51 into 0, 255, 204, and at 50% strength red lands half-way at about 128. These are the checks in fibub's tests.

## FAQs

**Which LUTs work?** 3D LUTs in .cube files of any size (17, 32, 33, 64 points). 1D LUTs are not supported and the page says so.

**Is a LUT a "log to Rec.709" conversion?** It can be: if your camera records in log, use its official conversion LUT first.

**Is anything uploaded?** No. The video and LUT never leave your device.
