---
name: Sticker maker
num: 4657
shelf: everyday
code: T2357
section: creator-images
title: "Sticker maker: make WhatsApp and Telegram stickers from a photo"
seoTitle: "WhatsApp sticker maker with white outline, free"
summary: "Cut a person or object out of a photo, add a white outline and optional text, and save a 512 x 512 WebP sticker under 100 KB. Make several and download them as a ZIP pack. The AI runs on your device."
status: live
ads: false
order: 4657
icon: image
works: offline
updated: 2026-12-19
related: [ai-background-remover, social-image-resizer, image-resizer, photo-editor, text-behind-subject]
sources:
  - "WhatsApp sticker rules: static stickers are 512 x 512 px WebP files under 100 KB; a pack holds 3 to 30 stickers and a 96 x 96 px tray icon under 50 KB. Source: WhatsApp's open sticker guidelines (WhatsApp/stickers on GitHub) and the WhatsApp help centre. Checked 2026-12-19: the official pages could not be opened from fibub's build environment, so these numbers come from the published guideline as known and were not re-read that day. Check the official source; the size limit box on the page is editable."
  - "On-device AI: MediaPipe Selfie Multiclass Segmenter and MediaPipe Interactive Segmenter (MagicTouch) by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Edge clean-up: guided filter, He, Sun and Tang, 'Guided Image Filtering', IEEE TPAMI 35(6), 2013. fibub's own code."
  - "Outline: exact distance transform, Felzenszwalb and Huttenlocher, 'Distance Transforms of Sampled Functions', Theory of Computing 8, 2012. fibub's own code."
flow:
  - { icon: file, label: "Open photo" }
  - { icon: pointer, label: "Cut out" }
  - { icon: pencil, label: "Outline" }
  - { icon: zip, label: "Save pack" }
---

## What it does

Stickers are the little cut-out pictures people send in chats. This tool makes them from your own photos. An AI model that runs on your device cuts out the person (or any object you tap), draws a clean white outline around it, optionally adds a short caption, and fits it into a 512 × 512 px picture. It saves the sticker as WebP and lowers the quality just enough that the file stays under the size limit (100 KB for WhatsApp).

Make as many as you like, press **Add to pack**, and download the whole pack as one ZIP file. The photo is never uploaded. Need a plain cut-out without the sticker rules? Use [[ai-background-remover]]; to resize pictures for other places use [[social-image-resizer]].

## How to use it

1. Press **Download the AI model** (once), then **Open a photo of a person or thing**.
2. Choose **People (automatic)** or **Tap an object** and tap what you want. Fix edges with the brush if needed.
3. Set the **Outline thickness** and colour (white is the classic look), and how big the subject is.
4. Optionally type a caption and choose top or bottom.
5. **Download sticker (WebP)** for one, or **Add to pack** and repeat with other photos, then **Download pack (ZIP)**.

## What each setting does

- **Outline thickness**: how far the border reaches out from the cut-out, in pixels of the 512 px sticker. 8 is a good start; 0 removes it.
- **How big the subject is**: how much of the square it fills. Leave some room so messaging apps do not crop the outline.
- **Text**: a short caption with a white edge so it reads on any picture.
- **Size limit**: the file size the quality search aims for. 100 KB is WhatsApp's limit for a still sticker. Change it if the rule changes.

## Worked example

You pick a 4000 × 3000 px photo and an 8 px outline at 92 percent size. The sticker is drawn at 512 × 512 px with a spare margin of 30 px on each side (the 4 percent gap plus the outline and 2 px). The tool then looks for the highest WebP quality that fits under 100 KB and tells you the result, for example "WebP 512 × 512 px, 74 KB at quality 85".

## FAQ

**Is my photo uploaded?** No. The AI runs in your browser and nothing leaves your device.

**Does it make animated stickers?** No, still stickers only.

**Where do I put the pack?** Messaging apps have their own import steps (for WhatsApp, a sticker-pack app). Check the official instructions of the app you use.

**Why is my file still over the limit?** Very detailed pictures can stay large. Lower the subject size, remove the text, or use a simpler photo.

**What if my browser cannot save WebP?** Some older browsers save PNG instead. The page tells you. Use Chrome, Edge or Firefox for WebP.
