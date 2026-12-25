---
name: Scale bar
num: 3311
shelf: science
code: T1288
section: microscopy-and-image-analysis
title: "Scale bar: add a calibrated scale bar to a microscope or SEM image"
summary: "Open a microscope, SEM or photo image, calibrate it with a known pixel size or by drawing over a known length, and burn in a scale bar of the right length. Choose position, colour, thickness, label and background box, then save the PNG at the original resolution."
status: live
ads: false
order: 3311
icon: ruler
works: offline
updated: 2026-12-06
related: [image-measure, particle-size-image, fluorescence-image-analyser, artefact-scale-tool, stack-projection]
sources:
  - "Scale bar length in pixels = bar length / pixel size. Pixel size from a drawn line = known length / line length in pixels. Automatic bars use the largest 1, 2 or 5 times a power of ten that fits in a fifth of the image width."
  - "Units: 1 um = 1000 nm = 10 000 angstrom; 1 mm = 1000 um (SI prefixes, BIPM SI Brochure)."
  - "The image is read on this page only and the PNG is saved at its original width and height."
flow:
  - { icon: image, label: "Image" }
  - { icon: ruler, label: "Calibrate" }
  - { icon: sliders, label: "Bar" }
  - { icon: download, label: "Save" }
---

## What it does

Journals and reports want a scale bar on every micrograph, not a magnification number that changes when the image is resized. This page adds one. Open the image, tell it how big a pixel is, and it draws a bar whose length in pixels is exactly the bar length divided by the pixel size, with the length written beside it. The picture is saved at its original resolution, so nothing is resampled.

You can calibrate in two ways: type the pixel size from the microscope software (for example 0.02 µm per pixel), or drag a line over something of known length (a printed scale bar, a grid square, a ruler in the photo) and type its length. The calibration used is always shown, with the field of view it implies, so you can check it. To measure things in the same image afterwards, open it in [[image-measure]], or use [[particle-size-image]] for particle sizes.

## How to use it

1. Open an image, or press **Use an example**.
2. Choose **I know the pixel size** and type it with its unit, or **Draw over a known length**, drag along the feature and type the length.
3. Leave **Bar length** empty for a round number about a fifth of the image wide, or type your own (and a unit).
4. Set the position, colour, thickness and label size, and tick **Box behind the bar** if the background is busy.
5. Press **Download PNG**.

## What each setting does

- **Pixel size / unit per pixel**: how much of the sample one pixel covers, in nm, µm, mm, cm, m or Å.
- **Bar length and bar unit**: leave the unit on Automatic and nanometre, micrometre and millimetre calibrations pick the unit that keeps the number between 1 and 1000 (so 500 nm, not 0.5 µm).
- **Thickness and label size**: in image pixels; automatic sizes scale with the picture.
- **Box behind the bar**: a semi-transparent box of the opposite colour for readability.
- **Write the length**: untick for a bar with no text.

## Worked example

An 800 x 600 pixel image at 0.02 µm per pixel covers 16 x 12 µm. A fifth of the width is 3.2 µm, so the automatic bar is 2 µm, which is 2 / 0.02 = 100 pixels. A typed 5 µm bar is 250 px; 500 nm is 25 px. If you instead draw a line of 400 pixels over a feature you know is 10 µm, the pixel size is 10 / 400 = 0.025 µm.

## FAQs

**Does the file keep its size?** Yes. The PNG has the same width and height as the image you opened.

**Does it change my pixel values?** Only where the bar and label are drawn. Keep your original file for measuring.

**What if the bar is wider than the image?** The page says so; choose a shorter bar.

**Can I open a TIFF?** If your browser can show it. Otherwise save it as PNG first (see [[image-resizer]]).

**Is the line I draw exact?** Hold Shift while dragging for a straight horizontal or vertical line, and fine tune the pixel length in the box.
