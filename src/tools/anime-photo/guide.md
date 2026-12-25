---
name: Cartoon portrait
num: 4648
shelf: everyday
code: T2348
section: ai-photo
title: "Cartoon yourself: turn a photo into a cartoon portrait with AI, free"
seoTitle: "Turn a photo into a cartoon portrait, free AI"
summary: "Turn a selfie or portrait into a soft, hand-painted cartoon with an open AI model that runs on your device. Set the strength and colours, compare with the original, and download. Nothing is uploaded."
status: live
ads: false
order: 4648
icon: pencil
works: offline
updated: 2026-12-25
related: [photo-to-sketch, retro-photo-effects, sticker-maker, face-retouch]
sources:
  - "On-device AI: models run in your browser with Transformers.js by Hugging Face (Apache-2.0) on ONNX Runtime Web by Microsoft (MIT), both served by fibub and credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Cartoon model: AnimeGANv2 face_paint_512_v2 by Bryan Lee (animegan2-pytorch, MIT licence), a PyTorch take on AnimeGANv2 (Chen, Liu and Chen, 'AnimeGAN: a novel lightweight GAN for photo animation', 2020). fibub serves the ONNX file."
  - "Strength and colour blending are fibub's own code."
flow:
  - { icon: file, label: "Open photo" }
  - { icon: pencil, label: "AI paints" }
  - { icon: sliders, label: "Adjust" }
  - { icon: download, label: "Download" }
---

## What it does

Cartoon versions of yourself are everywhere on Instagram and TikTok profiles, but the apps that make them usually want a subscription, a sign-in, and your face on their servers. This tool uses an open model, AnimeGANv2 face paint, that repaints a photo in a soft, hand-drawn cartoon style with bigger, cleaner shapes and painted shading. It runs on your own phone or computer, so your selfie never leaves it.

It is made for faces and people, and also gives a pleasant painted look to pets and simple scenes. A strength slider mixes the painting with your photo when you want a lighter touch. For a pencil look try [[photo-to-sketch]], for film and vintage looks [[retro-photo-effects]], and to turn the result into a sticker, the [[sticker-maker]].

## How to use it

1. Press **Download the AI model** once (about 34 MB including the AI runtime; kept in this browser).
2. Press **Open a photo**. A face that fills most of the picture gives the best result.
3. Press **Make the cartoon**.
4. Move **Cartoon strength** and **Colour boost** until you like it. Hold **Hold to see the original** to compare.
5. Download PNG or JPG.

## What each setting does

- **Detail (working size)**: the size the AI paints at. The model paints 512 px squares, so 448 px is one pass and suits close-up faces. 896 or 1344 px paints the photo in 4 or 9 overlapping squares: more of a whole scene is kept, it takes longer, and faces in it look less cartoony.
- **Cartoon strength**: 100% is the full painting; 50% is half painting, half photo.
- **Colour boost**: makes colours richer and adds a touch of contrast, like many cartoon filters do.

## Worked example

A 410 × 512 portrait at the 448 px detail setting is painted at 359 × 448 in one pass (the model works on a 512 px square, so the edges are repeated outwards to fill it and cut off again afterwards). With strength 100% the skin becomes smooth painted tones and the hair turns into clean strands of colour; at 60% the result keeps more of the real photo's texture.

## FAQs

**Is my photo uploaded or kept?** No. The model runs in your browser and nothing is stored. Closing the page forgets the photo.

**Why does my group photo look less cartoony?** The model is trained on close-up faces. Crop to one face, or use the 448 px setting.

**Can I use the cartoon commercially?** The model's licence (MIT) allows it. Make sure you have the right to use the photo itself, and ask before cartooning other people.

**Does it make anime from video?** Not yet; this tool works on single photos.
