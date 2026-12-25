---
name: Thumbnail maker
num: 4638
shelf: everyday
code: T2338
section: creator-images
title: "Thumbnail maker: design a YouTube thumbnail with a face cut-out and big text"
seoTitle: "YouTube thumbnail maker, free, face cut-out"
summary: "Design a 1280 x 720 YouTube thumbnail: cut out a face or person with on-device AI, add huge outlined text in two colours, arrows, circles and boxes, start from a layout, and save a JPG under 2 MB."
status: live
ads: false
order: 4638
icon: image
works: offline
updated: 2026-12-19
related: [thumbnail-preview, ai-background-remover, text-behind-subject, social-image-resizer, photo-editor]
sources:
  - "Thumbnail limits (1280 x 720 px, 16:9, at least 640 px wide, under 2 MB, JPG, GIF or PNG) follow YouTube Help, Add video thumbnails. The official page could not be opened when this tool was built (2026-12-19), so the numbers were not re-checked that day: check the official source. The dashed badge area is an approximation of where YouTube shows the time stamp; it is drawn by fibub, not YouTube, and is not affiliated with YouTube."
  - "On-device AI: MediaPipe Selfie Multiclass Segmenter and MediaPipe Interactive Segmenter (MagicTouch) by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Edge clean-up: guided filter, He, Sun and Tang, 'Guided Image Filtering', IEEE TPAMI 35(6), 2013. fibub's own code."
flow:
  - { icon: pointer, label: "Layout" }
  - { icon: file, label: "Add person" }
  - { icon: pencil, label: "Edit" }
  - { icon: download, label: "Save JPG" }
---

## What it does

A thumbnail decides if someone taps your video. This tool is a small design studio for it. Start from a layout, add a cut-out of your face or a person from any photo (an AI model on your device removes the background), type huge outlined text in two colours, and add arrows, circles and boxes to point at things. Pick a plain colour or a photo behind it all.

When you are done it saves a 1280 × 720 px JPG and keeps lowering the quality until the file is under 2 MB. The photo is never uploaded. After saving, check how it looks small with the [[thumbnail-preview]] tool, find a sharp frame to start from with [[video-trimmer]], and cut out a face on its own with [[ai-background-remover]].

## How to use it

1. Choose a **starter layout**. Everything on it can be moved or changed.
2. Optional: download the AI model (once) and open a photo of the person. The cut-out appears in the thumbnail with a white outline.
3. Tap an item (or its button in the list) and drag it. Use the sliders under it to change size, colours and tilt.
4. Add **Text**, **Arrow**, **Circle** or **Box** for more items. Change the background colour, or add a background photo.
5. Press **Download JPG**, or **Download PNG**.

## What each setting does

- **Colour 1 and colour 2**: the first row of text uses colour 1 and the other rows use colour 2, a common look for emphasis.
- **Outline width**: the dark edge around letters that keeps them readable when the thumbnail is tiny.
- **Hard shadow**: an offset dark copy with no blur, which stays sharp when shrunk.
- **Person outline**: a white (or any colour) border around the cut-out so it pops off the background.
- **Show badge area**: the dashed box shows where the video length badge covers the corner. Keep faces and words out of it.
- **Size limit**: 2 MB by default; change it if YouTube changes its rule.

## Worked example

Pick **Face and big words**. The text is 150 px tall in a 1280 × 720 canvas, which is 21 percent of the height; at the small phone-list size (about 140 px wide) letters that big still stay about 9 px high. Open a photo, tap the person item, and set the height to 690 px, so the face fills the right half. Download: the file is 1280 × 720 px and the page tells you its size in MB.

## FAQ

**Do I need the AI?** No. Layouts, text, shapes and photo backgrounds all work without it. The AI is only for cutting a person out.

**Is my photo uploaded?** No. Everything runs on your device.

**Why JPG?** JPG files are much smaller than PNG for photos, so they fit under 2 MB. PNG is there if you prefer it.

**Can I make a Shorts or Reels cover?** This tool is fixed at 1280 × 720. Use [[social-image-resizer]] for other shapes.
