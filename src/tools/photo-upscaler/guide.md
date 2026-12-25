---
name: Photo upscaler
num: 4643
shelf: everyday
code: T2343
section: ai-photo
title: "Photo upscaler: enlarge a photo 2x or 4x with AI, free and private"
seoTitle: "AI photo upscaler 2x and 4x, free, no upload"
summary: "Make a small or blurry photo 2 or 4 times bigger with an AI model that adds real detail instead of just stretching pixels. Compare with plain resizing on a slider. Runs on your device; nothing is uploaded."
status: live
ads: false
order: 4643
icon: image
works: offline
updated: 2026-12-25
related: [image-resizer, old-photo-fixer, photo-editor, ai-background-remover]
sources:
  - "On-device AI: models run in your browser with Transformers.js by Hugging Face (Apache-2.0) on ONNX Runtime Web by Microsoft (MIT), both served by fibub and credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Upscaling: Swin2SR (Conde, Choi, Burchi and Timofte, 'Swin2SR: SwinV2 Transformer for Compressed Image Super-Resolution and Restoration', ECCV Workshops 2022), Apache-2.0: the lightweight 2x model and the real-world 4x model (trained with BSRGAN-style degradations), ONNX builds by Xenova."
  - "Tiling: the photo is upscaled in overlapping squares and joined without seams. fibub's own code."
flow:
  - { icon: file, label: "Open photo" }
  - { icon: sliders, label: "Pick 2x/4x" }
  - { icon: eye, label: "Compare" }
  - { icon: download, label: "Download" }
---

## What it does

Stretching a small photo in a normal editor just makes every pixel bigger, so the picture turns soft and blocky. An AI upscaler has learned, from millions of photo pairs, what fine detail usually looks like, so it draws sharper edges, cleaner text and smoother skin when it enlarges. Paid apps and websites charge for this and upload your photo to do it. Here an open model called Swin2SR runs on your own phone or computer, and the photo never leaves it.

Use it for old profile pictures, thumbnails grabbed at low size, product shots from a supplier, or a crop that came out too small. A slider shows plain resizing on one side and the AI result on the other, so you can see what changed. To shrink or resize to exact pixels afterwards use the [[image-resizer]], to repair scratches and faded colour the [[old-photo-fixer]], and to cut out the background the [[ai-background-remover]].

## How to use it

1. Press **Download the AI model** once (about 33 MB including the AI runtime; kept in this browser).
2. Press **Open a photo**.
3. Choose **2x** or **4x**, and the working size.
4. Press **Upscale** and wait for the progress bar. You can press **Stop** at any time.
5. Drag the **Compare** slider, then download PNG or JPG.

## What each setting does

- **2x**: a small, fast model (7 MB) that doubles width and height. Best for graphics, screenshots and clean photos.
- **4x**: a bigger model (20 MB more) trained on real phone and web photos with blur, noise and JPEG blocks, so it also cleans those up while making the picture four times wider and taller.
- **Largest side to work on**: photos bigger than this are shrunk first. 1000 px at 4x gives a 4000 px result. Bigger takes much longer: the work grows with the number of pixels.
- **Compare**: plain smooth resizing on the left, the AI on the right.

## Worked example

A 410 × 512 portrait at 2x becomes 820 × 1024. The tool splits it into 192-pixel squares with a 12-pixel overlap, upscales each, and keeps only the middle of each square so the joins do not show. With a graphics chip (WebGPU) this takes a few seconds; on the processor alone it can take a minute or more.

## FAQs

**Can it recover a face that is a few pixels big?** No upscaler can know what was never in the photo. It sharpens and cleans what is there; very tiny faces will look smooth rather than real.

**Is my photo uploaded?** No. The model is a file fibub serves; your browser runs it. It keeps working with Wi-Fi off once the model is kept.

**Why is it slow on my phone?** The model does billions of small sums per photo. Choose 2x or a smaller working size, or use a computer for big photos.

**Which format should I download?** PNG keeps every detail and suits graphics; JPG is much smaller and fine for photos.
