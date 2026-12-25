---
name: Stack projection
num: 3411
shelf: science
code: T1351
section: microscopy-and-image-analysis
title: "Stack projection: max, mean, sum and SD intensity projections of a TIFF z-stack, free"
summary: "Open a multi-page TIFF z-stack and make a maximum, average, sum, minimum or standard-deviation projection over the slices you choose. Merge up to four channels in false colours with their own brightness range, look at orthogonal views and save a PNG or a 16-bit TIFF."
status: live
ads: false
order: 3412
icon: sliders
works: offline
updated: 2026-12-07
related: [image-stacker, add-scale-bar, colocalisation, fluorescence-image-analyser]
sources:
  - "Projection types follow ImageJ's Z Project (Schneider CA, Rasband WS, Eliceiri KW. Nature Methods 2012;9:671-675): maximum, minimum, average, sum and standard deviation with n - 1 in the divisor. Tests compare every projection with NumPy (max, min, mean, sum, std with ddof=1) on a made-up stack and on 16-bit TIFFs written by tifffile."
  - "Colour merge: each channel is scaled from its minimum to its maximum, tinted and added, and the total is clipped at full brightness, as in an ImageJ composite image. Files are read on this page only and never uploaded."
flow:
  - { icon: image, label: "Open stack" }
  - { icon: sliders, label: "Project" }
  - { icon: eye, label: "Colour" }
  - { icon: download, label: "Save" }
---

## What it does

A z-stack is a pile of pictures taken at different focus depths. A **projection** squashes the pile into one picture by looking down through it: a maximum projection keeps the brightest value at every pixel, so every in-focus bright structure shows at once; an average smooths noise; a sum adds up all the light; a minimum shows dark holes; and a standard-deviation projection lights up whatever changes through the stack. This tool does the "Image > Stacks > Z Project" job of ImageJ in a web page, for the slices you choose.

You can also split the stack into up to four channels, give each a false colour (green, magenta, cyan, yellow, red, blue or grey) and its own brightness range, and see the merged picture. Tick **Orthogonal views** and click the picture to see the stack from the side along that row and column. Save the picture as a PNG or the numbers as a 16-bit TIFF. To measure what you have made, open it in [[image-measure]], and use [[colocalisation]] to compare two channels or [[add-scale-bar]] to put a calibrated bar on a figure.

## How to use it

1. Press **Open TIFF or pictures** and choose a multi-page TIFF (or several pictures, one per slice), or press **Use an example**.
2. If the file has several channels, set **Channels in the file** and the **Plane order**. ImageJ saves the channels of one slice next to each other (channels alternate); some microscopes save all of channel 1, then all of channel 2.
3. Pick the **Projection** and the **First slice** and **Last slice**.
4. Adjust the colour and the Min and Max of each channel. **Auto** sets them to the 0.1 to 99.9 percent range of the data.
5. Download the PNG, or the TIFF of one channel.

## What each setting does

- **Maximum / Average / Sum / Minimum**: the largest, mean, total or smallest value at each pixel through the chosen slices.
- **Standard deviation**: the sample standard deviation (n - 1) at each pixel, like ImageJ.
- **Min and Max**: the brightness range shown. Values at or below Min are black, at or above Max are full colour. This changes only what you see, never the saved TIFF.
- **One slice**: shows a single slice with the slider, to find which slices to project.
- **Pixel size**: read from the TIFF when it is there; typed values are also saved in the TIFF and used for the scale bar and the side views' spacing.

## Worked example

The example has two channels of 96 x 96 pixels and 9 slices. In channel 1 the brightest pixel of slice 1 alone is 2213; the maximum projection of slices 1 to 3 reaches 3637; and the maximum projection of all 9 slices reaches 5606. The average projection of all 9 slices peaks at 2121.9 and the sum at 19097. The tests check every projection type against NumPy on a stack of 7 slices.

## FAQs

**Which projection should I use?** Maximum for a picture of bright structures, average for a less noisy view, sum to compare total light, standard deviation to find movement.

**Why is my TIFF 32-bit?** Averages and standard deviations have decimals, so they cannot be stored as whole 16-bit numbers without rounding. Maximum and minimum of 16-bit data stay 16-bit.

**Are files uploaded?** No. Everything is read on your device and works offline once the page is open.

**What files can it read?** Microscope files: Zeiss `.czi`, Nikon NIS-Elements `.nd2` and Leica LAS `.lif` open too, with the pixel size, z spacing, time step, channel names and the channel, slice and time layout read from the file where it has them. TIFF and BigTIFF (files over 4 GB, extensions .tif, .tiff, .btf, .tf8), uncompressed or LZW, Deflate or PackBits, in strips or tiles, 8, 16 and 32-bit, many pages, ImageJ stacks, and OME-TIFF (the pixel size, z spacing, frame interval, channel names and the order of channels, slices and time points are read from its OME-XML); plus PNG, JPEG and WebP pictures. A TIFF stored with JPEG, JPEG 2000 or LERC compression is refused with its name, so save it uncompressed or with LZW or Deflate; the same goes for JPEG XR or Zstd-compressed CZI, ND2 saved with the old (before 2019) JPEG 2000 compression, lossy ND2 and LIF tile scans. A file that holds a pyramid (several resolution levels) loads its full-size level. A file with several images, scenes or stage positions (OME-TIFF, CZI, ND2, LIF) loads the first, and a note next to the file's name says which one was loaded, what else the file holds, and whether levels were skipped, mosaic tiles stitched, other files of a multi-file OME-TIFF set are still needed or an interrupted acquisition left gaps. A browser can read about 2 GB from one file, so a larger file needs cropping or fewer time points first. Every file is read on your device and nothing is uploaded.

**Can it do time series?** Open them as a stack and project the frames you want; the tool does not know the difference between z and time.
