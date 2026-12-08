---
name: Kymograph maker
num: 3409
shelf: science
code: T1349
section: microscopy-and-image-analysis
title: "Kymograph maker: make a kymograph from a TIFF stack or video and measure speeds, free"
summary: "Turn a time-lapse TIFF stack, short video or set of frames into a kymograph along a straight or segmented line (1 to 9 pixels wide), then draw on it to read velocities in your own units. Export PNG and CSV."
status: live
ads: false
order: 3410
icon: sliders
works: offline
updated: 2026-12-07
related: [image-measure, video-motion-tracker, calcium-imaging-dff, stack-projection]
sources:
  - "A kymograph is the intensity along a line, one row per frame (as in ImageJ's KymoResliceWide and Multi Kymograph plugins). Samples are taken every pixel of path length with bilinear interpolation; a width of w averages w parallel lines across the path. Speed = (distance in pixels x pixel size) / (frames x time per frame). Tests compare the kymograph with scipy.ndimage.map_coordinates on a made-up stack."
  - "Videos are read by seeking to each frame time in your browser, so the frame times are the ones you set, not the video file's own. Nothing is uploaded."
flow:
  - { icon: play, label: "Open" }
  - { icon: pencil, label: "Draw line" }
  - { icon: curve, label: "Kymograph" }
  - { icon: ruler, label: "Speeds" }
---

## What it does

A kymograph shows movement along a path as a picture. Take a line through a time-lapse, read the brightness along it in every frame, and stack those rows one under another: distance runs across, time runs down. A particle moving at steady speed becomes a straight diagonal streak, a stationary one a vertical streak, and the slope of a streak is its speed. This is the job of ImageJ's kymograph plugins, for vesicles, mitochondria, motor proteins, waves and growing tips.

Open a multi-page TIFF stack, a short video, or a set of numbered pictures, draw a straight or segmented line along the path, and the kymograph appears at once. Then drag along any streak to get its speed in your units. If you want to turn the movement into per-cell numbers instead, use [[video-motion-tracker]]; for brightness changes over time in regions use [[calcium-imaging-dff]]; and measure single frames with [[image-measure]].

## How to use it

1. Press **Open TIFF stack, video or frames**, or **Use an example**. For a video choose first how many frames per second to read.
2. Enter the **pixel size** and the **time per frame** (a TIFF written by ImageJ fills them in).
3. Pick Straight line (drag) or Segmented line (tap points, then Finish line) and draw along the path, in the direction you want distance to increase.
4. Choose a line width: wider lines average more pixels across the path and give a cleaner kymograph.
5. On the kymograph, drag along each streak. The table lists each line's distance, time and speed.
6. Download the PNG, the speeds as CSV, or the whole kymograph as a CSV matrix.

## What each setting does

- **Line width**: the number of parallel one-pixel lines averaged across the path.
- **Pixel size and time per frame**: turn pixels and frames into your units. Speeds are always in the units you typed.
- **Display min and max**: contrast of the kymograph only, not the numbers.
- **Frames per second to read** (videos): how often to take a frame from the video.

## Worked example

The example has 80 frames of 140 x 60 pixels with a pixel size of 0.5 micrometres and 2 seconds per frame. One spot moves right at 1.5 pixels per frame: 1.5 x 0.5 / 2 = 0.375 micrometres per second. Draw a line along the middle from left to right, then drag along the rising streak from the top-left to the bottom-right and the table shows about 0.375. The other spot moves left at 1 pixel per frame, 0.25 micrometres per second, with a negative sign when you drag in the direction of travel along the line.

## FAQs

**Which direction is positive?** Distance increases from where you started the line, so a streak that leans right as time goes down has a positive speed.

**Why is my video kymograph slightly off?** The tool uses the frame rate you chose, not the video's own timing. Use a TIFF stack for exact timing.

**Can it follow a curved path?** Yes, with the segmented line. Samples are one pixel apart along the path and bends are averaged.

**Are files uploaded?** No. Everything stays on your device.

**What about very large stacks?** They are held in memory, so use a few hundred megapixels at most; crop or reduce the stack first for larger sets.

**What microscope files can it open?** TIFF and BigTIFF (uncompressed, LZW, Deflate or PackBits; in strips or tiles), OME-TIFF with its metadata, Zeiss `.czi`, Nikon NIS-Elements `.nd2` and Leica LAS `.lif`, besides ordinary PNG, JPEG and WebP pictures. The pixel size, z spacing, time step, channel names and the channel, slice and time layout are read from the file where it has them. A file that holds several images, scenes or stage positions loads the first one, and a note next to the file's name says which one was loaded and what else the file holds; the same note tells you if resolution levels were skipped, mosaic tiles were stitched (and whether they overlap), other files of a multi-file OME-TIFF set are still needed, or an interrupted acquisition left gaps. Refused, with the reason shown: JPEG-compressed TIFF, JPEG XR or Zstd-compressed CZI, ND2 files saved with the old (before 2019) JPEG 2000 compression, lossy ND2, LIF tile scans, and files over about 2 GB (a browser cannot hold more in one piece, so crop or save fewer time points first). Every file is read on your device and nothing is uploaded.
