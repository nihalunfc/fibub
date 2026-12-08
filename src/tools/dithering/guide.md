---
name: Dithering
num: 4259
shelf: science
code: T1959
section: computer-science
title: "Dithering: turn a grey picture into black and white or a few colours"
summary: "Dither a picture into 2 or a few colours with threshold, random, Bayer, blue noise, Floyd-Steinberg, Atkinson, Jarvis and Stucki. See error weights, the blurred comparison and a one-row slice."
status: live
ads: false
order: 4259
icon: sliders
works: offline
updated: 2026-12-08
related: [image-fourier, entropy-calculator, huffman-coding, image-stacker, fourier-visualiser, raster-graphics, jpeg-compression]
sources:
  - "Floyd-Steinberg: Floyd, R. W. and Steinberg, L. (1976), An adaptive algorithm for spatial grey scale, Proceedings of the Society for Information Display 17(2), 75-77."
  - "Jarvis-Judice-Ninke: Jarvis, J. F., Judice, C. N. and Ninke, W. H. (1976), A survey of techniques for the display of continuous tone pictures on bilevel displays, Computer Graphics and Image Processing 5, 13-40."
  - "Bayer ordered dither: Bayer, B. E. (1973), An optimum method for two-level rendition of continuous-tone pictures, IEEE International Conference on Communications. Blue-noise masks by void-and-cluster: Ulichney, R. (1993), The void-and-cluster method for dither array generation, SPIE 1913. Stucki: Stucki, P. (1981), MECCA, IBM Research Report RZ 1060."
  - "Checked in tests/eqviz2/dithering.mjs: kernel weights sum to 16/16, 48/48, 42/42 and 6/8, the Bayer 2, 4 and 8 matrices, Bayer 4x4 giving exactly 50% and 25% white on flat greys, Floyd-Steinberg keeping the mean, Atkinson clipping 0.9 to white, a blue-noise mask that is a permutation and more even than white noise, and sRGB to linear light conversion. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick picture" }
  - { icon: chart, label: "Pick method" }
  - { icon: curve, label: "Compare" }
  - { icon: check, label: "Download" }
---
## What it does

**Dithering** shows many shades with very few colours by mixing dots of the colours you have. A newspaper photo, an old Game Boy screen and a receipt printer all do it. With only black and white, a 50% grey is a pattern of half black and half white dots; step back and your eye averages them to grey. This tool turns a grey picture into 2, 4 or 8 greys, four CGA colours, or any list of colours you type, using ten methods from plain thresholding to error diffusion.

Choose a picture (a ramp, a shaded ball, a photo-like scene, one flat grey, or open your own, which is read on this device and never uploaded), a method and a palette. You see the original, the dithered picture and a blurred copy that imitates looking from far away. Below are the numbers: the change in average light, the typical difference after blurring, the weights that carry the error to neighbours, the threshold pattern for ordered methods, one row of the picture as a graph, and a table of all ten methods side by side. Three examples are marked **broken**: worms on flat greys, a palette with the wrong colours, and a palette that stops short of white. Next steps: look at the frequencies of a picture with [[image-fourier]] or the information in it with [[entropy-calculator]].

## How to use it

1. Pick an example or choose a picture, method and colours.
2. Compare the dithered and blurred pictures with the original. The blurred one is what you would see from across a room.
3. Read the verdict line and the facts: mean error (0 is perfect) and blurred error (lower is better).
4. Look at "How it decides" to see the error weights or the threshold pattern.
5. Slide the row to see the picture and its dots as a graph, then check the table to see which method wins.
6. Download the PNG, at actual size or three times larger.

## What each setting does

- **Threshold**: nearest colour, nothing more. **Random**: add noise first. **Bayer 2, 4, 8**: compare with a fixed repeating pattern. **Blue noise**: compare with an evenly spread random pattern.
- **Floyd-Steinberg, Atkinson, Jarvis-Judice-Ninke, Stucki**: decide a dot, then push the leftover error onto pixels not yet decided. Atkinson passes on only 3/4 of it.
- **Serpentine scan**: alternate the scan direction on each line, which breaks up straight worm patterns.
- **Linear light**: count brightness the way light adds up, not the way pixel values are stored. Untick it to see why simple code looks too bright.
- **Blur**: the size of the "from far" blur, in pixels.

## Worked example

The grey ramp at 160 px in black and white with Floyd-Steinberg keeps the average light to within 0.04%, and after a 2 px blur it differs from the original by only 0.98%. Plain threshold, on the same ramp, differs by 22.7%: it just cuts the ramp in two. A Bayer 4x4 pattern on a flat 25% grey turns on exactly 4 pixels in every 16.

## FAQs

**Which method is best?** For smooth photos error diffusion (Floyd-Steinberg or Stucki) usually has the lowest blurred error. Ordered and blue-noise methods are steadier on animation because a still area stays still. Atkinson looks crisp but clips darks and lights.

**Why does my flat grey show worms?** Error diffusion on a flat area can fall into repeating lines. Try serpentine, a wider kernel or blue noise.

**Why is the colour wrong with black and red?** The mix of black and red dots can only average to dark red, never a neutral grey. A palette needs colours whose mixtures reach the colours you want.

**Is my picture uploaded?** No. It is read and resized on your device.
