---
name: Image deconvolution
num: 4007
shelf: science
code: T1707
section: microscopy-and-image-analysis
title: "Image deconvolution: 2-D and 3-D z-stacks, Richardson-Lucy, Wiener (free)"
summary: "Sharpen a blurred microscope or telescope image, or a whole 3-D z-stack, with Richardson-Lucy (with optional total-variation), Wiener or Tikhonov deconvolution. Make the PSF from NA and wavelength or open a bead image. Runs in your browser."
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
  - "3-D deconvolution on a 3-D FFT with mirrored edges: convolution checked against scipy.ndimage.convolve (mode mirror) and numpy.fft.fftn; 3-D Richardson-Lucy, total variation, Wiener and Tikhonov checked against an independent numpy implementation. Scalar Born-Wolf widefield pattern: Born M, Wolf E, Principles of Optics, chapter 8.8 (the intensity |2 int J0(v rho) exp(-i u rho^2 / 2) rho d rho|^2), checked against scipy.integrate.quad and scipy.special.j0; the axial scaling u = 4 pi (n - sqrt(n^2 - NA^2)) z / lambda is chosen so the first dark point on the axis is at lambda / (n - sqrt(n^2 - NA^2)), which is 2 n lambda / NA^2 for small NA. Multi-page TIFF files cross-read with tifffile."
  - "Gaussian approximation of the widefield PSF, sigma = 0.21 lambda / NA: Zhang B, Zerubia J, Olivo-Marin JC 2007, Applied Optics 46:1819. Airy pattern: (2 J1(v)/v)^2 with v = 2 pi NA r / lambda; Bessel J1 checked against scipy.special.j1. Wiener and Tikhonov filters checked against numpy. Drawings are fibub's own."
flow:
  - { icon: image, label: "Open" }
  - { icon: target, label: "PSF" }
  - { icon: sliders, label: "Run" }
  - { icon: download, label: "Save" }
---

## What it does

Every microscope blurs the image: a point of light becomes a small spot, the point spread function (PSF). Deconvolution works backwards from the blurred picture and the PSF to a sharper estimate of the object. This tool does it for one 2-D grey image, or for a whole 3-D z-stack (see "3-D z-stacks" below), with the methods people use in DeconvolutionLab2 and similar packages for everyday cases: Richardson-Lucy (the standard for noisy fluorescence images), Richardson-Lucy with total variation (more iterations before noise takes over), and the one-step Wiener and Tikhonov filters.

You make the PSF from the numerical aperture and wavelength (a Gaussian or the exact Airy disk) or open an image of a bead. A divider you drag across the picture shows the original on one side and the result on the other, and a line profile compares them numerically. It also works on telescope and camera images, where it is the same job. After sharpening, measure spots with [[fluorescence-image-analyser]] or [[image-measure]], and put a scale bar on the figure with [[add-scale-bar]].

![Original on the left of the line, deconvolved on the right](/guides/image-deconvolution/before-after.png)

*Blurred beads with noise: the pairs of beads that look like single blobs on the left are two points on the right.*

Privacy: the image is read and processed on this page, in a background thread of your browser. Nothing is uploaded or stored.

## How to use it

For a z-stack, skip to "3-D z-stacks" below; these steps are for a single image.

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

## 3-D z-stacks

A widefield or confocal stack is blurred in all three directions, and more along the optical axis (z) than across it, so a bead looks like a short rugby ball. Deconvolving in 3-D pulls the light back along z as well, which is what separates two objects on top of each other.

