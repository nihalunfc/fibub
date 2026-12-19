---
name: Face retouch
num: 4646
shelf: everyday
code: T2346
section: ai-photo
title: "Face retouch: smooth skin, heal spots, whiten teeth, brighten eyes"
seoTitle: "Free face retouch online: smooth skin, whiten teeth"
summary: "Retouch a portrait with natural-looking skin smoothing, tap-to-heal spots, teeth whitening and brighter eyes. Slide to compare with the original. Runs on your device."
status: live
ads: false
order: 4646
icon: image
works: offline
updated: 2026-12-19
related: [photo-editor, background-remover, blur-faces, thumbnail-preview]
sources:
  - "Face points (478 landmarks, including the iris): MediaPipe Face Landmarker by Google (Apache-2.0). Skin: MediaPipe Selfie Multiclass Segmenter by Google (Apache-2.0). Both are served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE."
  - "Skin smoothing: guided filter, He, Sun and Tang, 'Guided Image Filtering', IEEE TPAMI 35(6), 2013, with fine detail added back (a frequency-separation style). Healing, teeth and eye changes are fibub's own code."
  - "Nothing is uploaded. Pictures are read and saved by your browser's own canvas."
flow:
  - { icon: image, label: "Open photo" }
  - { icon: sliders, label: "Retouch" }
  - { icon: eye, label: "Compare" }
  - { icon: download, label: "Download" }
---

## What it does

Retouch apps charge a monthly fee for four things people use all the time: smoother skin, spot removal, whiter teeth and brighter eyes. This tool does all four on your own device. An open AI model finds the face, its eyes, its lips and the skin itself, so the changes land only where they belong: the skin is smoothed, but the eyes, eyebrows, lips and hair are left sharp.

The defaults are a light touch on purpose. The smoothing keeps a share of the real skin texture (you choose how much), because skin that is smoothed completely looks like plastic. Slide **Compare** to see the original on the left at any time. Nothing is uploaded and no watermark is added. Crop or resize the result with [[photo-editor]], lift a portrait off its background with [[background-remover]], or hide a face you do not want shown with [[blur-faces]].

## How to use it

1. Press **Download the AI models** (only the first time).
2. Open a photo where the face looks towards the camera. The tool tells you how many faces it found.
3. Move **Smooth skin**, **Whiten teeth** and **Brighten eyes**. Under 50 looks most natural.
4. Press **Tap to heal a spot**, then tap each pimple or mark. Use **Undo last spot** if it was the wrong place.
5. Slide **Compare** to check the original. Choose JPG, PNG or WebP and press **Download**.

## What each setting does

- **Smooth skin**: evens out colour and small bumps on the skin. It follows edges, so a jaw line or nose line is not blurred.
- **Keep skin texture**: how much fine detail (pores, stubble) is put back after smoothing. 50 is a natural look; 0 is the smoothest.
- **Whiten teeth**: lightens the teeth and removes some of the yellow. Only bright, not-red parts inside the mouth change, so lips and tongue are safe.
- **Brighten eyes**: makes the coloured part of the eye lighter and richer and clears the whites slightly.
- **Spot size**: the size of one healing tap, as a share of the face width. Pick a size a little bigger than the spot.
- **Reset all**: back to the defaults and no healed spots.

## Worked example

A 1000-pixel-wide portrait where the face is 400 pixels wide. The smoothing radius is 400 ÷ 70, about 6 pixels, so freckles and small redness are evened out while the edge of the nose stays sharp. A **Spot size** of 5 heals a circle of radius 0.05 × 400 = 20 pixels around your tap, copying skin from the cleanest nearby patch and matching its colour to the skin around the spot. With Smooth skin 35, Texture 50, Teeth 30 and Eyes 25 the picture looks like a good photo taken in softer light, not like an edited one.

## FAQs

**Is my photo uploaded?** No. The two AI models are small files fibub serves to your browser once. They run on your device, and the photo never leaves it.

**Does it work with several faces?** Yes, it finds up to four faces and retouches them all with the same sliders. Healing is done by tapping, so you choose where.

**Why did it not find my face?** Faces that look far away from the camera, are very small, or are covered by a mask or hand can be missed. Try a closer, front-facing photo.

**Does it change how I look?** It changes colour and fine detail only. It does not reshape your face, so you still look like you.

**What size is the saved picture?** The same as the original, up to 4096 pixels on the long side. No watermark is added.
