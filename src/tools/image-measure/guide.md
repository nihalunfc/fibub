---
name: Image measure
num: 3312
shelf: science
code: T1289
section: microscopy-and-image-analysis
title: "Image measure: measure lengths, angles, areas and grey levels in an image (like ImageJ)"
summary: "Open a microscope or photo image, set the scale, and measure straight lines, angles, rectangles, ellipses and polygons: length, area, perimeter and mean, minimum, maximum and integrated grey level, plus a line profile plot. Results table, CSV and overlay PNG. Works with touch."
status: live
ads: false
order: 3312
icon: pointer
works: offline
updated: 2026-12-06
related: [add-scale-bar, fluorescence-image-analyser, particle-size-image, leaf-area-analyser, colocalisation, kymograph-maker, scratch-assay]
sources:
  - "Length = pixel distance / pixels per unit; the angle of a line is counted counter-clockwise from the right, as in ImageJ (Schneider CA, Rasband WS, Eliceiri KW. Nature Methods 2012;9:671-675). ROI statistics use the pixels whose centres fall inside the shape. Ellipse perimeter: Ramanujan second approximation."
  - "Luminance = 0.299 R + 0.587 G + 0.114 B (ITU-R BT.601). Integrated density (IntDen) = area x mean grey and RawIntDen = sum of grey values, as in ImageJ."
  - "Line profiles take one sample per pixel of length with bilinear interpolation. The tests check every number against hand-computed values on a synthetic picture."
  - "An image you open is read on this page only. It is never uploaded."
flow:
  - { icon: image, label: "Image" }
  - { icon: ruler, label: "Scale" }
  - { icon: pointer, label: "Measure" }
  - { icon: table, label: "Results" }
---

## What it does

This is the everyday part of ImageJ in a web page. Open a picture, tell it the scale, and draw on it: a straight line gives its length and angle, three taps give an angle, and a rectangle, ellipse or polygon gives area, perimeter and the grey-level statistics inside (pixel count, mean, minimum, maximum, standard deviation, integrated density). Every measurement goes into one results table that you can download as CSV, and the picture with your outlines and numbers can be saved as a PNG at its original size.

A line also draws a **line profile**: the grey level at every pixel along it, plotted against distance in your units, which is how you read a band, an edge or a scale bar. Put a calibrated scale bar on a picture first with [[add-scale-bar]], and use [[fluorescence-image-analyser]] or [[particle-size-image]] when you need whole-image analysis rather than single measurements.

## How to use it

1. Open an image (or press **Use an example**).
2. Set the scale: type **pixels per unit** and a unit, or press **Set scale by drawing a line**, drag along something of known length and type its length.
3. Choose a tool: Line, Angle, Rectangle, Ellipse or Polygon, then draw. Polygon: tap each corner and press **Finish polygon**.
4. Zoom with the wheel or a pinch, or with the buttons; use **Move** or two fingers to pan.
5. Tap a row in the table to highlight it and plot its profile. Download the CSV or the overlay.

## What each setting does

- **Grey level from**: luminance, the mean of R, G and B, or one colour channel. All values run 0 to 255.
- **Snap to whole pixels**: rounds points to pixel corners so repeat measurements agree; untick it for sub-pixel points when zoomed in.
- **Area** is the exact area of the drawn shape; the statistics use the **Pixels** whose centres lie inside it.

## Worked example

The example picture is 240 x 160 pixels at 4 pixels per µm. A rectangle drawn around the bright block (80 x 60 pixels) reports 4800 pixels, area 300 µm², perimeter 70 µm, mean 200, IntDen 60 000 and RawIntDen 960 000. A line along the ramp from (20, 135) to (220, 135) is 200 px = 50 µm at 0 degrees, with grey values 19.5 to 219.5 and mean 119.5. The tests draw the same shapes and get the same numbers.

## FAQs

**Does it match ImageJ?** The definitions follow ImageJ (angle direction, pixel-centre rule, IntDen). Tiny differences in a line profile can come from how the line is interpolated.

**Is it free of uploads?** Yes. The image never leaves your device.

**What about 16-bit images?** The browser reads them as 8-bit, so values are 0 to 255. Use 8-bit images for intensity work.

**Can I measure on a phone?** Yes: tap or drag with one finger, pinch to zoom, two fingers to pan.
