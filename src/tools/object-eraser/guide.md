---
name: Object eraser
num: 4644
shelf: everyday
code: T2344
section: ai-photo
title: "Object eraser: remove people, wires and blemishes from a photo"
summary: "Paint over something you want gone and the page fills the gap from the area around it. Works in your browser with no AI and no upload, and saves the photo at full size."
status: live
ads: false
order: 4644
icon: pencil
works: offline
updated: 2026-12-19
related: [photo-editor, image-markup, old-photo-fixer, background-remover]
sources:
  - "Patch-based fill: PatchMatch (Barnes, Shechtman, Finkelstein and Goldman, ACM SIGGRAPH 2009) for the search and patch voting from Wexler, Shechtman and Irani (IEEE TPAMI 2007), run from a small picture up to full size. fibub's own code, no AI model (checked 2026-12-19)."
flow:
  - { icon: image, label: "Add photo" }
  - { icon: pencil, label: "Paint" }
  - { icon: sliders, label: "Erase" }
  - { icon: download, label: "Download" }
---

## What it does

Paint over a stranger in the background, a power line across the sky, a spot on a wall or a bin at the edge of a shot, and the tool fills that area with texture copied from nearby parts of the same photo. It is the classic "patch fill" idea: for every small square of the gap it looks for the square elsewhere in the picture that fits best with what surrounds it, copies it in, and repeats from a small version of the picture up to full size. There is no AI model and nothing is uploaded; your browser does the work in a background thread, so the page stays usable.

It works best where the background repeats or is smooth: sky, grass, sand, water, walls, floors, foliage. It struggles with faces, text and one-of-a-kind details, because there is nothing in the photo to copy from. For those, crop instead, or cover the spot with a sticker in the [[image-markup]]. After erasing, you can brighten or crop with the [[photo-editor]] and resize for upload with the [[image-resizer]].

## How to use it

1. Choose a photo, or drop or paste one. Photos over 4,000 pixels on the long side are shrunk to 4,000 first.
2. Choose **Paint** and paint over what you want gone. Cover the whole object, including its shadow. Use the **Brush size** slider for tight spots.
3. On a phone, use **+** to zoom in and **Move** to scroll around, then switch back to **Paint**.
4. Press **Erase painted area**. A progress bar shows; **Cancel** stops it and leaves the photo as it was.
5. Not happy? **Undo** goes back one step, even after an erase. Paint again over any leftovers and repeat; small areas look best.
6. Pick PNG, JPG or WebP and **Download full-size photo**.

## What each setting does

- **Brush size**: how wide the paint is, in screen pixels. Smaller is better near edges.
- **Spread the fill beyond the paint**: grows your paint by this many pixels so soft edges and halos are filled too. 3 works for most photos.
- **Texture detail**: the size of the squares copied. Fine suits grain and grass, Large suits walls and sky.
- **Hold to see the original**: shows the first version while you press it.

## Worked example

A 240 × 180 test photo has a 30 × 30 black square (900 pixels, 2% of the picture) on a striped background. Painted over with a 60-pixel brush, spread 3 pixels, the fill puts back stripes that match the originals to within a few brightness levels, and pixels away from the paint do not change at all (the page's own check confirms both). A larger gap needs more detail from the surroundings, so a 10% gap in a busy scene takes longer and may need a second pass.

## FAQs

**Is this AI?** No. It copies patches from your own photo. An AI fill can invent new content; this one cannot, so it is more predictable but less magical.

**Why does it look smudged or repeated?** The gap was too big or the surroundings too varied. Erase in smaller pieces, choose a different Texture detail, or undo and paint a slightly different area.

**Is my photo uploaded?** No. It is read, changed and saved on your device, and works offline once the page has loaded.

**Does it keep the full size?** Yes, up to 4,000 pixels on the long side. Your original file is never changed.
