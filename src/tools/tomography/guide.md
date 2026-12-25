---
name: CT reconstruction
num: 4130
shelf: science
code: T1830
section: medical-imaging
title: "CT reconstruction: sinogram, Radon transform and filtered back projection online"
seoTitle: "CT reconstruction simulator: sinogram and back projection"
summary: "Turn any picture or a head phantom into a CT sinogram, then rebuild it by filtered back projection (five filters), ART or SART. See streaks from too few angles, grain from noise and smearing from a limited angular range, with RMSE, PSNR and SSIM."
status: live
ads: false
order: 4130
icon: image
works: offline
updated: 2026-12-08
related: [image-deconvolution, fft-workbench, image-measure]
sources:
  - "Radon transform, Fourier slice theorem, filtered back projection with the band-limited ramp filter, ART and SART: Kak and Slaney, Principles of Computerized Tomographic Imaging (IEEE Press, 1988; SIAM Classics 2001), chapters 3 and 7."
  - "ART: Gordon, Bender and Herman, Algebraic reconstruction techniques (ART) for three-dimensional electron microscopy and X-ray photography, J. Theor. Biol. 29, 471 (1970). SART: Andersen and Kak, Simultaneous algebraic reconstruction technique (SART), Ultrasonic Imaging 6, 81 (1984)."
  - "Head phantom: the modified Shepp-Logan phantom with Toft's contrast values (P. Toft, PhD thesis, Technical University of Denmark, 1996), after Shepp and Logan, IEEE Trans. Nucl. Sci. 21, 21 (1974). Ten ellipses given by their formulas."
  - "SSIM: Wang, Bovik, Sheikh and Simoncelli, Image quality assessment: from error visibility to structural similarity, IEEE Trans. Image Process. 13, 600 (2004)."
  - "Checked against an independent NumPy implementation (the same filters and one SART sweep to 2e-7), against the exact line integrals of the phantom ellipses, and the adjoint identity of projection and back projection."
flow:
  - { icon: image, label: "Object" }
  - { icon: sliders, label: "Scan" }
  - { icon: curve, label: "Rebuild" }
  - { icon: download, label: "Download" }
---

## What it does

A CT scanner never takes a picture of the slice. It sends X-rays through the body from many directions and measures how much gets through. Each direction gives one line of numbers, a **projection**; stacking them gives a picture called a **sinogram** (a single point makes a sine curve in it, which is where the name comes from). A computer then **reconstructs** the slice from the sinogram. This tool does both steps on your own picture, so you can see how the choices of a scan decide the quality of the image: how many angles, how far they range, how many X-ray photons, and which reconstruction method.

It does the everyday jobs people open MATLAB's radon and iradon functions or scikit-image for: the Radon transform, filtered back projection with different filters, and the iterative methods ART and SART, with noise and limited-angle artefacts and numbers (RMSE, PSNR, SSIM) that say how close the result is to the original. It is a teaching and testing tool for parallel-beam 2-D slices; it is not a clinical reconstruction package.

To tidy the result, try the [[image-deconvolution]] tool, and to look at the sinogram's frequency content use the [[fft-workbench]].

## How to use it

1. Press **Head phantom**, **Dots** or **Bars**, or **Open an image** (PNG, JPEG, WebP or TIFF). It is turned to grey and fitted into a square.
2. Choose the **image size**: 128 × 128 is quick; 256 × 256 takes a few seconds for the iterative methods.
3. Set the **scan**: the number of angles, the angular range and the photons per ray.
4. Choose the **method**. For FBP pick a filter; for ART or SART choose sweeps and relaxation.
5. Read the PSNR and SSIM, compare the three pictures and the line profile, and switch on the error picture to see where it is wrong.
6. Download the reconstruction or the sinogram as PNG, the profile as CSV, or copy the numbers.

## What each setting does

