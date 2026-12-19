---
name: Video background remover
num: 4618
shelf: everyday
code: T2318
section: ai-photo
title: "Video background remover: remove or blur the background without a green screen"
seoTitle: "Remove video background without green screen, free"
summary: "Remove or blur the background behind a person in any video, no green screen needed. An open AI model runs on your own device, so the video is never uploaded."
status: live
ads: false
order: 4618
icon: image
works: offline
updated: 2026-12-19
related: [green-screen, video-effects, vertical-video-maker, background-remover, ai-background-remover, blur-faces-video, auto-reframe]
sources:
  - "Person cut-out: MediaPipe Selfie Segmenter by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE."
  - "Edge refinement: guided filter, He, Sun and Tang, 'Guided Image Filtering', IEEE TPAMI 35(6), 2013. fibub's own code."
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: image, label: "Backdrop" }
  - { icon: sliders, label: "Fine-tune" }
  - { icon: download, label: "Download" }
---

## What it does

Paid editors charge for "AI background removal" because it saves you buying a green screen. This tool does the same job for free. An open AI model finds the person in every frame of your video, and you choose what goes behind them: the real background blurred (like a phone's portrait mode or a video call), a plain colour, your own photo, or another video. You can also leave the background see-through and drop the cut-out on top of something else in another editor.

The model is a small file (about 0.25 MB, plus the 14 MB MediaPipe runtime the first time) that fibub serves itself. Press **Download the AI model** once and your browser keeps it, so next time the tool starts at once, even offline. Your video never leaves your phone or computer. If you do have a green screen, [[green-screen]] gives cleaner edges; to turn the result into a tall Reel, use [[vertical-video-maker]]; to add a look, use [[video-effects]].

## How to use it

1. Press **Download the AI model** (only the first time).
2. Press **Open a video of a person**. The preview shows the first frame with the background already replaced.
3. Choose what goes **Behind the person**: a blur of the real background, a colour, or your own picture or video (open it with the buttons above).
4. Move the preview slider or press **Play preview** to check a few moments, then fine-tune the edge.
5. Press **Make the video**, watch the result in the page, then **Download**.

## What each setting does

- **Blur strength**: how soft the real background becomes. 15 to 25 looks like a phone's portrait mode.
- **Edge softness**: blends the outline into the new background. Use 1 to 3 for a natural look.
- **Grow or shrink the cut-out**: if a thin ring of the old background shows, shrink a little (-0.05); if hair tips or fingers are cut off, grow a little.
- **Steadiness**: blends each frame's cut-out with the last one so the outline doesn't shimmer. Lower it for fast movement such as dancing.
- **Follow hair and outlines closely**: lines the cut-out up with the edges in the picture itself (a guided filter). It is sharper and a little slower.
- **Shape**: keep the video's shape or make it tall 9:16, wide 16:9 or square. The person is centred and the frame filled.
- **Quality**: 720p is about twice as fast to make as 1080p and looks the same on a phone.
- **Nothing (see-through, WebM)**: saves a WebM video with a transparent background (VP9 with alpha). Some apps show the see-through part as black.

## Worked example

A 30-second talking-head clip filmed in a messy bedroom, 1080 × 1920. Choose **Blur the real background** with strength 22, steadiness 0.5 and 720p. On a mid-range laptop the tool makes the 900 frames in about two to four minutes; a recent phone takes longer. The room becomes a soft blur, your face and hair stay sharp, and the voice is copied across as it was.

## Good to know

- The model is trained to find **people**. A chair you sit on or a pet on your lap may be counted as background. For objects, use the photo tool [[background-remover]] on single pictures.
- Plain, well-lit backgrounds give the cleanest edges. Hands moving fast in front of the body can blur at the edge.
- Very long or 4K videos take a while: try a short part first with [[video-trimmer]].

## FAQ

**Is my video uploaded to an AI service?** No. The AI model is downloaded from fibub to your browser and runs on your own device. Nothing about your video is sent anywhere.

**Do I need a green screen?** No. That is the point of this tool. A green screen still gives the sharpest edge if you have one.

**Why is there a download?** The model and the MediaPipe runtime are files your browser needs once. They are kept in this browser; the button under the box removes them.

**Can I use the result commercially?** Yes. The model's licence (Apache-2.0) allows any use, and fibub adds no mark to your video.
