---
name: Match colours
num: 4653
shelf: everyday
code: T2353
section: images-icons
title: "Match colours: make photos match another photo's colours, free"
summary: "Copy the colour mood of one photo onto a whole set so your feed looks consistent. Strength slider, keep-brightness option, ZIP download. Nothing is uploaded."
status: live
ads: false
order: 4653
icon: sliders
works: offline
updated: 2026-12-19
related: [photo-editor, photo-lut, photo-palette, batch-photo-editor]
sources:
  - "Reinhard, Ashikhmin, Gooch and Shirley (2001), Color Transfer between Images, IEEE Computer Graphics and Applications 21(5); computed in CIE Lab (D65, sRGB). The method, the slider and all code are fibub's own."
flow:
  - { icon: image, label: "Add photos" }
  - { icon: pointer, label: "Reference" }
  - { icon: sliders, label: "Strength" }
  - { icon: download, label: "Download" }
---

## What it does

Match colours copies the colour mood of one photo onto others. Pick a photo you love (a sunny shot, a moody edit, a brand look), pick the photos to change, and they all shift toward it: the average colour, the contrast and the colour spread. It is how creators keep a feed looking like one set without editing each picture by hand, and a feature that paid editors usually put behind a subscription.

It uses the classic Reinhard colour transfer (Reinhard, Ashikhmin, Gooch and Shirley, 2001) in CIE Lab, a colour space built around how people see lightness and colour. Nothing is uploaded; the maths runs in your browser. Fine-tune results afterwards with the [[photo-editor]], or add a ready-made look with [[photo-lut]].

## How to use it

1. Under **Photos to change** choose one photo or many (up to 200).
2. Under **Photo to copy colours from** choose your reference.
3. Look at the result next to the reference. Drag **Strength** until it feels right; 80% is a good start.
4. Tick **Keep my photo's light and dark** if the result gets too bright or too dark: only the colours move then.
5. Hold **Hold to see the original** to compare, tap a small picture to look at another photo of the set.
6. **Download this photo**, or **Download all as ZIP** for the whole set.

## What each setting does

- **Strength**: 0 leaves the photo alone, 100 matches the reference fully. It mixes in Lab, so 50% really is halfway in colour.
- **Keep my photo's light and dark**: stops brightness changes and moves only the colour. Good for portraits where skin must not turn dark.
- **Format**: JPG small, PNG exact, WebP small and modern.

## Worked example

A dark blue photo (colour 40, 60, 120) is matched to a warm sand photo (200, 150, 90). At 100% it becomes (200, 150, 90). At 80% it is (173, 130, 98), and at 50% it is (131, 102, 108), a muted mauve halfway between the two. In real photos with many colours, each channel's average and spread are matched, so the shapes and details stay yours.

## FAQs

**Why does it look odd with very different scenes?** A snowy mountain matched to a sunset will turn the snow orange, because the tool copies the overall colours. Choose references with similar subjects, or lower the strength.

**Is it the same as a filter?** A filter applies the same change to every photo. This one measures both photos and works out the change needed for each, so two very different photos can both land on the same look.

**Does it keep the full resolution?** Yes, up to 6000 pixels on the long side. The preview is smaller, but the shift is worked out from the same colours, so the saved photo matches the preview.

**Are my photos sent anywhere?** No. It works offline once the page has loaded.
