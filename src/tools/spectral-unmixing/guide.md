---
name: Spectral unmixing
num: 4187
shelf: science
code: T1887
section: microscopy-and-image-analysis
title: "Spectral unmixing: linear unmixing of fluorophore images and spectra online"
summary: "Separate overlapping fluorophores or spectral components: open channel images or paste spectra, add reference spectra, and unmix per pixel with optional non-negativity, residual image and crosstalk matrix."
status: live
ads: false
order: 4187
icon: sliders
works: offline
updated: 2026-12-08
related: [colocalisation, fluorescence-image-analyser, image-deconvolution, spectrum-peak-fitter]
sources:
  - "Linear unmixing: Zimmermann T, Rietdorf J, Pepperkok R (2003) Spectral imaging and its applications in live cell microscopy. FEBS Letters 546:87; Dickinson ME, Bearman G, Tille S, Lansford R, Fraser SE (2001) Multi-spectral imaging and linear unmixing add a whole new dimension to laser scanning fluorescence microscopy. BioTechniques 31:1272. Non-negative least squares: Lawson CL, Hanson RJ (1974) Solving Least Squares Problems, Prentice-Hall."
  - "Checks: coefficients, standard errors, singular values and the condition number against numpy.linalg.lstsq and svd, non-negative solutions against scipy.optimize.nnls, noise-free mixtures recovered exactly, a float TIFF round trip. Drawings are fibub's own."
flow:
  - { icon: table, label: "Open" }
  - { icon: curve, label: "References" }
  - { icon: sliders, label: "Unmix" }
  - { icon: check, label: "Check" }
---

## What it does

In a fluorescence image the dyes you use rarely have clean, separate colours: their emission spectra overlap, so each detector channel sees a mix of fluorophores. Linear unmixing undoes that mixing. If you know the spectrum of each dye (its reference spectrum), the signal measured in every channel of a pixel is the sum of each dye's amount times its spectrum, and solving this small least-squares problem for every pixel gives one clean image per dye, plus a residual image that shows where the model does not explain the data. This is the everyday job of the linear-unmixing function of microscope software such as ZEN or NIS-Elements (this tool is not affiliated with either), and it works equally for Raman or hyperspectral stacks and, in one-spectrum mode, for pulling components out of an absorbance or fluorescence spectrum.

Open one image per channel (or a TIFF stack, or a colour picture), paste or pick the reference spectra, and the page unmixes the whole image in your browser, shows each unmixed channel, the residual and a merged picture, warns when the references are too similar to separate cleanly, and exports PNG or a float TIFF stack. Nothing is uploaded. To measure overlap between the unmixed channels afterwards use [[colocalisation]], and to count and measure the labelled structures use [[fluorescence-image-analyser]].

![Unmixed channels of the made-up example: three dyes, the residual and the merged picture](/guides/spectral-unmixing/montage.png)

*The made-up example: four detection channels unmixed into three dyes. The residual shows only noise (it is brightest where the signal is, because shot noise grows with signal).*

**Privacy:** your images and spectra are read on this page and never leave it.

## How to use it

1. Choose Images or One spectrum.
2. For images, open the channel images (all the same size) or a stack. The page lists the channels and shows a preview. Use the made-up example to see the whole flow first.
3. Give the reference spectra: paste a table with one row per channel and one column per fluorophore (a header row with the names, and optionally a first column of wavelengths), or press "Pick from image" and click a spot that contains one dye only. Single-label control samples imaged with the same settings give the best references.
4. Read the checks. The condition number says how well the references can be separated (below about 10 is comfortable, above 30 means noise will be amplified a lot); the per-dye noise amplification says how much each unmixed channel's noise grows; pairs of spectra that are more than 95 % similar are listed.
5. Look at the unmixed channels and the residual. A structured residual (it looks like your sample) means a dye or autofluorescence is missing from the references. Tick "Same display scale" to compare brightness between channels.
6. Save single channels or the merged picture as PNG, the whole result as a 32-bit TIFF stack (the dyes, then the residual), or the statistics as CSV.

## What each setting does

