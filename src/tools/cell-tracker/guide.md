---
name: Cell tracker
num: 4006
shelf: science
code: T1706
section: microscopy-and-image-analysis
title: "Cell tracker: particle and cell tracking with MSD and diffusion (free)"
summary: "Open an image sequence, a multi-page TIFF or a short video, find the spots, link them into tracks and get speed, straightness, MSD, diffusion coefficient and a trajectory plot. Everything stays in your browser."
status: live
ads: false
order: 4006
icon: sliders
works: offline
updated: 2026-12-08
related: [scratch-assay, image-measure, kymograph-maker, calcium-imaging-dff, fluorescence-image-analyser]
sources:
  - "Linking by linear assignment (the Hungarian algorithm), with track ends, starts and gap closing as extra choices: Jaqaman K et al. 2008, Robust single-particle tracking in live-cell time-lapse sequences, Nature Methods 5:695-702. The assignment solver was checked against scipy.optimize.linear_sum_assignment."
  - "Spot detection by the Laplacian of Gaussian (scale-normalised, sigma = radius / sqrt 2) or the difference of Gaussians, as used in TrackMate (Tinevez JY et al. 2017, Methods 115:80-90); the blur and sub-pixel peak position were checked against scipy.ndimage."
  - "Mean squared displacement and the anomalous exponent: MSD(tau) = 4 D tau^alpha in two dimensions (Saxton MJ, Jacobson K 1997, Annual Review of Biophysics and Biomolecular Structure 26:373). Fits checked against numpy.polyfit. Drawings are fibub's own."
flow:
  - { icon: image, label: "Open" }
  - { icon: sliders, label: "Detect" }
  - { icon: curve, label: "Track" }
  - { icon: download, label: "Save" }
---

## What it does

This tool follows moving spots through a time-lapse: cells, beads, vesicles, bacteria or fluorescent particles. It finds the spots in every frame, joins them from frame to frame into tracks, and measures how each one moves. It covers the everyday jobs people open TrackMate in Fiji for, but runs on a web page: no install, and your pictures are never uploaded.

For every track you get the speed, the net distance, the straightness (net distance divided by path length: 1 is a straight line, near 0 is wandering), the exponent alpha and a diffusion coefficient D from the mean squared displacement (MSD). All tracks together give an MSD curve and a plot of every trajectory from a common origin, the usual "rose" of a migration experiment. If you are measuring a wound closing rather than single cells, use [[scratch-assay]]; to see motion along a line use [[kymograph-maker]], and for sizes and intensities of the same spots use [[image-measure]].

![The last frame of the example with every track drawn on it](/guides/cell-tracker/tracks.png)

*The example: 14 particles over 30 frames. Each coloured line is one track.*

Privacy: your images and video are read in this page only. Nothing is uploaded and nothing is stored.

## How to use it

1. Press "Use the example" to see a result straight away, or open your own frames: several PNG or JPEG pictures (they are put in name order), one multi-page TIFF, or a short video, which is sampled at the number of frames per second you choose.
2. Set the spot diameter in pixels (the size of one spot in the picture), choose how to find spots, and set the threshold. The picture shows the spots as circles; adjust until each real spot has one circle.
3. Set the largest move between frames, in pixels. It should be a bit more than the fastest spot moves in one frame, and less than half the distance between neighbours.
4. Type the pixel size and the time between frames so speeds and diffusion come out in real units. A TIFF saved by ImageJ fills them in for you.
5. Drag the frame slider or press Play to check the tracks, then download the tracks, spots or MSD as CSV, or the pictures as PNG.

## What each setting does

- **How to find spots**: LoG (Laplacian of Gaussian) is the best all-round choice for round spots. DoG (difference of Gaussians) is a faster approximation. "Threshold + connected pieces" keeps every group of bright pixels above a grey level (leave it empty for Otsu's automatic level) and uses their brightness-weighted centre.
- **Spot diameter**: the blur is matched to this size, so spots of about this width stand out most.
- **Threshold**: for LoG and DoG, how many times the background noise a spot must stand out (5 to 8 is usual).
- **Bright on dark / dark on bright**: which kind of spot to look for.
- **Largest move between frames**: spots farther apart than this are never joined.
- **Close gaps**: if a spot vanishes for 1 or 2 frames and appears again nearby, the two pieces are joined into one track.
- **Shortest track**: shorter tracks are dropped.
- **Remove common drift**: subtracts the average step of all tracks in every frame, so the stage or the whole sample drifting does not count as motion.

## How the numbers are worked out

Spots in neighbouring frames are matched all at once by the Hungarian algorithm, which finds the pairing with the smallest total squared distance. Every spot may also stay unmatched (a track ends or starts) at a cost just above the largest allowed move, so a far-away spot is not forced into a bad pair. A second round of the same matching joins track ends to later track starts across gaps.

The MSD at lag tau is the average of the squared distance between positions that are tau apart in time, over all such pairs on the track. For motion in a plane, free diffusion gives MSD = 4 D tau. A straight line through the log-log points gives alpha: about 1 for free diffusion, above 1 when something pushes the particle (flow, drift, motor-driven transport) and below 1 when it is confined or crowded. Each track uses a quarter of its lags, at least 3, because the MSD at long lags is based on few pairs and is noisy; tracks of fewer than 5 spots get no fit.

## Worked example

The example is made in your browser: 14 Gaussian spots on a noisy background move for 30 frames, each step a random draw with a standard deviation of 1.2 pixels per axis, plus a small steady drift, and every third particle also moves steadily. With a pixel size of 0.5 µm and 2 s between frames the tool finds all 14 particles in each frame (419 spots in total), links every one into a single track, and reports a median speed of 0.439 µm/s, a median straightness of 0.471, a median D of 0.227 µm²/s and a median alpha of 1.32. The mean MSD of all tracks gives D = 0.414 µm²/s and alpha = 1.58; both are above the free value (a step of 1.2 px per axis would give D = 1.2² × 0.25 / (2 × 2) = 0.09 µm²/s and alpha = 1) because the example has drift and steadily moving particles. Tick "Remove common drift" and the all-tracks D falls to 0.148 µm²/s and alpha to 1.21; what is left is the steadily moving third of the particles. The checks for this tool use the same code on a drift-free version: 10 particles with 1 pixel steps are all tracked correctly and the ensemble D comes out at the exact 0.0625 µm²/s within 0.012.

![Mean squared displacement of the example on log-log axes](/guides/cell-tracker/msd.png)

*The MSD of the example rises faster than a straight line of slope 1 because of drift.*

## What it does not do

TrackMate also tracks splitting and merging objects (cell division), reads multi-channel and 3-D (z-stack) data, has many more detectors, and measures shape and intensity along each track. This tool is 2-D, one grey channel, and links with straight-line distances only. Colour pictures are turned to grey; for TIFF stacks with several channels, only the first channel in each plane is used.

## FAQs

**My spots are found but the tracks are broken.** Raise the largest move between frames, or the gap closing. Make sure the frames are in time order: file names with numbers (frame2 before frame10) are sorted naturally.

**The tracks jump between two close cells.** Lower the largest move. If cells touch, there is no way to tell them apart without a model of their shape.

**What is a good threshold?** Look at the circles on the first frame. If noise gets circles, raise it; if a real spot has none, lower it.

**Can I use the speed in physical units?** Yes, once the pixel size and frame interval are right. They come from your microscope settings, not from the pictures.

**Is anything sent anywhere?** No. See the privacy line above: the work happens on this page and works offline once it has loaded.
