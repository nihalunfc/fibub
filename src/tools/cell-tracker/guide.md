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
  - "3-D detection and linking, intensity per channel and division and merge events follow TrackMate (Tinevez JY et al. 2017, Methods 115:80-90) and Jaqaman et al. 2008, where splitting and merging are extra assignment choices; here they use distance only. In 3-D, MSD = 6 D tau. The 3-D blur, LoG, ball and shell intensities, MSD and matching were checked against numpy and scipy (tests/research2/cell-tracker3d.mjs), the division against a generator with a known mother and daughters."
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
4. Type the pixel size and the time between frames so speeds and diffusion come out in real units. A TIFF saved by ImageJ fills them in for you. **The unit of the interval is the one you type in the little box beside it, and nothing else sets it**: every speed, diffusion coefficient and duration on the page is labelled with that unit, so "2" with "min" in the box means two minutes a frame and speeds in µm/min. A line under the box repeats what you have set. When a file gives the interval, every reader on this page hands it over in seconds, so the box is set to "s" for you and a note says so — that way a unit left over from an earlier file cannot quietly relabel the numbers. If you leave the box empty the page says "time unit" rather than guessing.
5. Drag the frame slider or press Play to check the tracks, then download the tracks, spots or MSD as CSV, or the pictures as PNG.

For a z-stack movie, several colours or a dividing cell, see "3-D, several channels and division" below; none of it changes the 2-D steps above.

## What each setting does

