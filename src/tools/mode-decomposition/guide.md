---
name: Mode decomposition
num: 3969
shelf: science
code: T1670
section: applied-mathematics
title: "Mode decomposition: POD, SVD and dynamic mode decomposition (DMD) of snapshot data online"
summary: "Paste or open a matrix of snapshots and get its singular value spectrum, the dynamic modes with their frequencies and growth rates, the reconstruction error against rank and a forecast beyond the data."
seoTitle: "Mode decomposition: POD and DMD online"
seoDescription: "Free mode decomposition: SVD/POD energy spectrum, dynamic mode decomposition with optimal rank, frequencies, growth rates and forecasts, in your browser."
status: live
ads: false
order: 3967
icon: wave
works: offline
updated: 2026-12-08
related: [wavelet-viewer, spectrum-viewer, equation-discovery, ode-solver, signal-smoother]
sources:
  - "Tu, J. H., Rowley, C. W., Luchtenburg, D. M., Brunton, S. L. and Kutz, J. N. (2014), On dynamic mode decomposition: theory and applications, Journal of Computational Dynamics 1, 391-421 (exact DMD). Schmid, P. J. (2010), Journal of Fluid Mechanics 656, 5-28."
  - "Gavish, M. and Donoho, D. L. (2014), The optimal hard threshold for singular values is 4/sqrt(3), IEEE Transactions on Information Theory 60, 5040-5053. Dawson, S. T. M., Hemati, M. S., Williams, M. O. and Rowley, C. W. (2016), Experiments in Fluids 57, 42 (forward-backward DMD). Hemati, M. S., Rowley, C. W., Deem, E. A. and Cattafesta, L. N. (2017), Theoretical and Computational Fluid Dynamics 31, 349 (total least squares DMD). Arbabi, H. and Mezic, I. (2017), SIAM Journal on Applied Dynamical Systems 16, 2096 (time delays)."
  - "Checked against numpy (singular values to 1e-14, eigenvalues of a random 9 x 9 matrix, an exact-DMD script, SVD energy), PyDMD 2025.8 (eigenvalues of a 4-mode example to 6e-16) and scipy integration of the Marchenko-Pastur median for the threshold coefficient. The examples are made up."
flow:
  - { icon: table, label: "Snapshots" }
  - { icon: sliders, label: "Rank" }
  - { icon: wave, label: "Modes" }
  - { icon: chart, label: "Forecast" }
---

## What it does

Time-resolved data from a simulation or an experiment, such as a velocity field, a set of sensors or a movie, is a matrix: one column per time, one row per point in space. This tool does the jobs people open PyDMD or a POD script for. The singular value decomposition (SVD, or proper orthogonal decomposition, POD) splits the matrix into spatial patterns ranked by energy. Dynamic mode decomposition (DMD) goes further: it fits the best linear model x(k+1) = A x(k), and the eigenvalues of A give each pattern's frequency and growth or decay rate.

You get the singular value spectrum with the optimal hard threshold for the rank (so you do not have to guess where the noise begins), a table of frequencies, growth rates, periods and amplitudes, the eigenvalues against the unit circle, the leading spatial modes (as lines for 1D data or images for 2D grids), a picture of the data against its DMD reconstruction and forecast, and the reconstruction error against rank for both POD and DMD. Forward-backward and total-least-squares variants remove the damping bias that noise puts in the eigenvalues. For a single signal, begin with the [[spectrum-viewer]] or the [[wavelet-viewer]]; to turn the dynamics into equations, try [[equation-discovery]].

## How to use it

1. Pick an example, or choose "My own data" and paste numbers or open a CSV file. Choose the layout: rows are space and columns are time, or the other way round (typical for a spreadsheet of sensors, one row per time). Skip the first column if it holds labels.
2. Set the time between snapshots. For a 2D field stored as one long column per snapshot, give the grid width so modes are drawn as images.
3. Leave the rank on the optimal threshold, or fix it, or ask for a share of the energy. Read the table: frequency in cycles per time unit, growth rate per time unit.
4. For noisy data try forward-backward or total-least-squares DMD. For a standing wave or a single sensor, stack time delays (2 or more).
5. Check the reconstruction and the forecast, then copy or download the results.

## What each setting does

