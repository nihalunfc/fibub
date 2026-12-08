---
name: Transform visualiser
num: 3350
shelf: science
code: T1327
section: applied-mathematics
title: "Transform visualiser: see Laplace, z, Hilbert, Mellin and Radon transforms (free)"
summary: "Watch poles in the s-plane and z-plane turn into signals and filters, see the Hilbert envelope of a wave, the Mellin strip of convergence, and a CT scan rebuilt from its sinogram. Includes cases where each transform breaks. Runs in your browser."
seoTitle: "Laplace and z-transform visualiser, online"
status: live
ads: false
order: 3350
icon: wave
works: offline
updated: 2026-12-07
related: [complex-plotter, fourier-visualiser, special-functions, pde-explorer, ode-solver, ct-reconstruction, integral-equations, recurrence-explorer]
sources:
  - "Laplace inversion by partial fractions with repeated poles (standard method, for example Oppenheim and Willsky, Signals and Systems); checked against the pairs in the tables of Abramowitz and Stegun chapter 29 and against a numerical Laplace integral."
  - "z-transform and unit circle: Oppenheim and Schafer, Discrete-Time Signal Processing. Hilbert transform pairs: Hahn, Hilbert Transforms in Signal Processing; the tool uses the FFT form (multiply by -i sign of frequency)."
  - "Mellin transform pairs: DLMF section 1.14 and the Bateman Manuscript Project, Tables of Integral Transforms vol. 1. Radon transform of an ellipse and filtered back-projection: Kak and Slaney, Principles of Computerized Tomographic Imaging; modified Shepp-Logan phantom from Toft (1996)."
flow:
  - { icon: sliders, label: "Pick one" }
  - { icon: curve, label: "See poles" }
  - { icon: wave, label: "See signal" }
  - { icon: download, label: "PNG" }
---

## What it does

An integral transform turns a hard problem into an easier one: a differential equation becomes algebra, a convolution becomes a product, a CT scan becomes a picture. The trouble is that the formulas hide what is going on. This tool draws the picture behind five of them. In **Laplace** mode you see the poles and zeros of F(s) in the s-plane next to the signal f(t) they produce and the strength of the response at each frequency. In **z-transform** mode you see a digital filter's poles and zeros against the unit circle, its impulse response, and its frequency response, with a moving point on the circle showing how gain comes from distances. **Hilbert** draws a signal, its Hilbert transform and its envelope. **Mellin** plots the transform against s with the strip where the integral converges shaded. **Radon (CT)** builds the sinogram of a test object exactly and rebuilds the image by filtered back-projection.

It handles linear time-invariant systems given as a ratio of polynomials (up to degree 8, repeated poles included), signals typed as formulas, and a set of test objects. It cannot do two-dimensional Laplace transforms, signals that are only known as data points, or three-dimensional CT. If you want to see the Fourier side of the same ideas, go to [[fourier-visualiser]]; for the complex functions behind the s-plane see [[complex-plotter]]; and the Gamma function that appears in the Mellin mode is plotted in [[special-functions]].

**Coefficient order.** Papers print polynomials both ways, and a reversed list gives confident but wrong poles (the reciprocals). The Laplace boxes have a visible **Coefficient order** switch: highest power first (the default, so "1, 2, 5" means s² + 2s + 5 with poles -1 ± 2i) or lowest power first (then "5, 2, 1" is that same polynomial, and "1, 2, 5" would mean 5s² + 2s + 1, with poles -0.2 ± 0.4i). Flipping the switch rewrites the boxes so the polynomial stays the same. In code, `polyRoots(coefficients, order)` and `laplaceInverse(num, den, order)` take `'highest-first'` (default) or `'lowest-first'`.

## How to use it

1. Choose a transform with the buttons at the top, then an example. Examples marked "Broken or strange" show where the method fails, and a plain-English line explains why.
2. Move the sliders (the values are also typed boxes). In Laplace mode you can also type your own coefficients of the top N(s) and bottom D(s), highest power first: "1, 2, 5" means s² + 2s + 5.
3. Tap a graph to read values: F(s) in the s-plane, the frequency in the z-plane, f and its transform in Hilbert mode, the integral and its formula in Mellin mode, or a line through the object in the sinogram.
4. Download the pictures as one PNG, the numbers as CSV, or copy the result as text.

## What each setting does

- **Laplace:** a pole at s = p adds a term e^(pt) to the signal. Left of the vertical axis it fades, right of it it grows, on it it neither fades nor grows. Zeros change how much of each term you get. The frequency plot is |F(iω)| in decibels.
- **z-transform:** the top b and bottom a are the coefficients of the difference equation in powers of z⁻¹. Poles inside the unit circle are stable, on it marginal, outside it unstable. The slider ω moves the blue dot round the circle.
- **Hilbert:** T is the half-width of the window, the signal is sampled at 8192 points. Use signals that fade to zero inside the window.
- **Mellin:** s from and s to set the range plotted; "Read at s" reports the integral and the closed formula side by side.
- **Radon:** the filter removes the blur of plain back-projection (Ram-Lak is sharpest, Hann is smoothest), "Angles seen" limits the viewing range, the number of angles sets the sampling, and the noise slider adds random error to the sinogram.

## Worked example

Take F(s) = 1/(s² + 2s + 5). The bottom has roots s = −1 ± 2i, so the tool draws two crosses at −1 on the real axis and ±2 on the imaginary axis. Partial fractions give f(t) = ½ e^(−t) sin 2t, which the tool prints as 0.5·e^(−t)·cos(2t − 1.571) (the same thing). At t = 0.7 it is 0.5 × 0.4966 × 0.9854 = 0.2447. The damping ratio is 1/√5 = 0.447 and the signal settles in about 4 seconds. Slide the example "damped sine" a down to 0 and the poles reach the imaginary axis: the ringing never fades.

In z-transform mode, the one-pole low-pass with a = 0.8 has its pole at z = 0.8 and impulse response 0.2 × 0.8ⁿ, so h[5] = 0.0655. At a = 1.1 the pole leaves the unit circle and the response grows without limit.

## FAQs

**Why is a pole in the right half-plane "unstable"?** Each pole contributes e^(pt); with a positive real part it grows. The Laplace integral then converges only to the right of the pole.

**What are impulses in the improper case?** If the top has the same or higher degree than the bottom, the transform contains a polynomial in s, which stands for δ(t) and its derivatives. They are not ordinary functions, so the tool lists them and draws only the ordinary part.

**Is the Hilbert result exact?** It is exact for signals that are periodic in the window and very close for signals that fade. Steps and jumps make the true answer infinite (logarithmic spikes), and a ramp becomes a sawtooth.

**Why does the Mellin transform stop at a strip?** The integral of x^(s−1)f(x) only converges for some s; outside that strip the closed formula is the analytic continuation, a different object. The tool shows both.

**Is the CT picture a real scan?** It is a simulation: the sinogram of the test object is computed exactly (the line integral of an ellipse has a closed form), so every artefact you see comes from the method, not from the data.
