---
name: Compressed sensing
num: 4391
shelf: science
code: T2091
section: data-science-and-machine-learning
title: "Compressed sensing: recover a sparse signal from a few random measurements"
summary: "Hide a few spikes in a long signal, measure it with far fewer random readings, and recover it with L1 minimisation, least squares or greedy matching pursuit. Try the phase-transition map and a single-pixel camera."
seoTitle: "Compressed sensing demo: L1, LASSO and OMP recovery"
status: live
ads: false
order: 4391
icon: sliders
works: offline
updated: 2026-12-08
related: [fourier-visualiser, wavelet-viewer, image-fourier, bias-variance, optimisation-solver]
sources:
  - "E. J. Candes, J. Romberg and T. Tao, Robust uncertainty principles: exact signal reconstruction from highly incomplete frequency information, IEEE Transactions on Information Theory 52 (2006), 489-509. D. L. Donoho, Compressed sensing, IEEE Transactions on Information Theory 52 (2006), 1289-1306."
  - "D. L. Donoho and J. Tanner, Observed universality of phase transitions in high-dimensional geometry, with implications for modern data analysis and signal processing, Philosophical Transactions of the Royal Society A 367 (2009), 4273-4293: the phase transition between recovery and failure."
  - "S. Boyd, N. Parikh, E. Chu, B. Peleato and J. Eckstein, Distributed optimization and statistical learning via the alternating direction method of multipliers, Foundations and Trends in Machine Learning 3 (2011), section 6.2: the basis pursuit solver used here. A. Beck and M. Teboulle, A fast iterative shrinkage-thresholding algorithm for linear inverse problems, SIAM Journal on Imaging Sciences 2 (2009): the LASSO solver. Y. C. Pati, R. Rezaiifar and P. S. Krishnaprasad, Orthogonal matching pursuit, 1993."
  - "M. F. Duarte et al., Single-pixel imaging via compressive sampling, IEEE Signal Processing Magazine 25 (2008), 83-91: the camera idea behind the toy. The rule of thumb m about 2 k ln(n/k) is a guide for Gaussian matrices, not a theorem with that exact constant. All errors on the page are measured by running the methods on your settings."
flow:
  - { icon: sliders, label: "Hide spikes" }
  - { icon: scissors, label: "Measure" }
  - { icon: curve, label: "Recover" }
  - { icon: check, label: "Compare" }
---

## What it does

A signal with n numbers normally needs n measurements. If most of those numbers are zero, only k of them are not, and k is much smaller than n, then a surprisingly small number of measurements can be enough. That is compressed sensing, used in faster MRI scans, radio astronomy and cameras that record fewer samples than pixels.

The page hides a signal of 32, 64 or 128 numbers with k spikes (or k cosine waves), measures it with m random combinations y = A x, and tries to get it back three ways. **Least squares** picks the answer with the smallest energy that fits the data. It is always dense, so it smears the spikes over every position. **L1 minimisation** (basis pursuit) picks the answer with the smallest sum of absolute values; because the L1 ball has corners on the axes, the winner is sparse. **Greedy matching pursuit** (OMP) finds the best matching position, fits, subtracts, and repeats. The drawing in two dimensions shows why L1 works, a map shows when it works, and a toy camera rebuilds a picture from far fewer readings than pixels. If you want the cosine and wavelet ideas behind sparsity see [[fourier-visualiser]] and [[wavelet-viewer]]; for the same sparsity penalty used in statistics see [[bias-variance]].

## How to use it

1. Choose a ready-made example, or set the hidden signal, its length, k (non-zero entries) and m (measurements).
2. Read the table: error of each method as a share of the signal size, and how many non-zero entries it found. Switch the plot between the three methods. Black rings are the truth, coloured sticks are the answer.
3. Change the measurement matrix, add noise, or tell the methods to look for sparsity in the wrong basis, and see recovery fail.
4. Open the two-dimensional picture and slide the direction of the measurement.
5. Draw the phase-transition map and tap a square.
6. Take readings with the single-pixel camera and compare the assumed basis.

## What each setting does

- **The hidden signal**: spikes, cosine waves, a compressible signal whose entries fall away like 1/rank, or a dense one with no sparsity at all.
- **Assume it is sparse in**: the basis the methods search in. Spikes are the plain samples; cosine waves are smooth building blocks.
- **Measurement matrix**: random Gaussian or plus-or-minus-one numbers mix every entry into every reading, which is what makes recovery work. Picking samples, evenly spaced samples and block averages are not random mixes.
- **Noise**: random error as a share of the measurement size. With noise the L1 answer is the LASSO, which trades fit against sparsity (penalty slider), followed by a least-squares refit on the entries it kept.

## Worked example

Five spikes in a signal of 64, measured 28 times with random Gaussian numbers: L1 recovers all five exactly (error below 0.01%) and so does OMP, but least squares is wrong by 80.9% of the signal. The rule of thumb 2k ln(n/k) = 2 x 5 x ln(12.8) = 25.5 says 28 measurements should just do it. With only 10 measurements for 6 spikes (rule of thumb 28) every method fails. Raising m to 60 fixes it. In two dimensions, with the true spike at (0, 1) and a measurement at 70 degrees, the L1 diamond touches the line at (0, 1); at 20 degrees it touches at the other corner (0.36, 0) instead, a sparse but wrong answer. The camera toy, with a picture of rectangles that has 14 non-zero Haar wavelet coefficients out of 256, is rebuilt exactly from 110 readings.

## What goes wrong

- **Too few measurements.** Below roughly 2k ln(n/k) there are many sparse signals that fit the data, so none of the methods can know which is true.
- **Not sparse in the chosen basis.** Cosine waves viewed as spikes look dense. Real signals are rarely exactly sparse; the compressible example is recovered only approximately.
- **Non-random matrices.** Block averages cannot tell where in a block a spike sat; evenly spaced samples never see spikes between them; picking raw samples of a spiky signal is the worst pairing of measurement and sparsity bases.
- **Ties.** In two dimensions at 45 degrees the line is parallel to a side of the diamond and the L1 answer is not unique.
- **Small n.** The phase-transition edge is sharper for large n; the map uses n = 64 and 6 trials per square, so it is only a sketch of the real theory.

The page does not do complex-valued signals, total-variation images or real MRI sampling patterns.

## FAQs

**Why does L1 give sparse answers and L2 not?** The L2 ball is round and touches a line at a generic point, while the L1 ball has corners on the axes where a coordinate is zero; the line meets a corner far more often than a flat side.

**Is this the same as the LASSO?** With noise, yes: the page runs the LASSO and then refits least squares on the kept entries to remove the shrinkage bias.

**Does anything leave my device?** No. Everything is computed in the page.
