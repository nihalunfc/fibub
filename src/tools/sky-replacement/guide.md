---
name: Sky replacement
num: 4647
shelf: everyday
code: T2347
section: ai-photo
title: "Sky replacement: swap a dull sky for a better one, free"
seoTitle: "Free sky replacement online: change the sky in a photo"
summary: "Swap a grey or empty sky for a clear blue, sunset, golden hour, overcast or starry sky, or your own sky photo, and match the light on the ground. Runs on your device."
status: live
ads: false
order: 4647
icon: image
works: offline
updated: 2026-12-19
related: [photo-editor, background-remover, face-retouch, image-resizer]
sources:
  - "Sky finding: classic image maths written for fibub (colour, smoothness, position, a region joined to the top edge). No AI model is used and nothing is downloaded."
  - "Edge: guided filter, He, Sun and Tang, 'Guided Image Filtering', IEEE TPAMI 35(6), 2013, so the sky line follows the picture's own edge."
  - "Built-in skies are drawn by fibub's own code (gradients, noise clouds, stars), so they are free to use anywhere."
flow:
  - { icon: image, label: "Open photo" }
  - { icon: mountain, label: "Pick sky" }
  - { icon: pencil, label: "Fix edge" }
  - { icon: download, label: "Download" }
---

## What it does

A flat white sky can ruin a good landscape, a property photo or a street shot. Editors sell sky replacement as a premium feature. This tool does it for free: it finds the sky, puts a new one in its place, and tints and lights the ground so the picture still looks like one photo. Choose a clear blue day, a sunset, golden hour, an overcast sky, or a night sky with stars. All of them are drawn by fibub's own code, so you may use them anywhere. Or use your own sky photo.

To be clear about how it works: this tool uses classic image maths, not an AI model, so there is nothing to download and it works offline. It looks for the smooth, blue, white or grey region joined to the top of the picture and lines its edge up with the real edge using a guided filter. That is very reliable for open skies and less so when branches, wires or buildings cut into the sky, or when the real sky is as textured as the ground. For those places, use the **brush** to paint sky in or erase it. Nothing is uploaded and no watermark is added. Crop afterwards with [[photo-editor]], resize for a post with [[image-resizer]], or cut out a person with [[background-remover]].

## How to use it

1. Open a photo with a sky across the top. The tool says what share of the picture it found.
2. Press a sky: Clear blue, Sunset, Golden hour, Overcast or Night, or **My own sky photo**.
3. Move **Match the light on the ground**. Higher tints the ground towards the sky and darkens it under a dark sky.
4. If the edge is wrong, use **Paint sky** or **Erase sky** on the photo, and **Show the sky area in red** to see what it found. **Undo stroke** takes back your last stroke.
5. Choose PNG, JPG or WebP and press **Download**.

## What each setting does

- **Match the light on the ground**: 0 changes only the sky. 100 pulls the colours of the ground towards the new sky and makes it brighter or darker as the sky is. Around 60 looks believable.
- **Find more or less sky**: a higher number counts paler and darker areas as sky too. Raise it if part of the sky is missed; lower it if the tops of buildings are taken.
- **Cloud size**: bigger or smaller clouds in the built-in skies. **Different clouds** draws a new pattern.
- **Sky position**: for your own photo, which part of it is shown (top to bottom).
- **Flip**: mirrors the sky, handy if the sun is on the wrong side.
- **Brush size**: the size of your paint or erase brush.

## Worked example

A 400 × 300 photo with a blue sky over the top half and grass below. The sky area is 400 × 150 = 60,000 pixels out of 120,000, so the tool reports about 50%. Choose **Night with stars**: the sky becomes dark blue and the ground is darkened and cooled to match, more with a higher matching number. Then drag the **Erase sky** brush over a corner and the original blue shows again, which is how you fix a spot the tool got wrong.

## FAQs

**Is this AI?** No. It uses classic image maths on your own device. That is why it needs no download, and also why you may need the brush on difficult edges.

**Is my photo uploaded?** No. All of it happens in your browser.

**Which photos work best?** Photos taken in daylight with an open sky: landscapes, buildings, beaches, drone shots. Heavy trees against the sky need a little brushing.

**How big is the saved picture?** The same as your photo, up to 3000 pixels on the long side.

**Is the result real?** It is an edit. If you share it where people expect an untouched photo, such as news or a property listing in some countries, say that the sky was changed.