- **Rank**: how many singular directions are kept. The optimal hard threshold uses the median singular value (or your noise level, if you know it) to separate signal from noise.
- **DMD variant**: exact DMD is the standard; forward-backward averages a forward and a backward fit; total least squares projects away noise in both snapshot sets first.
- **Time delays**: each column is replaced by several consecutive snapshots stacked together. This lets DMD represent standing waves and signals with fewer sensors than modes.
- **Amplitudes fitted to**: the first snapshot only (as in the basic algorithm) or all snapshots in a least-squares sense, which is better for noisy data.
- **POD energy captured (%)**: keeps the fewest modes whose squared singular values add up to this share of the total squared singular values, s_k² / Σ s². This is **not** a PCA's "variance explained (%)". If you give the tool the raw data (variables in rows, samples in columns, mean removed, scaled the way your PCA scales), then s_k² is proportional to the PCA variance of component k and the two agree. If you instead paste a covariance or correlation matrix, its singular values are already the variances λ_k, so the tool sums λ_k², while a PCA sums λ_k: asking for 81 % energy then keeps fewer modes than the 81 % of variance a paper quotes (on one paper's correlation matrix, two modes instead of four). For a PCA's variance explained from a covariance or correlation matrix, add the eigenvalues λ_k yourself.
- **Remove the time mean**: subtracts each point's average first; usual for POD of fluctuations.
- **Forecast**: how many snapshots to extend the reconstruction past the end of the data.

## The method

With snapshots X = [x_0 ... x_(n-1)], form X1 (all but the last) and X2 (all but the first). The SVD X1 = U S V^T truncated to rank r gives the reduced operator A~ = U^T X2 V S^-1. Its eigenpairs (lambda, w) give the exact DMD modes phi = X2 V S^-1 w, the continuous-time eigenvalue omega = ln(lambda) / dt (real part: growth rate; imaginary part over 2 pi: frequency), and the reconstruction x_k = Re sum b_j lambda_j^k phi_j with amplitudes b from a least-squares fit. The optimal threshold of Gavish and Donoho is tau = omega(beta) times the median singular value with beta = rows over columns of the smaller side, where omega(beta) comes from the median of the Marchenko-Pastur distribution (about 2.858 for a square matrix).

## Worked example

Choose "Decaying oscillations in 1D": two damped waves, 100 points and 150 snapshots 0.05 apart, with true growth rates -0.2 and -0.05 and angular frequencies 2.5 and 6.0. The threshold finds rank 4. The table lists frequencies 0.3979 and 0.9549 per time unit (2.5 and 6.0 divided by 2 pi) with growth rates -0.2 and -0.05, matching numpy and PyDMD to 1e-14, the reconstruction error is about 1e-12, and the forecast 20 snapshots past the data agrees with the exact solution to 1e-12. The "Travelling plus standing wave" example finds angular frequencies 2.0 and 3.4 exactly, but only with 2 time delays because a standing wave has a single spatial shape.

## Limits

For people using the code: the library's `eig()` returns each eigenvector as a **row** (`vectors[k]` goes with `values[k]`), whereas matrix-console's `[V,D] = eig(A)` puts them in the **columns** of V, MATLAB style; swapping the two gives a plausible but wrong reconstruction. `podError(S, r)` divides by the energy of whatever spectrum you pass it, so give it the full spectrum: a spectrum holding only the leading modes makes the error look too large, and a spectrum with a negative eigenvalue is squared like any other.

PyDMD offers many more variants (multi-resolution, higher-order, sparsity-promoting, optimised and Bayesian DMD, control, parametric DMD), and Koopman methods with nonlinear observables. This tool covers exact, forward-backward and total-least-squares DMD with time delays, plus POD. DMD is a linear model: for chaotic or strongly nonlinear data the modes describe the data over the window, and a forecast can fail. The browser limits the data to about 1.5 million numbers and 300 snapshots.

## FAQs

**Why is the frequency zero for one of my modes?** A mode with an eigenvalue near 1 is a steady pattern, such as a mean flow. Remove the mean first if you do not want it.

**Why do I get twice as many modes as oscillations?** A real oscillation needs two modes, a complex-conjugate pair with frequencies of opposite sign.

**Why does noise make my modes decay?** Plain DMD is biased towards damping when the data are noisy. Try forward-backward or total-least-squares DMD, more time delays, or a lower rank.

**Is my data uploaded?** No. Everything runs in your browser and works offline.
