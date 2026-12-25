---
name: Portrait blur
num: 4645
shelf: everyday
code: T2345
section: ai-photo
title: "Portrait blur: blur the background of any photo like a phone portrait mode"
seoTitle: "Blur photo background like portrait mode, free"
summary: "Blur the background behind a person or tapped object with a round lens-style blur that grows with distance, like portrait mode on a phone. The AI runs on your device and keeps full resolution."
status: live
ads: false
order: 4645
icon: image
works: offline
updated: 2026-12-19
related: [ai-background-remover, blur-faces, photo-editor, video-background-remover, text-behind-subject]
sources:
  - "On-device AI: MediaPipe Selfie Multiclass Segmenter and MediaPipe Interactive Segmenter (MagicTouch) by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Edge clean-up: guided filter, He, Sun and Tang, 'Guided Image Filtering', IEEE TPAMI 35(6), 2013. fibub's own code."
  - "Lens-style blur: each pixel averages samples spread evenly over a disc (sunflower pattern) whose radius follows the distance from the subject, a standard way to imitate out-of-focus blur. Distance transform: Felzenszwalb and Huttenlocher, Theory of Computing 8, 2012. fibub's own code."
flow:
  - { icon: file, label: "Open photo" }
  - { icon: pointer, label: "Pick focus" }
  - { icon: sliders, label: "Set blur" }
  - { icon: download, label: "Download" }
---

## What it does

Phone portrait mode makes the person sharp and the background softly out of focus. This tool does the same to any photo, including old ones and pictures from a regular camera. An AI model on your device finds the person (or the object you tap), then the rest of the picture gets a round, lens-like blur. Where the background is close to the subject it stays nearly sharp, and it gets blurrier farther away, which is what makes it look like a real lens instead of a flat filter.

The subject stays sharp at your photo's full size. Nothing is uploaded. For a flat background replacement use [[ai-background-remover]], to hide faces use [[blur-faces]], and for video use [[video-background-remover]].

## How to use it

1. Press **Download the AI model** (once), then **Open a photo**.
2. For people, leave **People (automatic)**. For a product or pet press **Tap an object** and tap it. Tap again on other parts to add them.
3. Move **Blur amount** and **Falloff** until it looks natural.
4. Hold **Hold to see the original** to compare.
5. Download JPG or PNG.

## What each setting does

- **Blur amount**: the size of the blur discs behind the subject. 30 to 60 looks like a phone's portrait mode.
- **Falloff**: 0 blurs the whole background evenly. Higher values keep things near the subject sharper and blur more as they get farther from it.
- **Bright-spot glow**: lets bright lights in the background bloom into soft discs, like real out-of-focus lights. 0 is a plain average.
- **Edge softness, grow and brush**: fix the subject's outline so no halo shows.

## Worked example

On a 3000 × 2000 px portrait the blur is calculated on a 1000 px working copy: amount 50 means a maximum blur disc radius of 0.5 × 4.5 percent × 1000 = 22 px, and falloff 40 spreads the change over 0.4 × 35 percent × 1000 = 140 px away from the person. Then it is laid under the full-size sharp cut-out, so the final file is still 3000 × 2000 px.

## FAQ

**Is my photo uploaded?** No. The AI model runs on your device after a one-time download from fibub.

**Why does it take a moment after each slider move?** The blur is worked out on your device pixel by pixel; wait for the percentage to finish.

**Can it blur a background behind a pet?** Yes, with Tap an object.

**Why does it look fake in one spot?** Fix the cut-out with the brush; blur halos usually come from a missed edge.
