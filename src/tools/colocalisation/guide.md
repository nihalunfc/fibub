---
name: Colocalisation
num: 3408
shelf: science
code: T1348
section: microscopy-and-image-analysis
title: "Colocalisation: Pearson, Manders and Costes analysis of two fluorescence channels, free"
summary: "Measure how much two fluorescence channels overlap: Pearson's r, Spearman, Manders M1 and M2 with Costes automatic thresholds, Li's ICQ and a Costes randomisation test, with a scatter plot, merged overlay and CSV or PNG report."
status: live
ads: false
order: 3409
icon: sliders
works: offline
updated: 2026-12-07
related: [fluorescence-image-analyser, image-measure, image-stacker, stack-projection, spectral-unmixing]
sources:
  - "Definitions follow Fiji's Coloc 2 plugin: Pearson (Pearson 1896), Spearman rank correlation, Manders et al. 1993 (J Microsc 169:375), Li et al. 2004 (J Neurosci 24:4070) for the ICQ, and Costes et al. 2004 (Biophys J 86:3993) for the automatic threshold and block randomisation. Tests compare every number with NumPy and SciPy on a made-up pair of images."
  - "Possible difference from Fiji: the threshold search here is exact (every candidate level) rather than stepping down in fixed steps, so thresholds can differ slightly. Images are read on this page only and never uploaded."
flow:
  - { icon: image, label: "Channels" }
  - { icon: target, label: "Region" }
  - { icon: chart, label: "Measure" }
  - { icon: download, label: "Report" }
---

## What it does

Colocalisation asks whether two fluorescent labels sit in the same places. Open two channels (one colour picture, a TIFF with several channels, or two separate pictures), optionally draw a region such as one cell, subtract the background, and read off the standard numbers: **Pearson's r** (do the two intensities rise and fall together), **Spearman's rho** (the same on ranks), **Manders M1 and M2** (what share of each channel's light lies where the other channel is present), **Li's ICQ**, and the **Costes automatic thresholds** that decide what counts as signal. A randomisation test tells you whether the overlap could be chance. It is the everyday part of Fiji's Coloc 2 in a web page. After measuring, check the signal itself with [[fluorescence-image-analyser]] or take lengths and areas in [[image-measure]].

## How to use it

1. Press **Open image(s)** (select both files together for two single-channel pictures) or **Use an example**.
2. Choose which channel is Channel 1 and which is Channel 2.
3. Subtract the background: type a level, or press **Estimate background** to use the most common level.
4. Optionally pick Rectangle, Ellipse or Polygon and draw a region on the merged picture.
5. Read the table, look at the scatter plot, and press **Run randomisation** for the significance test.
6. Download the CSV or the PNG report.

## What each setting does

- **Background to subtract**: taken from every pixel, never below zero. Manders coefficients depend on it a lot.
- **Costes thresholds**: a line is fitted through the scatter plot, and the threshold is lowered until pixels below both thresholds have no correlation (r no longer above 0). Above them is signal.
- **Block size**: the size of the squares channel 2 is cut into for the randomisation. Use about the width of the point spread function in pixels.
- **Shuffles**: how many random rearrangements are tried (100 is typical).

## Worked example

The example has a blob present in both channels and four blobs present in only one, on a background of about 20. Pearson's r is 0.463 and Spearman's rho 0.422. Li's ICQ is 0.247. The Costes thresholds are 28 for channel 1 and 39.3 for channel 2, giving tM1 = 0.510 and tM2 = 0.770, and r below the thresholds is -0.010, close to the 0 the method aims for. The tests check the same quantities against NumPy and SciPy on another made-up pair of images.

## FAQs

**Does it match Fiji?** The definitions follow Coloc 2. The threshold search here tests every level, so thresholds can differ slightly from Fiji's stepped search; Pearson, Spearman, ICQ and Manders without thresholds should agree.

**What does P mean?** P is the share of shuffled images with a lower r than yours. 0.95 or more means the overlap is unlikely to be chance.

**Why is M1 equal to 1?** Without thresholds, any pixel above 0 in the other channel counts, so with noise everywhere M1 and M2 are 1. Use the Costes (tM) values, or subtract the background first.

**Are images uploaded?** No. Everything is read on your device.

**Do I need 16-bit images?** They give better thresholds; 8-bit PNG, JPEG and TIFF also work. Do not use images with saturated pixels or heavy JPEG compression for quantitative work.

**What microscope files can it open?** TIFF and BigTIFF (uncompressed, LZW, Deflate or PackBits; in strips or tiles), OME-TIFF with its metadata, Zeiss `.czi`, Nikon NIS-Elements `.nd2` and Leica LAS `.lif`, besides ordinary PNG, JPEG and WebP pictures. The pixel size, z spacing, time step, channel names and the channel, slice and time layout are read from the file where it has them. A file that holds several images, scenes or stage positions loads the first one, and a note next to the file's name says which one was loaded and what else the file holds; the same note tells you if resolution levels were skipped, mosaic tiles were stitched (and whether they overlap), other files of a multi-file OME-TIFF set are still needed, or an interrupted acquisition left gaps. Refused, with the reason shown: JPEG-compressed TIFF, JPEG XR or Zstd-compressed CZI, ND2 files saved with the old (before 2019) JPEG 2000 compression, lossy ND2, LIF tile scans, and files over about 2 GB (a browser cannot hold more in one piece, so crop or save fewer time points first). Every file is read on your device and nothing is uploaded.