- **Number of angles**: how many directions are scanned. Too few leaves streaks that fan out from sharp edges. A rule of thumb for FBP is about the image width times π/2 angles for a clean result.
- **Angles cover**: 180° is a full parallel-beam scan; 360° sees every ray twice (it averages noise a little). Under 180° is a limited-angle scan: edges lying along the missing directions blur away.
- **Photons per ray**: how many X-ray photons reach the detector with nothing in the way. Fewer photons give more Poisson noise; the line integrals are scaled so the thickest ray lets 5 % through.
- **Filter** (FBP): Ram-Lak is the pure ramp and the sharpest; Shepp-Logan, cosine, Hamming and Hann roll off the highest frequencies, which trades sharpness for less noise. "None" is plain back projection, which is only a blurred, wrong picture.
- **Sweeps and relaxation** (ART, SART): how many passes over all the data and how big each correction is.
- **Keep every pixel at 0 or more**: X-ray attenuation cannot be negative, so clipping helps.

## The method

The projector gives each pixel to the two nearest detector bins, so the sinogram is in pixel lengths. Back projection is its exact transpose. FBP convolves each projection with the band-limited ramp kernel (h(0) = 1/4, h(n) = −1/(π² n²) for odd n, 0 for even n), optionally windowed, and back projects with the weight Δθ. ART corrects the image ray by ray, SART angle by angle, both visiting angles in a spread-out order.

## Worked example

The modified Shepp-Logan head phantom at 128 × 128 with 180 angles over 180° and no noise, FBP with the Ram-Lak filter: **RMSE 0.040, PSNR 27.9 dB, SSIM 0.90**. With only **20 angles** the PSNR falls to **16.7 dB** and SSIM to 0.31: visible streaks. Keeping 180 angles but covering only 90° gives PSNR 16.1 dB. With 1000 photons per ray the Ram-Lak result drops to 25.2 dB, SSIM 0.57; switching to the Hann filter lifts the SSIM to 0.81 at the cost of sharpness. SART with 5 sweeps on 90 angles reaches 36.4 dB.

## Limits

MATLAB, ASTRA or TIGRE also do fan-beam and cone-beam geometries, 3-D volumes, GPU speed, total-variation and other regularised iterative methods, and detector effects such as beam hardening and scatter. This tool is parallel-beam, 2-D, up to 256 × 256, with an ideal detector. Because the data are made by the same projector that ART and SART use, the iterative methods look better here than they would on real scanner data. Medical decisions must never rest on it.

## FAQs

**Why do I see streaks?** There are too few angles to describe the sharp edges. More angles, or an iterative method, helps.

**Why is the corner of my picture dark or cut?** The picture is treated as lying inside a square, and all pixels are reconstructed, but the head phantom lives inside the circle; corners of your own picture carry less information per angle.

**Is my picture uploaded?** No. It is read on this page and never leaves your device.

**What is a sinogram good for?** In the sinogram a point object that is off-centre traces a sine curve, so the sinogram shows at a glance whether the rotation centre is right, and detector problems show as vertical stripes.

**What microscope files can it open?** TIFF and BigTIFF (uncompressed, LZW, Deflate or PackBits; in strips or tiles), OME-TIFF with its metadata, Zeiss `.czi`, Nikon NIS-Elements `.nd2` and Leica LAS `.lif`, besides ordinary PNG, JPEG and WebP pictures. The pixel size, z spacing, time step, channel names and the channel, slice and time layout are read from the file where it has them; this tool uses the first plane. A file that holds several images, scenes or stage positions loads the first one, and a note next to the file's name says which one was loaded and what else the file holds; the same note tells you if resolution levels were skipped, mosaic tiles were stitched (and whether they overlap), other files of a multi-file OME-TIFF set are still needed, or an interrupted acquisition left gaps. Refused, with the reason shown: JPEG-compressed TIFF, JPEG XR or Zstd-compressed CZI, ND2 files saved with the old (before 2019) JPEG 2000 compression, lossy ND2, LIF tile scans, and files over about 2 GB (a browser cannot hold more in one piece, so crop or save fewer time points first). Every file is read on your device and nothing is uploaded.
