---
name: Depth of field
num: 4086
shelf: everyday
code: T1786
section: images-icons
title: "Depth of field calculator: near and far focus limits and hyperfocal distance"
seoTitle: "Depth of Field Calculator: Near, Far, Hyperfocal"
summary: "Enter focal length, aperture, subject distance and sensor size to see the near and far limits of sharpness, total depth and hyperfocal distance."
status: live
ads: false
order: 4086
icon: camera
works: offline
updated: 2026-12-08
related: [photo-print-sizer, image-resizer, aspect-ratio-calculator, screen-size-calculator]
sources:
  - "Standard thin-lens depth of field formulas: hyperfocal H = f squared / (N x c) + f; near = s(H - f) / (H + s - 2f); far = s(H - f) / (H - s). Textbook optics, no outside rates."
  - "Circle of confusion c = sensor diagonal / 1500, a widely used convention (some makers use 1730 or other values). Sensor sizes are nominal. All editable; the result is a guide, not a measurement."
flow:
  - { icon: camera, label: "Sensor" }
  - { icon: sliders, label: "Lens" }
  - { icon: calculator, label: "Limits" }
  - { icon: check, label: "Sharp zone" }
---

## What it does

Depth of field is the stretch of the scene, in front of and behind the point you focused on, that looks acceptably sharp. This calculator shows where that zone starts and ends, how deep it is, and the hyperfocal distance: the focus point that makes everything from half that distance to infinity sharp. It works for any camera once you pick the sensor and type the lens settings.

Everything runs in your browser. Sharpness is judged at a given print size, so to plan prints use [[photo-print-sizer]]; to change the shape of a photo, try [[aspect-ratio-calculator]]; and to shrink the files afterwards, use the [[image-resizer]].

## How to use it

1. Choose your camera sensor. This fills in the circle of confusion.
2. Type the focal length in millimetres and the aperture as the f-number (1.8 for f/1.8).
3. Type how far away the subject is, in metres or feet.
4. Read the near and far limits, the split in front and behind, and the hyperfocal distance. Open "Show the working" for the sums.

## What each setting does

- **Sensor**: bigger sensors tolerate less blur, so a full-frame camera has a larger circle of confusion than a smaller one, but it shows less depth for the same view.
- **Focal length**: longer lenses give a shallower zone.
- **Aperture**: a bigger f-number (smaller opening) gives a deeper zone.
- **Circle of confusion**: the blur spot you accept. A smaller value is stricter.

## Worked example

A 50 mm lens at f/1.8 on full frame, focused at 3 m: the circle of confusion is about 0.0288 mm, the hyperfocal distance 48.28 m, and the sharp zone runs from 2.83 m to 3.20 m, only 0.37 m deep. Close down to f/8 and it deepens to about 1.8 m. Focused at the hyperfocal distance, everything from about half of it to infinity is sharp.

## FAQs

**Why does my zone end at infinity?** If the subject is at or beyond the hyperfocal distance the far limit is infinite, and the page says so.

**Does a phone follow these rules?** Roughly, but phones add software blur, so the calculation is only a guide.