1. **Open the stack.** Press "Open a z-stack (TIFF)" for a multi-page TIFF (8, 16 or 32 bit; ImageJ and plain files; one page per slice). Or press "Open several images as slices": the images are taken in name order (img2 before img10) and must be the same size. A single page TIFF is not a stack: use "Open an image" for that.
2. **Check the voxel size.** Type the pixel size in the sample (xy, in nm) and the step between slices (z, in nm). They are filled in for you when the file says so (ImageJ writes both; a plain TIFF may only have the xy resolution). Both matter: the PSF is made in nanometres and turned into voxels with them, and the smoothing terms count z in real distance (a z step three times bigger than the pixel means a one-slice difference is three times bigger a jump).
3. **Channels and time.** If the file is an ImageJ hyperstack with several channels or time points, pick one; one z-stack is deconvolved at a time. The planes are taken in ImageJ's usual order (channel changes fastest, then z, then time). A file that only says "frames" and has one channel is read as slices.
4. **Choose the PSF.** *Gaussian from NA, wavelength and refractive index*: sigma in x and y is 0.21 x wavelength / NA, and sigma in z is 0.376 x the distance from the focus to the first dark point on the axis, wavelength / (n - sqrt(n^2 - NA^2)). *Born-Wolf widefield*: the scalar widefield pattern, the exact Airy pattern at focus and the exact on-axis defocus pattern, evaluated on your voxel grid. *Gaussian, widths in voxels*: type sigma for x/y and z yourself. *Measured*: open a stack of one sub-resolution bead taken the same way as your sample (same pixel size and slice step); the brightest voxel is the centre.
5. **Choose the method and press Deconvolve.** Richardson-Lucy (with optional total variation), Wiener and Tikhonov work as in 2-D, on a 3-D Fourier transform. Richardson-Lucy shows each iteration and a time left; Stop keeps the last iteration. Before a run the page shows the working size and a rough time; if it would take more than a minute it asks you to press the button again, and if the stack plus the PSF margin pads to more than 8.4 million voxels (for example 256 x 256 x 40) it refuses, tells you the size and starts nothing, instead of freezing your browser.
6. **Look and save.** The top picture is one slice (use the Slice slider), with the original left of the yellow line and the result right of it. The two pictures below are the side views, x against z and y against z, through the row and column you pick, stretched to real depth. "Maximum-intensity projection" shows the brightest value along each line of sight in all three views. Save the result as a multi-page TIFF (16-bit scaled to 0 to 65535, or 32-bit float with the real values) with the pixel size and slice step written in, so ImageJ and Fiji open it as a z-stack, or the current view as a PNG.

How the 3-D numbers are made: the stack is mirrored at its faces by at least the PSF's half-width in each direction (so nothing wraps around) and padded to powers of two, then every convolution is a 3-D FFT. Richardson-Lucy needs four 3-D transforms per iteration. The work happens in a background thread of your browser; it needs memory for about six arrays of the padded size in 64-bit numbers, which is why the cap is where it is. The checks compare the 3-D transform, the convolution (with a PSF that is not symmetric), Richardson-Lucy with and without total variation, Wiener, Tikhonov, the Born-Wolf integral and the TIFF reading with numpy, scipy and tifffile, and they run a known object through blur and deconvolution to see that it comes back sharper.

## How it works

The blur is a convolution of the object with the PSF. The tool does every convolution by FFT, on a copy of the image padded with a mirrored margin as wide as the PSF so the edges do not wrap around. Richardson-Lucy multiplies the current estimate by the back-projected ratio of the data to the re-blurred estimate. It keeps all values above zero and the total brightness. Wiener divides in the Fourier domain by |H|^2 + K and Tikhonov by |H|^2 + lambda |L|^2 with L the Laplacian, so frequencies the optics cannot pass are not blown up.

## Worked example

The example is 128 x 128 pixels with nine beads, two of them in close pairs, and a thin curved fibre, blurred by a Gaussian PSF of sigma 2.2 pixels (width at half maximum 5.21 px) with noise. The isolated bead in the middle has a peak of 464 in the blurred image. After 10 iterations of Richardson-Lucy it reads 1439, after 30 iterations 2446 and after 100 iterations 4224: the light is pulled back into the point it came from. For the pair of beads 8 pixels apart, the brightness half way between them is 33.1 % of a bead's peak in the blurred picture, 7.2 % after 10 iterations and 1.5 % after 30, so the two beads become separate. For a microscope with NA 1.2 and 520 nm light, sigma = 0.21 x 520 / 1.2 = 91 nm and the Airy radius is 0.61 x 520 / 1.2 = 264 nm; with 65 nm pixels that is 4.07 pixels. The checks run the same steps in numpy and agree to better than 0.01 %.

