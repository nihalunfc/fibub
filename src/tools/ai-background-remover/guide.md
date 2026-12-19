---
name: AI background remover
num: 4641
shelf: everyday
code: T2341
section: ai-photo
title: "AI background remover: cut out a person or any object for free"
seoTitle: "AI background remover for photos, free, no upload"
summary: "Remove the background from any photo: people automatically, any object by tapping it. Fix edges with a brush, then save a see-through PNG or WebP, or put white, a colour, a blur or a new picture behind it. The AI runs on your device."
status: live
ads: false
order: 4641
icon: image
works: offline
updated: 2026-12-19
related: [video-background-remover, background-remover, sticker-maker, text-behind-subject, portrait-blur, photo-editor]
sources:
  - "On-device AI: MediaPipe Selfie Multiclass Segmenter and MediaPipe Interactive Segmenter (MagicTouch) by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Edge clean-up: guided filter, He, Sun and Tang, 'Guided Image Filtering', IEEE TPAMI 35(6), 2013. fibub's own code."
  - "Photos are read and saved with your browser's own canvas (HTML Living Standard). No server is involved."
flow:
  - { icon: file, label: "Open photo" }
  - { icon: pointer, label: "Pick subject" }
  - { icon: pencil, label: "Fix edges" }
  - { icon: download, label: "Download" }
---

## What it does

Paid apps charge a monthly fee for "remove background" because the hard part is finding exactly what is in front. This tool does that with an open AI model that runs on your own phone or computer. Choose **People (automatic)** and it finds everyone in the picture, down to hair. Choose **Tap an object** and tap a shoe, a mug, a dog or a plant: the AI cuts out that thing. Tap more places to add parts, or switch to **Tap removes** to take a part away.

Then clean up with the brush, pick what goes behind (see-through, white, a colour, the same photo blurred, or a new picture) and download at the photo's own full size, up to 16 million pixels. Nothing is uploaded: the model is downloaded once from fibub and kept in your browser, so it also works offline later. For a quick sticker from the result use [[sticker-maker]], to put words behind someone use [[text-behind-subject]], and for video use [[video-background-remover]].

## How to use it

1. Press **Download the AI model** (about 60 MB the first time, kept afterwards).
2. Press **Open a photo**. The cut-out is found in a second or two. Red shows what will be removed.
3. For a person, leave **People (automatic)**. For anything else press **Tap an object** and tap it.
4. Use **Brush: keep** to paint back missing parts and **Brush: erase** to remove leftovers. Each stroke can be undone.
5. Under **Result** choose what goes behind the subject, then download PNG, WebP or JPG.

## What each setting does

- **Edge softness**: blends the outline. 1 is crisp, 4 or more looks like a gentle fade.
- **Grow or shrink the cut-out**: shrink a little (-0.05) if a thin ring of the old background shows, grow if hair tips are cut off.
- **Follow hair and edges closely**: lines the edge up with the real edges in the photo (a guided filter) at a higher detail. Slower on big photos.
- **Brush size**: how wide the keep and erase brushes are. The edge of the brush is soft so changes blend in.
- **Trim to the subject**: crops the picture tight around the cut-out.
- **The same photo, blurred**: keeps your own background but softens it.
- **PNG** keeps see-through areas at the best quality, **WebP** is much smaller, **JPG** is smallest but cannot be see-through (it fills with white).

## Worked example

A 4000 × 3000 px photo of a friend in a park. Choose People (automatic), set **Behind the subject** to **A colour**, tick **Trim to the subject** and download WebP. The saved file keeps the photo's full resolution inside the trimmed area. If the cut-out lost a hand, paint over it with **Brush: keep** and the result updates at once. A photo larger than 16.7 million pixels (for example 8000 × 6000) is scaled to about 4719 × 3539 px first so your device stays responsive.

## FAQ

**Is my photo uploaded to an AI service?** No. The model runs on your device. The only download is the model file from fibub, once.

**Does it work on pets and products?** Yes, with **Tap an object**. The automatic mode looks for people only.

**Why is there a download before I can start?** The AI model is a file your browser needs once. The button under the box removes it again.

**Is there a watermark?** No. You can use the results anywhere, including commercially.

**What if the edge is wrong?** Use the brush, or change Grow or shrink. Plain, well-lit backgrounds work best; hair against a busy background may need a touch-up.