- **Scale each reference to**: total 1 means each coefficient is the total signal that dye contributes over all channels; peak 1 scales the highest channel to 1; "as pasted" keeps your numbers, so coefficients are in your units.
- **Non-negative**: forces every abundance to be zero or above. Noise otherwise drives some pixels below zero, which shows as dark holes and biases averages. It costs more time on noisy pixels, and the page tells you how many pixels needed it.
- **Same display scale**: draws all unmixed channels with one intensity range instead of stretching each one separately.
- **Reference spectra overlay and similarity table**: under the reference box the page plots every reference (each scaled to its own peak) and lists the cosine similarity of every pair. 1 means the same shape, 0 means no overlap. A pair above 0.95 is shown in brown and above 0.99 in red: two spectra that alike cannot be separated well whatever the software, and the unmixed channels of that pair will be noisy and partly swapped. The condition number above summarises all references at once; this table says which pair is the problem.
- **Spectra library** (image mode, in the fold-out under the references): paste or open a CSV with a wavelength column and one column per fluorophore, as exported by FPbase and similar sites (blank cells where a spectrum has no data are fine; a name, wavelength, value table and a plain two-column table also work), then add it to the library. Tick the spectra you want, give the first channel centre, the step, the band width and the number of channels of your detector, and press "Use the ticked spectra as references": each reference value is the mean of the library curve over that channel's band. The library is held only in the open page. Nothing is stored or uploaded and closing the page forgets it, so keep your own CSV. The library plot and similarity table compare the full curves, before any channel binning, so you can choose fluorophores before you image. A library curve is an ensemble measurement from someone else's instrument: references picked from your own single-label controls are still better.
- **Spot radius**: size of the disc averaged when you pick a reference from the image.

## The method

For a pixel with intensities y (one per channel) and reference spectra as the columns of A, the model is y = A x. The unconstrained least-squares solution is x = (AtA)^-1 At y; with the non-negative option the page uses the Lawson-Hanson active-set algorithm. The condition number is the ratio of the largest to the smallest singular value of A; the noise amplification of dye j is the square root of the j-th diagonal element of (AtA)^-1, the factor by which uncorrelated detector noise is multiplied. The crosstalk matrix lists, for each pair of dyes, the signal of dye j in the channel where dye i peaks, as a percentage of dye j's own peak. In one-spectrum mode the page also reports standard errors from s squared times (AtA)^-1 and R squared.

## Worked example

Three made-up dyes are recorded in four channels with the reference spectra (0.62, 0.30, 0.07, 0.01), (0.12, 0.55, 0.28, 0.05) and (0.01, 0.10, 0.45, 0.44). Their condition number is 2.54 (singular values computed with numpy), so they separate well; a noise-free mixture is recovered exactly and a noisy one to within the noise. In one-spectrum mode the example of three Gaussian bands with weights 0.8, 0.3 and 0.5 plus a little noise returns 0.8, 0.3 and 0.5 to within a few percent.

## Limits

This is plain linear unmixing with fixed reference spectra. It does not fit an unknown autofluorescence spectrum on its own, does not correct for bleaching, bleed-through that depends on intensity, detector non-linearity or background offsets (subtract your dark level first), and it ships no spectra of its own (bring your CSV from FPbase or your vendor; excitation spectra and filter or detector response are not applied, so use emission spectra measured or exported for your setup), and does not do blind unmixing (NMF, PCA) or lifetime unmixing. Images are limited to about 40 million values in total by browser memory, and only TIFF, PNG, JPEG and WebP are read; vendor formats such as CZI or LIF need to be exported to TIFF first.

## FAQs

**How many channels do I need?** At least as many as dyes, and preferably more: extra channels average down noise and let the residual show problems.

**What if two dyes are almost the same colour?** The warning will tell you. No algorithm can separate spectra that are nearly identical; change the dyes, add channels that sample where they differ or use lifetime imaging.

**Can I use RGB photos?** Yes: a colour picture becomes three channels. It is only meaningful if you know the colour response of the camera for your references.

**What microscope files can it open?** TIFF and BigTIFF (uncompressed, LZW, Deflate or PackBits; in strips or tiles), OME-TIFF with its metadata, Zeiss `.czi`, Nikon NIS-Elements `.nd2` and Leica LAS `.lif`, besides ordinary PNG, JPEG and WebP pictures. The pixel size, z spacing, time step, channel names and the channel, slice and time layout are read from the file where it has them. A file that holds several images, scenes or stage positions loads the first one, and a note next to the file's name says which one was loaded and what else the file holds; the same note tells you if resolution levels were skipped, mosaic tiles were stitched (and whether they overlap), other files of a multi-file OME-TIFF set are still needed, or an interrupted acquisition left gaps. Refused, with the reason shown: JPEG-compressed TIFF, JPEG XR or Zstd-compressed CZI, ND2 files saved with the old (before 2019) JPEG 2000 compression, lossy ND2, LIF tile scans, and files over about 2 GB (a browser cannot hold more in one piece, so crop or save fewer time points first). Every file is read on your device and nothing is uploaded.