![Brightness along one row: original and deconvolved](/guides/image-deconvolution/profile.png)

## What it does not do

The 3-D mode takes one channel and one time point at a time, a PSF that is the same everywhere in the stack, and stacks that fit the size cap above. The Born-Wolf PSF is the scalar pattern of an ideal widefield microscope: it has no spherical aberration (a mismatch between the immersion oil and a watery sample makes the real PSF stretch and fade with depth, the biggest reason 3-D results disagree with the picture), no vector effects at very high NA, no confocal pinhole and no light-sheet or two-photon shape. Use a measured bead stack when that matters. A confocal stack can use a Gaussian PSF with your measured widths. Compressed TIFFs (LZW, Deflate, PackBits) are read where the file reader supports them; JPEG-compressed TIFFs, BigTIFF (over 4 GB), Zeiss CZI, Leica LIF, Nikon ND2 and OME-TIFF files with planes in several files are not read here: save them as a TIFF stack from your microscope software first. Where a file says nothing about voxel size you must type it.

DeconvolutionLab2 and Huygens also handle blind deconvolution (estimating the PSF as well), depth-varying and spherical-aberration PSFs, and many more algorithms. The PSF must be given (or measured) in both modes. Results from a wrong PSF are not trustworthy: deconvolution cannot invent detail that the optics lost, and a very large iteration count makes noise look like structure. Do not use a deconvolved image to count intensity unless you have checked that your method keeps it linear (Richardson-Lucy does, apart from the non-negativity).

## FAQs

**Why does my result have a faint ringing around bright spots?** The PSF is probably too narrow or the Wiener K too small. Try a wider sigma, a larger K, or Richardson-Lucy with TV.

**How many iterations should I use?** Watch the line profile: stop when it no longer gets sharper or when the background starts to look like fine speckle.

**Can I use a PSF from my microscope software?** Save it as a TIFF or PNG image and open it as the bead image: the brightest pixel is taken as the centre.

**How long will a stack take?** The page shows a rough estimate from the working size before you start. A 64 x 64 x 24 stack at 30 iterations takes seconds; a 128 x 128 x 32 stack at 30 iterations takes minutes on a laptop. Fewer iterations, total variation (which allows stopping earlier) or cropping to the region you care about all help.

**Why is the z PSF so much wider than the xy one?** A lens collects light from a cone, so it pins the position sideways better than along the axis: the axial width of a widefield PSF is roughly 3 times the lateral one at NA 1.2 and more at lower NA. If the slice step is larger than about half the axial width the stack under-samples z and deconvolution cannot restore it; take thinner slices.

**Is my image uploaded?** No: see the privacy line above.

**What microscope files can it open?** TIFF and BigTIFF (uncompressed, LZW, Deflate or PackBits; in strips or tiles), OME-TIFF with its metadata, Zeiss `.czi`, Nikon NIS-Elements `.nd2` and Leica LAS `.lif`, besides ordinary PNG, JPEG and WebP pictures. The pixel size, z spacing, time step, channel names and the channel, slice and time layout are read from the file where it has them. A file that holds several images, scenes or stage positions loads the first one, and a note next to the file's name says which one was loaded and what else the file holds; the same note tells you if resolution levels were skipped, mosaic tiles were stitched (and whether they overlap), other files of a multi-file OME-TIFF set are still needed, or an interrupted acquisition left gaps. Refused, with the reason shown: JPEG-compressed TIFF, JPEG XR or Zstd-compressed CZI, ND2 files saved with the old (before 2019) JPEG 2000 compression, lossy ND2, LIF tile scans, and files over about 2 GB (a browser cannot hold more in one piece, so crop or save fewer time points first). Every file is read on your device and nothing is uploaded.