- **How to find spots**: LoG (Laplacian of Gaussian) is the best all-round choice for round spots. DoG (difference of Gaussians) is a faster approximation. "Threshold + connected pieces" keeps every group of bright pixels above a grey level (leave it empty for Otsu's automatic level) and uses their brightness-weighted centre.
- **Spot diameter**: the blur is matched to this size, so spots of about this width stand out most.
- **Threshold**: for LoG and DoG, how many times the background noise a spot must stand out (5 to 8 is usual).
- **Bright on dark / dark on bright**: which kind of spot to look for.
- **Largest move between frames**: spots farther apart than this are never joined.
- **Close gaps**: if a spot vanishes for 1 or 2 frames and appears again nearby, the two pieces are joined into one track.
- **Shortest track**: shorter tracks are dropped.
- **Remove common drift**: subtracts the average step of all tracks in every frame, so the stage or the whole sample drifting does not count as motion.

## 3-D, several channels and division

Open a multi-page TIFF (or several pictures) and three boxes appear under the open buttons: how many **channels** the file has, how many **z-slices per time point**, and the **order of the planes** (channel, then slice, then time is what ImageJ writes; the other choice is slice, then channel, then time). With 1 channel and 1 slice, which is the default, every plane is one frame of a 2-D movie exactly as before. A TIFF saved by ImageJ as a hyperstack with several time points fills the boxes in for you, and the z step too. "Use the 3-D example" shows a two-channel z-stack movie made in your browser.

- **3-D tracking.** With more than one slice, spots are found in the whole stack of each time point with a 3-D Laplacian of Gaussian (or DoG, or a threshold with 3-D connected pieces). The spot diameter is the size in real space: the blur along z is the diameter in pixels times the pixel size, divided by the distance between slices, so a round cell gives one peak even when the slices are farther apart than the pixels. Spots are linked in 3-D with the same best-overall matching and gap closing; "largest move" is a distance in pixels in which z is stretched by the slice distance over the pixel size. Speed, net distance and straightness use all three directions, MSD = 6 D τ, and drift removal subtracts the average step in x, y and z.
- **Looking at it.** The picture shows the maximum projection of all slices, or one slice you choose, with tracks and spots coloured by depth (colour bar under the picture) or by track. A second plot shows the depth of every track against time.
- **Channels.** "Find spots in channel" picks the channel used for finding spots. The other channels are measured at every spot of every track: the mean inside a ball the size of a spot, less (if ticked) the median of a shell from 1.5 to 2.5 radii around it. The "Intensity along the tracks" section plots each channel against time and the ratio of any two channels for one track or for all, and the intensity CSV has one row per spot with all channels and the ratio.
- **Two channels moving together.** "Also track channel" finds and links spots in a second channel on its own. For each track in the first channel the table lists the track in the second that stays closest, the share of the frames they have in common in which they are within the distance you set, and the text above the table gives how many agree in at least 80 % of the frames and how well their step directions match (cosine of the angle: 1 = same way, 0 = unrelated). It says "moving together", not "bound together": two things can travel side by side without touching.
- **Division and merging.** Tick "Allow cells to divide and merge". If a new track starts within the distance you set of a spot in the middle of another track, and that other track goes on in the same frame, the mother is cut at that spot and the track list shows the mother with two children, in the Parent and Children columns, the events list and the CSV. The mirror case (a track that ends next to the middle of another) is a merge of two parents into one child. Each mother spot takes at most one extra child, the best overall match is used, and both pieces must be at least as long as "shortest track". This is a simple rule on distance only: cells that crowd together can be joined to the wrong mother, so look at the events list. It does not use size or brightness to decide.

## How the numbers are worked out

Spots in neighbouring frames are matched all at once by the Hungarian algorithm, which finds the pairing with the smallest total squared distance. Every spot may also stay unmatched (a track ends or starts) at a cost just above the largest allowed move, so a far-away spot is not forced into a bad pair. A second round of the same matching joins track ends to later track starts across gaps.

The MSD at lag tau is the average of the squared distance between positions that are tau apart in time, over all such pairs on the track. For motion in a plane, free diffusion gives MSD = 4 D tau. A straight line through the log-log points gives alpha: about 1 for free diffusion, above 1 when something pushes the particle (flow, drift, motor-driven transport) and below 1 when it is confined or crowded. Each track uses a quarter of its lags, at least 3, because the MSD at long lags is based on few pairs and is noisy; tracks of fewer than 5 spots get no fit.

## Worked example

The example is made in your browser: 14 Gaussian spots on a noisy background move for 30 frames, each step a random draw with a standard deviation of 1.2 pixels per axis, plus a small steady drift, and every third particle also moves steadily. With a pixel size of 0.5 µm and 2 s between frames the tool finds all 14 particles in each frame (419 spots in total), links every one into a single track, and reports a median speed of 0.439 µm/s, a median straightness of 0.471, a median D of 0.227 µm²/s and a median alpha of 1.32. The mean MSD of all tracks gives D = 0.414 µm²/s and alpha = 1.58; both are above the free value (a step of 1.2 px per axis would give D = 1.2² × 0.25 / (2 × 2) = 0.09 µm²/s and alpha = 1) because the example has drift and steadily moving particles. Tick "Remove common drift" and the all-tracks D falls to 0.148 µm²/s and alpha to 1.21; what is left is the steadily moving third of the particles. The checks for this tool use the same code on a drift-free version: 10 particles with 1 pixel steps are all tracked correctly and the ensemble D comes out at the exact 0.0625 µm²/s within 0.012.

![Mean squared displacement of the example on log-log axes](/guides/cell-tracker/msd.png)

*The MSD of the example rises faster than a straight line of slope 1 because of drift.*

## What it does not do

TrackMate has many more detectors and measures shape as well as intensity along each track. This tool finds round blobs only (no shape or size tracking), links with straight-line distances, and decides divisions by distance alone. Colour pictures are turned to grey, and a video is one grey channel. Files other than TIFF, PNG, JPEG, WebP and browser-readable video (for example ND2, CZI, LIF, OME-TIFF with its own plane table) are not read: save them as a TIFF hyperstack first. The planes are taken in the order you pick, so check the numbers of channels and slices against your acquisition; ImageJ's header is trusted only when it gives more than one time point. In 3-D the same pixel size and slice distance unit are assumed, and the MSD assumes motion in three dimensions even when a cell is confined to a thin layer. Tracking is limited to 40 million voxels per time point and 150 million in all.

## FAQs

**My spots are found but the tracks are broken.** Raise the largest move between frames, or the gap closing. Make sure the frames are in time order: file names with numbers (frame2 before frame10) are sorted naturally.

**The tracks jump between two close cells.** Lower the largest move. If cells touch, there is no way to tell them apart without a model of their shape.

**What is a good threshold?** Look at the circles on the first frame. If noise gets circles, raise it; if a real spot has none, lower it.

**Can I use the speed in physical units?** Yes, once the pixel size and frame interval are right. They come from your microscope settings, not from the pictures.

**Why does a 3-D track seem too far to link?** The largest move is in pixels with z stretched by the distance between slices over the pixel size. If slices are 2 µm apart and pixels 0.5 µm, one slice counts as 4 pixels.

**My cells divide but the daughters are not linked to the mother.** Tick "Allow cells to divide and merge" and set the distance to a little more than the daughters sit from the mother in the frame after division. Daughters shorter than "shortest track" are dropped.

**Is anything sent anywhere?** No. See the privacy line above: the work happens on this page and works offline once it has loaded.

**What microscope files can it open?** TIFF and BigTIFF (uncompressed, LZW, Deflate or PackBits; in strips or tiles), OME-TIFF with its metadata, Zeiss `.czi`, Nikon NIS-Elements `.nd2` and Leica LAS `.lif`, besides ordinary PNG, JPEG and WebP pictures. The pixel size, z spacing, time step, channel names and the channel, slice and time layout are read from the file where it has them. A file that holds several images, scenes or stage positions loads the first one, and a note next to the file's name says which one was loaded and what else the file holds; the same note tells you if resolution levels were skipped, mosaic tiles were stitched (and whether they overlap), other files of a multi-file OME-TIFF set are still needed, or an interrupted acquisition left gaps. Refused, with the reason shown: JPEG-compressed TIFF, JPEG XR or Zstd-compressed CZI, ND2 files saved with the old (before 2019) JPEG 2000 compression, lossy ND2, LIF tile scans, and files over about 2 GB (a browser cannot hold more in one piece, so crop or save fewer time points first). Every file is read on your device and nothing is uploaded.
