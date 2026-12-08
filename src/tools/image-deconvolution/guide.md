---
name: Image deconvolution
num: 4007
shelf: science
code: T1707
section: microscopy-and-image-analysis
title: "Image deconvolution: Richardson-Lucy, Wiener and PSF maker (free)"
summary: "Sharpen a blurred microscope or telescope image with Richardson-Lucy (with optional total-variation), Wiener or Tikhonov deconvolution. Make the PSF from NA and wavelength or open a bead image. Runs in your browser."
status: live
ads: false
order: 4007
icon: sliders
works: offline
updated: 2026-12-08
related: [fluorescence-image-analyser, image-measure, particle-size-image, add-scale-bar, tomography, image-fourier]
sources:
  - "Richardson WH 1972, Journal of the Optical Society of America 62:55 and Lucy LB 1974, Astronomical Journal 79:745: the iteration u(k+1) = u(k) x [H^T (d / (H u(k)))]. Checked against an independent numpy implementation (same padding, same FFTs)."
  - "Total-variation regularisation of Richardson-Lucy: Dey N et al. 2006, Microscopy Research and Technique 69:260."
  - "Gaussian approximation of the widefield PSF, sigma = 0.21 lambda / NA: Zhang B, Zerubia J, Olivo-Marin JC 2007, Applied Optics 46:1819. Airy pattern: (2 J1(v)/v)^2 with v = 2 pi NA r / lambda; Bessel J1 checked against scipy.special.j1. Wiener and Tikhonov filters checked against numpy. Drawings are fibub's own."
flow:
  - { icon: image, label: "Open" }
  - { icon: target, label: "PSF" }
  - { icon: sliders, label: "Run" }
  - { icon: download, label: "Save" }
---

## What it does

Every microscope blurs the image: a point of light becomes a small spot, the point spread function (PSF). Deconvolution works backwards from the blurred picture and the PSF to a sharper estimate of the object. This tool does it for one 2-D grey image with the methods people use in DeconvolutionLab2 and similar packages for everyday cases: Richardson-Lucy (the standard for noisy fluorescence images), Richardson-Lucy with total variation (more iterations before noise takes over), and the one-step Wiener and Tikhonov filters.

You make the PSF from the numerical aperture and wavelength (a Gaussian or the exact Airy disk) or open an image of a bead. A divider you drag across the picture shows the original on one side and the result on the other, and a line profile compares them numerically. It also works on telescope and camera images, where it is the same job. After sharpening, measure spots with [[fluorescence-image-analyser]] or [[image-measure]], and put a scale bar on the figure with [[add-scale-bar]].

![Original on the left of the line, deconvolved on the right](/guides/image-deconvolution/before-after.png)

*Blurred beads with noise: the pairs of beads that look like single blobs on the left are two points on the right.*

Privacy: the image is read and processed on this page, in a background thread of your browser. Nothing is uploaded or stored.

## How to use it

1. Open a PNG, JPEG or TIFF (8 or 16 bit; colour is converted to grey), or press "Use the example".
2. Choose the PSF. For a quick start pick "Gaussian from NA and wavelength", then type the numerical aperture of the objective, the emission wavelength in nanometres and the pixel size in the sample (the camera pixel divided by the magnification). Or open a bead image: one isolated bright bead, imaged the same way as your sample.
3. Choose the method and press Deconvolve. Richardson-Lucy shows each iteration as it goes and you can press Stop at any time to keep the last one.
4. Drag across the picture to compare, pick a row for the line profile, and download the result: a PNG for looking at, a 16-bit TIFF (scaled to 0 to 65535) or a 32-bit float TIFF that keeps the real values.

## What each setting does

- **Gaussian, width in pixels**: a PSF of a given sigma. The width at half maximum is 2.355 sigma.
- **Gaussian from NA and wavelength**: sigma = 0.21 x wavelength / NA (a good fit to a widefield microscope), converted to pixels.
- **Airy disk**: the exact pattern of a perfect round lens, with its dark rings. The first dark ring is at 0.61 x wavelength / NA from the centre.
- **Measured**: the brightest pixel of your bead image becomes the centre, the background is subtracted and the window is normalised to sum 1.
- **Iterations**: more iterations sharpen more and amplify noise. 20 to 50 is usual for a good image.
- **TV weight**: how strongly the total variation penalty smooths noise (try 0.001 to 0.01).
- **K (Wiener)**: the noise-to-signal ratio. Small K sharpens more and rings more.
- **Lambda (Tikhonov)**: the strength of a roughness penalty.

## How it works

The blur is a convolution of the object with the PSF. The tool does every convolution by FFT, on a copy of the image padded with a mirrored margin as wide as the PSF so the edges do not wrap around. Richardson-Lucy multiplies the current estimate by the back-projected ratio of the data to the re-blurred estimate. It keeps all values above zero and the total brightness. Wiener divides in the Fourier domain by |H|^2 + K and Tikhonov by |H|^2 + lambda |L|^2 with L the Laplacian, so frequencies the optics cannot pass are not blown up.

## Worked example

The example is 128 x 128 pixels with nine beads, two of them in close pairs, and a thin curved fibre, blurred by a Gaussian PSF of sigma 2.2 pixels (width at half maximum 5.21 px) with noise. The isolated bead in the middle has a peak of 464 in the blurred image. After 10 iterations of Richardson-Lucy it reads 1439, after 30 iterations 2446 and after 100 iterations 4224: the light is pulled back into the point it came from. For the pair of beads 8 pixels apart, the brightness half way between them is 33.1 % of a bead's peak in the blurred picture, 7.2 % after 10 iterations and 1.5 % after 30, so the two beads become separate. For a microscope with NA 1.2 and 520 nm light, sigma = 0.21 x 520 / 1.2 = 91 nm and the Airy radius is 0.61 x 520 / 1.2 = 264 nm; with 65 nm pixels that is 4.07 pixels. The checks run the same steps in numpy and agree to better than 0.01 %.

![Brightness along one row: original and deconvolved](/guides/image-deconvolution/profile.png)

## What it does not do

DeconvolutionLab2 and Huygens also handle 3-D stacks, blind deconvolution (estimating the PSF as well), depth-varying and spherical-aberration PSFs, and many more algorithms. This tool is 2-D only and the PSF must be given. Results from a wrong PSF are not trustworthy: deconvolution cannot invent detail that the optics lost, and a very large iteration count makes noise look like structure. Do not use a deconvolved image to count intensity unless you have checked that your method keeps it linear (Richardson-Lucy does, apart from the non-negativity).

## FAQs

**Why does my result have a faint ringing around bright spots?** The PSF is probably too narrow or the Wiener K too small. Try a wider sigma, a larger K, or Richardson-Lucy with TV.

**How many iterations should I use?** Watch the line profile: stop when it no longer gets sharper or when the background starts to look like fine speckle.

**Can I use a PSF from my microscope software?** Save it as a TIFF or PNG image and open it as the bead image: the brightest pixel is taken as the centre.

**Is my image uploaded?** No: see the privacy line above.
