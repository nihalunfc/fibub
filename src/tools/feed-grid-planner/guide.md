---
name: Feed planner
num: 4656
shelf: everyday
code: T2356
section: creator-images
title: "Feed planner: preview your Instagram grid before you post"
summary: "Drop in your next photos, drag them into order and see your 3-column profile grid at the 3:4, 4:5 or square crop, with a crop point for each picture. Free, private, nothing stored unless you say so."
status: live
ads: false
order: 4656
icon: image
works: offline
updated: 2026-12-19
related: [post-designer, carousel-maker, image-resizer, photo-editor, collage-maker]
sources:
  - "Crop shapes: Instagram's profile grid shows 3:4 thumbnails (changed from square in 2025) and feed posts can be 4:5, as widely reported. fibub could not open Instagram's help pages while building this page, so these shapes are not confirmed against an official page today; the grid shape can be switched between 3:4 and square if the app changes again. Check the official source (Instagram Help Centre) before you plan around it (checked 2026-12-19). The crop maths is fibub's own."
flow:
  - { icon: image, label: "Add photos" }
  - { icon: pointer, label: "Drag order" }
  - { icon: crop, label: "Set crop" }
  - { icon: download, label: "Save picture" }
---

## What it does

A profile is judged as a whole, not one post at a time. Feed planner shows your next photos in a three-column grid the way a profile would, so you can see whether colours flow, whether two similar shots sit side by side and what the newest row will look like. You can drag posts into a better order, choose the grid shape, and set a crop point on each picture so the part that matters is not cut off by the grid's crop.

Nothing is uploaded and nothing is kept unless you tick one box. Make the images themselves in the [[post-designer]], slide sets in the [[carousel-maker]], and resize finished pictures with the [[image-resizer]].

## How to use it

1. Add photos by choosing, dropping or pasting several at once. The first picture is the newest post, top left.
2. Choose what the grid shows: 3:4 (the current profile grid), the 4:5 post shape, or square.
3. Drag the grip in a tile's corner to move it, or select a tile and press **Earlier** or **Later**.
4. With a tile selected, tap its picture to set the crop point. Green is the grid crop, orange the 4:5 post and blue the square.
5. **Download grid picture** saves the grid as one PNG you can share with a client or team.

## What each setting does

- **Crop point**: the crop is centred on it as far as the picture allows.
- **Show thin gaps**: a grey line between tiles, like the app.
- **Keep my plan on this device**: off by default. When ticked, small copies of your photos, their order and crop points are kept in this browser's IndexedDB so the plan is there next visit. **Clear saved plan and photos** deletes it and unticks the box.

## Worked example

A 600 × 300 landscape photo has a 2:1 shape. The 3:4 grid crop of it is 225 × 300 pixels, 37.5% of the picture (the page shows 38%), so most of the picture is cut off at the sides. Moving the crop point to the subject keeps it in the crop. A 400 × 300 photo keeps 56% in a 3:4 crop and a square photo keeps 75%.

## FAQs

**Which grid shape should I pick?** The one your profile shows today. If the app changes again, pick the shape in the list; the maths follows.

**Does the order here change my account?** No. This is a planning board; it never connects to Instagram.

**Are my photos uploaded?** No. They stay in your browser.

**Why did a photo vanish after I closed the tab?** Saving is off unless you tick the box.
