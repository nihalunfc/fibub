---
name: Random matrices
num: 3338
shelf: science
code: T1315
section: pure-mathematics
title: "Random matrices: GOE, GUE, Wigner semicircle, level spacing and Tracy-Widom online"
summary: "Sample GOE, GUE, GSE, Wishart and circular ensembles with a seed and compare their eigenvalues with the semicircle, Marchenko-Pastur, Wigner surmise and Tracy-Widom laws. Paste your own spectrum to test if it is chaotic."
status: live
ads: true
order: 3338
icon: sigma
works: offline
updated: 2026-12-07
related: [matrix-calculator, eigen-visualiser, distribution-explorer, spin-chains, quantum-statistics, random-walk-diffusion, anderson-localisation]
sources:
  - "Methods: Dumitriu and Edelman (2002), J. Math. Phys. 43, 5830 (tridiagonal beta-Hermite and beta-Laguerre models); Killip and Nenciu (2004) and Mezzadri (2007), Notices AMS 54, 592 (Haar unitaries); Dyson (1962), J. Math. Phys. 3, 1191 (CSE from COE); Wigner (1957) and Mehta, Random Matrices (2004) for the surmise, number variance, rigidity and form factor; Atas, Bogomolny, Giraud and Roux (2013), Phys. Rev. Lett. 110, 084101 for the ratio statistic; Bornemann (2010), Math. Comp. 79, 871, and Ferrari and Spohn (2005), Commun. Math. Phys. 265, 1 for Tracy-Widom by Fredholm determinants; Marsaglia and Tsang (2000) for gamma variables. Checked against numpy and scipy."
flow:
  - { icon: flask, label: "Pick class" }
  - { icon: sliders, label: "Size, seed" }
  - { icon: curve, label: "Sample" }
  - { icon: check, label: "Compare" }
---

## What it does

This tool does the everyday jobs people write numpy and scipy scripts for when they study random matrices. Pick an ensemble: the Gaussian orthogonal, unitary or symplectic ensembles (GOE, GUE, GSE), real, complex or quaternion Wishart (Laguerre) matrices, or the circular ensembles COE, CUE and CSE. Choose a size, a number of samples and a seed, and the tool draws the eigenvalues and compares them with theory: the Wigner semicircle or the Marchenko-Pastur density, the nearest-neighbour spacing against the Wigner surmise and the Poisson law, the level-spacing ratio, number variance, the Dyson-Mehta rigidity, the spectral form factor, and the distribution of the largest eigenvalue against the Tracy-Widom curve, which the tool computes numerically as a Fredholm determinant.

A second card takes your own list of levels, from an experiment or a simulation, and says whether it looks like chaotic random-matrix statistics or independent integrable levels. Try it on the levels from [[spin-chains]], read the distributions in the [[distribution-explorer]], or look at single matrices in the [[eigen-visualiser]].

## How to use it

1. Pick an example or an ensemble, a size N (at least 10) and the number of samples. The same seed always gives the same numbers.
2. Press Run. Read the level-spacing ratio first: about 0.386 for independent levels, 0.531 for GOE, 0.600 for GUE, 0.674 for GSE.
3. Scroll through the plots. Dashed lines are theory.
4. For Tracy-Widom, use many small matrices (for instance GUE, N = 100, 1500 samples).
5. Paste a spectrum in the last card and press Classify.

## What each setting does

- **Ensemble**: sets the level-repulsion index beta (1, 2 or 4). Levels avoid each other like s^beta.
- **Matrix size N and samples**: more levels and more samples give smoother plots; the tool limits size times samples so the page stays quick.
- **Seed**: makes a run repeatable.
- **Ratio c = p/n**: for Wishart matrices, the shape of the data matrix (at most 1).
- **Full matrices**: builds the real matrices (up to size 150) rather than the equivalent tridiagonal model. The statistics are the same; the tridiagonal model is much faster.
- **Unfolding polynomial degree**: for pasted data, how smoothly the average level density is removed before looking at spacings.

## How it works

Gaussian ensembles are sampled from the Dumitriu-Edelman tridiagonal matrix, whose eigenvalues have exactly the law of the full ensemble: a diagonal of Gaussians and an off-diagonal of chi variables with beta(N-k) degrees of freedom. Wishart matrices use the matching bidiagonal model. Circular ensembles use a Haar-random unitary built by Gram-Schmidt on a complex Gaussian matrix; its eigenphases follow from the Cayley transform, which maps a unitary U to a Hermitian matrix with eigenvalues tan(theta/2). The COE is V^T V and the CSE takes alternate eigenvalues of a COE of twice the size.

Spacings are unfolded with the analytic cumulative density so the mean spacing is 1, and only the bulk is used. The ratio r = (E(n+1) - E(n))/(E(n) - E(n-1)) needs no unfolding; the tool reports the mean of min(r, 1/r) with its standard error, and the 3 x 3 surmise integral for comparison. Tracy-Widom F2(s) is det(I - K) for the Airy kernel on (s, infinity), computed with Gauss-Legendre quadrature; F1 uses the kernel Ai((x+y)/2)/2, and F4 follows from F1 and F2. For pasted data a polynomial fit of the staircase unfolds the levels, and a Brody parameter is fitted by maximum likelihood.

## Worked example

GUE with N = 100 matrices and many samples: the largest eigenvalue, scaled as s = N^(2/3)(x_max - 2), has mean about -1.77 and variance 0.813 in the Tracy-Widom limit (computed by the tool as -1.7711 and 0.8132). GOE gives -1.2066 and 1.607. For N = 100 the sampled mean is a little lower. The ratio for GOE, N = 100, is 0.531 and for GUE 0.600.

## How the maths was checked

The test script compares the Airy function with scipy, Tracy-Widom determinants with an independent numpy implementation, the moments of each law, the surmise integrals with scipy quadrature, sampled ratios with numpy direct matrices, semicircle and Marchenko-Pastur moments, the orthonormality of the Haar unitary, number variance and form factor of the GUE with their known asymptotics, and the classification of Poisson and GOE spectra.

## Limits

- Only these ensembles; no sparse, Wigner-band, invariant non-Gaussian (quartic) or Ginibre ensembles, and no free-probability tools. For giant matrices a dedicated numerical library is far faster.
- GSE and COE/CSE spectra come from models, not from literal quaternion matrices. Circular ensembles are limited to size 100.
- The beta = 4 Tracy-Widom curve is in the scaling the sampler produces (the classical GSE variable times 2^(-1/6)).
- The form factor uses a window to limit leakage, so it is smoothed at very small tau.

## FAQs

**What does the ratio statistic tell me?** It compares neighbouring gaps without needing to unfold the spectrum. Independent levels give 0.386; level repulsion pushes it to 0.53 to 0.67.

**Why does my spectrum look Poisson when I expect chaos?** Symmetries mix independent blocks; split the spectrum by symmetry sector first.

**Why does the largest eigenvalue sit left of Tracy-Widom?** Finite-size corrections of order N^(-2/3).

**Is anything stored or uploaded?** No. Files you open are read in your browser only.
