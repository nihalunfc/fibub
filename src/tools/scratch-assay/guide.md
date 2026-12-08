---
name: Wound healing
num: 3410
shelf: science
code: T1350
section: cell-biology-and-cell-culture
title: "Wound healing: scratch assay gap area, closure and migration rate from images, free"
summary: "Measure a scratch (wound healing) assay: it finds the cell-free gap in each image from its smooth texture, lets you correct it by hand, and gives gap area, mean width, percent closure against time 0 and the migration rate, with a plot and CSV."
status: live
ads: false
order: 3411
icon: sliders
works: offline
updated: 2026-12-07
related: [image-measure, cell-doubling-time, fluorescence-image-analyser, flow-gating, cell-tracker]
sources:
  - "Method: the gap is found from local texture, as in published wound-healing image tools (for example Suarez-Arnedo et al. 2020, PLoS ONE 15:e0232565, which uses local variance): the standard deviation of grey levels in a window is low in the empty scratch and high over cells. Threshold by Otsu's method (Otsu 1979) unless typed."
  - "Percent closure = (A0 - At) / A0 x 100; migration rate = minus the slope of a least-squares line through mean width against time. Tests compare the texture map, threshold, gap areas and fit with NumPy and SciPy on made-up images."
  - "Images are read on this page only and never uploaded."
flow:
  - { icon: image, label: "Images" }
  - { icon: target, label: "Find gap" }
  - { icon: pencil, label: "Correct" }
  - { icon: chart, label: "Closure" }
---

## What it does

In a scratch (wound healing) assay you scrape a line through a layer of cells and photograph it over time to see how fast the cells close the gap. Measuring the gap by hand in every picture is slow. This tool finds the gap automatically: cells make a busy texture, the empty scratch is smooth, so it marks the smooth region by the local spread of grey levels. You can adjust the window and threshold, add or remove regions by drawing polygons, and the tool gives the gap area, the mean width and the percent closure compared with the first image, plus the migration rate from a straight-line fit and a plot. To check the cell side of the experiment use [[cell-doubling-time]]; to measure single distances in a picture use [[image-measure]].

## How to use it

1. Press **Open images** and choose all the pictures in time order (names such as scratch_00h, scratch_06h sort correctly), or one multi-page TIFF. Or press **Use an example**.
2. Say which way the scratch runs, enter the **pixel size** and the **time between images** (you can also type each image's own time in the table).
3. Look at the red gap on each image with the slider. Adjust the **texture window**, **threshold** and **ignore bits smaller than** until it fits.
4. To fix a spot, choose **Add to gap** or **Remove from gap**, tap the corners and press **Close region**.
5. Read the table, the closure plot and the migration rate. Download the CSV or the plot.

## What each setting does

- **Texture window**: the radius in pixels of the area whose spread of grey levels is measured. Bigger gives smoother edges but shrinks the gap by about that radius at each edge.
- **Threshold**: gap pixels have a spread below it. Automatic uses Otsu's method for each image; "from image 1" keeps one threshold for the whole series, which is fairer when lighting is the same.
- **Ignore bits smaller than**: removes specks of smooth area among cells and specks of cell inside the gap.
- **Keep only the largest gap**: drops other smooth patches.

## Worked example

The example has five images, 220 x 160 pixels, 2 micrometres per pixel, 6 hours apart. The true gap is 100, 78, 56, 34 and 14 pixels wide; the tool finds 95.8, 73.7, 51.9, 30.3 and 12.3 (the texture window trims a few pixels at each edge). Closure comes out at 0, 23.1, 45.8, 68.4 and 87.2 percent, and the mean width falls at 7.01 micrometres per hour (R squared 0.9986), close to the true 7.17.

## FAQs

**Why is the gap a little narrower than I see?** The texture window reaches into the cells at the edge. Use a smaller window, or the same settings for every image so the bias is the same.

**Can it handle uneven lighting or debris?** Use the correction tools, or raise the minimum size. Very uneven images may need a typed threshold.

**What is the migration rate?** How fast the mean gap width shrinks per unit time. Divide by 2 for the speed of each edge.

**Are images uploaded?** No. Everything stays on your device.

**Does closure count cell growth?** Yes: it measures the gap only, so proliferation and migration both close it. Use a proliferation block or short assays when you need migration alone.

**What microscope files can it open?** TIFF and BigTIFF (uncompressed, LZW, Deflate or PackBits; in strips or tiles), OME-TIFF with its metadata, Zeiss `.czi`, Nikon NIS-Elements `.nd2` and Leica LAS `.lif`, besides ordinary PNG, JPEG and WebP pictures. The pixel size, z spacing, time step, channel names and the channel, slice and time layout are read from the file where it has them. A file that holds several images, scenes or stage positions loads the first one, and a note next to the file's name says which one was loaded and what else the file holds; the same note tells you if resolution levels were skipped, mosaic tiles were stitched (and whether they overlap), other files of a multi-file OME-TIFF set are still needed, or an interrupted acquisition left gaps. Refused, with the reason shown: JPEG-compressed TIFF, JPEG XR or Zstd-compressed CZI, ND2 files saved with the old (before 2019) JPEG 2000 compression, lossy ND2, LIF tile scans, and files over about 2 GB (a browser cannot hold more in one piece, so crop or save fewer time points first). Every file is read on your device and nothing is uploaded.
