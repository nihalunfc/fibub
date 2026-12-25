---
name: Text behind subject
num: 4642
shelf: everyday
code: T2342
section: ai-photo
title: "Text behind subject: put words behind a person in a photo"
seoTitle: "Text behind person effect, free photo editor"
summary: "Put big text behind a person or object in your photo, the look seen on Reels and posters. Pick the font, size, colours and position, then save a PNG or JPG. The AI runs on your device."
status: live
ads: false
order: 4642
icon: image
works: offline
updated: 2026-12-19
related: [ai-background-remover, thumbnail-maker, portrait-blur, social-image-resizer, photo-editor]
sources:
  - "On-device AI: MediaPipe Selfie Multiclass Segmenter and MediaPipe Interactive Segmenter (MagicTouch) by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Edge clean-up: guided filter, He, Sun and Tang, 'Guided Image Filtering', IEEE TPAMI 35(6), 2013. fibub's own code."
  - "Photos are read and saved with your browser's own canvas. Nothing is uploaded."
flow:
  - { icon: file, label: "Open photo" }
  - { icon: pointer, label: "Cut out" }
  - { icon: pencil, label: "Add text" }
  - { icon: download, label: "Download" }
---

## What it does

You have seen it on posters and Reels: a huge word sits behind a person, so their head and shoulders overlap the letters. Design apps charge for it because the hard step is cutting the person out. Here an AI model on your own device does that, and the tool draws your text between the background and the cut-out.

Choose the words, font, size, colour, outline and tilt, and drag the text where you want it. You can cut out a person automatically or tap any object, such as a car or a cup. The result downloads at your photo's full size. Nothing is uploaded. For a plain cut-out use [[ai-background-remover]]; to design a video thumbnail use [[thumbnail-maker]]; to blur the background instead use [[portrait-blur]].

## How to use it

1. Press **Download the AI model** (once), then **Open a photo**.
2. Check the cut-out (red is removed). Use the brush to fix edges.
3. Type your text. Drag it on the picture so the subject overlaps part of it.
4. Adjust size, colour, outline and tilt. Keep the letters big so the overlap reads well.
5. Download PNG (best quality) or JPG (smaller).

## What each setting does

- **Font**: Impact is tall and bold and the classic choice; the others use fonts already on your device, so they look a little different on each phone.
- **Size**: the text height as a percent of the picture width.
- **Opacity**: lower it to let the background show through the letters.
- **Outline**: a coloured edge around each letter, 0 for none.
- **Tilt and letter spacing**: rotate the text, or spread or tighten the letters.
- **Capital letters**: shows the words in capitals.

## Worked example

On a 1500 × 2000 px portrait, type SUMMER, choose Impact at 28 percent of the width: letters 420 px tall (0.28 × 1500). Drag the word so the middle of it sits at the person's head height. The head covers the middle letters while the outer letters stay readable. A one-word title works better than a sentence for this effect.

## FAQ

**Why is part of my text hidden?** That is the effect: the subject is in front. Move or shrink the text if too much is covered.

**Can the AI cut out things other than people?** Yes, use Tap an object.

**Is the photo uploaded?** No. The AI model is downloaded once from fibub and runs on your device.

**Why does the font look different on my friend's phone?** The fonts come from the device, and no font file is downloaded.

**Is there a watermark?** No.
